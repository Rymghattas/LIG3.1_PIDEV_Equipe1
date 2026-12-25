import 'package:flutter/material.dart';
import '../../core/app_core.dart';

class MessagesPage extends StatefulWidget {
  final Map<String, dynamic>? user;
  const MessagesPage({super.key, this.user});

  @override
  State<MessagesPage> createState() => _MessagesPageState();
}

class _MessagesPageState extends State<MessagesPage> with SingleTickerProviderStateMixin {
  late final TabController _tabs;
  List<dynamic> conversations = [];
  List<dynamic> contacts = [];
  bool loadingConversations = true;
  bool loadingContacts = true;
  String conversationError = '';
  String contactError = '';
  String search = '';

  String get _currentUserId {
    final user = widget.user?['user'];
    return (widget.user?['idUser'] ?? (user is Map ? user['idUser'] : null) ?? widget.user?['id']).toString();
  }

  @override
  void initState() {
    super.initState();
    _tabs = TabController(length: 2, vsync: this);
    _loadConversations();
    _loadContacts();
  }

  @override
  void dispose() {
    _tabs.dispose();
    super.dispose();
  }

  Future<void> _loadConversations() async {
    if (mounted) setState(() { loadingConversations = true; conversationError = ''; });
    try {
      final result = await api.get('/messages/conversations');
      conversations = result is List ? result : [];
    } catch (e) {
      conversationError = e.toString();
    }
    if (mounted) setState(() => loadingConversations = false);
  }

  Future<void> _loadContacts() async {
    if (mounted) setState(() { loadingContacts = true; contactError = ''; });
    try {
      // Charger les deux catégories pour permettre à chaque utilisateur de
      // contacter aussi bien un développeur qu'une organisation.
      final results = await Future.wait([
        api.get('/developers'),
        api.get('/organizations'),
      ]);

      final byUserId = <String, Map<String, dynamic>>{};
      for (var i = 0; i < results.length; i++) {
        final result = results[i];
        if (result is! List) continue;
        final type = i == 0 ? 'DEVELOPER' : 'ORGANIZATION';
        for (final raw in result) {
          if (raw is! Map) continue;
          final profile = Map<String, dynamic>.from(raw);
          final nested = profile['user'];
          final id = profile['idUser'] ??
              (nested is Map ? nested['idUser'] : null);
          if (id == null || id.toString() == _currentUserId) continue;

          // Le type vient de l'endpoint source, car l'API expose le rôle
          // dans user.role avec les valeurs DEVELOPER / ORGANIZATION.
          profile['_contactType'] = type;
          byUserId[id.toString()] = profile;
        }
      }
      contacts = byUserId.values.toList();
    } catch (e) {
      contactError = e.toString();
    }
    if (mounted) setState(() => loadingContacts = false);
  }

  Map<String, dynamic> _profile(dynamic raw) => Map<String, dynamic>.from(raw as Map);

  String _contactId(Map<String, dynamic> profile) {
    final nested = profile['user'];
    return (profile['idUser'] ?? (nested is Map ? nested['idUser'] : null) ?? '').toString();
  }

  String _contactName(Map<String, dynamic> profile) {
    final name = profile['fullName'] ?? profile['name'];
    if (name != null && name.toString().trim().isNotEmpty) return name.toString();
    final nested = profile['user'];
    if (nested is Map && nested['email'] != null) return nested['email'].toString();
    return profile['email']?.toString() ?? 'Utilisateur';
  }

  String _contactRole(Map<String, dynamic> profile) {
    final raw = (profile['_contactType'] ??
        profile['role'] ??
        (profile['user'] is Map ? profile['user']['role'] : null) ??
        (profile.containsKey('idOrganization') ? 'ORGANIZATION' : 'DEVELOPER'))
        .toString()
        .toUpperCase();
    if (raw == 'ORGANIZATION' || raw == 'ORGANISATION') return 'ORGANIZATION';
    if (raw == 'DEVELOPER' || raw == 'DEVELOPPEUR') return 'DEVELOPER';
    return raw;
  }

  void _openConversation(String id, String title) {
    if (id.isEmpty || id == 'null') {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text("Impossible d'identifier cet utilisateur.")),
      );
      return;
    }
    Navigator.push(context, MaterialPageRoute(
      builder: (_) => ConversationPage(
        otherUserId: id,
        title: title,
        currentUserId: _currentUserId,
      ),
    )).then((_) => _loadConversations());
  }

  @override
  Widget build(BuildContext context) => Column(children: [
    const PageIntro('Messagerie', 'Échangez avec les développeurs et les organisations.'),
    Material(
      color: Colors.white,
      child: TabBar(
        controller: _tabs,
        labelColor: violet,
        unselectedLabelColor: muted,
        indicatorColor: violet,
        tabs: const [Tab(text: 'Conversations'), Tab(text: 'Nouveau message')],
      ),
    ),
    Expanded(child: TabBarView(controller: _tabs, children: [
      _buildConversations(),
      _buildContacts(),
    ])),
  ]);

  Widget _buildConversations() {
    if (loadingConversations) return const Center(child: CircularProgressIndicator(color: violet));
    if (conversationError.isNotEmpty) return _errorState(conversationError, _loadConversations);
    if (conversations.isEmpty) {
      return RefreshIndicator(
        onRefresh: _loadConversations,
        child: ListView(physics: const AlwaysScrollableScrollPhysics(), children: [
          const SizedBox(height: 100),
          const Icon(Icons.forum_outlined, size: 54, color: muted),
          const SizedBox(height: 12),
          const Center(child: Text('Aucune conversation pour le moment.')),
          const SizedBox(height: 8),
          Center(child: TextButton.icon(
            onPressed: () => _tabs.animateTo(1),
            icon: const Icon(Icons.add_comment_outlined),
            label: const Text('Commencer une discussion'),
          )),
        ]),
      );
    }
    return RefreshIndicator(
      onRefresh: _loadConversations,
      child: ListView.separated(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(12),
        itemCount: conversations.length,
        separatorBuilder: (_, __) => const Divider(height: 1),
        itemBuilder: (context, index) {
          final person = _profile(conversations[index]);
          final id = (person['idUser'] ?? '').toString();
          final title = person['email']?.toString() ?? 'Utilisateur $id';
          return ListTile(
            leading: const CircleAvatar(backgroundColor: violetSoft, child: Icon(Icons.person, color: violet)),
            title: Text(title, style: const TextStyle(fontWeight: FontWeight.w700)),
            subtitle: Text(person['role']?.toString() ?? ''),
            trailing: const Icon(Icons.chevron_right),
            onTap: () => _openConversation(id, title),
          );
        },
      ),
    );
  }

  Widget _buildContacts() {
    return Column(children: [
      Padding(
        padding: const EdgeInsets.fromLTRB(16, 12, 16, 8),
        child: TextField(
          decoration: const InputDecoration(prefixIcon: Icon(Icons.search), hintText: 'Rechercher un destinataire...'),
          onChanged: (value) => setState(() => search = value.trim().toLowerCase()),
        ),
      ),
      Expanded(child: loadingContacts
          ? const Center(child: CircularProgressIndicator(color: violet))
          : contactError.isNotEmpty
          ? _errorState(contactError, _loadContacts)
          : _filteredContacts().isEmpty
          ? RefreshIndicator(
        onRefresh: _loadContacts,
        child: ListView(physics: const AlwaysScrollableScrollPhysics(), children: [
          const SizedBox(height: 100),
          const Center(child: Text('Aucun destinataire disponible.')),
        ]),
      )
          : RefreshIndicator(
        onRefresh: _loadContacts,
        child: ListView.separated(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.symmetric(horizontal: 12),
          itemCount: _filteredContacts().length,
          separatorBuilder: (_, __) => const Divider(height: 1),
          itemBuilder: (context, index) {
            final profile = _profile(_filteredContacts()[index]);
            final id = _contactId(profile);
            final title = _contactName(profile);
            final role = _contactRole(profile);
            return ListTile(
              leading: CircleAvatar(
                backgroundColor: violetSoft,
                child: Icon(role == 'ORGANIZATION' ? Icons.apartment : Icons.person, color: violet),
              ),
              title: Text(title, style: const TextStyle(fontWeight: FontWeight.w700)),
              subtitle: Text(role == 'ORGANIZATION' ? 'Organisation' : 'Développeur'),
              trailing: const Icon(Icons.chat_bubble_outline, color: violet),
              onTap: () => _openConversation(id, title),
            );
          },
        ),
      )),
    ]);
  }

  List<dynamic> _filteredContacts() => contacts.where((raw) {
    final profile = _profile(raw);
    final text = '${_contactName(profile)} ${profile['email'] ?? ''} ${_contactRole(profile)}'.toLowerCase();
    return text.contains(search);
  }).toList();

  Widget _errorState(String error, Future<void> Function() retry) => Center(
    child: Padding(
      padding: const EdgeInsets.all(20),
      child: Column(mainAxisSize: MainAxisSize.min, children: [
        const Icon(Icons.cloud_off_outlined, color: Colors.redAccent, size: 38),
        const SizedBox(height: 10),
        Text(error, textAlign: TextAlign.center, style: const TextStyle(color: Colors.redAccent)),
        const SizedBox(height: 10),
        OutlinedButton.icon(onPressed: retry, icon: const Icon(Icons.refresh), label: const Text('Réessayer')),
      ]),
    ),
  );
}

class ConversationPage extends StatefulWidget {
  final String otherUserId, title, currentUserId;
  const ConversationPage({super.key, required this.otherUserId, required this.title, required this.currentUserId});

  @override
  State<ConversationPage> createState() => _ConversationPageState();
}

class _ConversationPageState extends State<ConversationPage> {
  List<dynamic> messages = [];
  final input = TextEditingController();
  bool loading = true, sending = false;
  String error = '';

  @override
  void initState() { super.initState(); _load(); }
  @override
  void dispose() { input.dispose(); super.dispose(); }

  Future<void> _load() async {
    try {
      final result = await api.get('/messages/conversation/${widget.otherUserId}');
      messages = result is List ? result : [];
      error = '';
    } catch (e) { error = e.toString(); }
    if (mounted) setState(() => loading = false);
  }

  Future<void> _send() async {
    final content = input.text.trim();
    if (content.isEmpty || sending) return;
    setState(() { sending = true; error = ''; });
    try {
      await api.post('/messages/send', {
        'recipientId': int.parse(widget.otherUserId),
        'content': content,
      });
      input.clear();
      await _load();
    } catch (e) {
      if (mounted) setState(() => error = e.toString());
    } finally {
      if (mounted) setState(() => sending = false);
    }
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: Text(widget.title)),
    body: Column(children: [
      Expanded(child: loading
          ? const Center(child: CircularProgressIndicator(color: violet))
          : error.isNotEmpty && messages.isEmpty
          ? Center(child: Padding(padding: const EdgeInsets.all(20), child: Text(error, style: const TextStyle(color: Colors.redAccent))))
          : messages.isEmpty
          ? const Center(child: Text('Démarrez la conversation en envoyant un message.'))
          : ListView.builder(
        padding: const EdgeInsets.all(14),
        itemCount: messages.length,
        itemBuilder: (context, index) {
          final message = Map<String, dynamic>.from(messages[index]);
          final sender = message['sender'];
          final mine = sender is Map && '${sender['idUser']}' == widget.currentUserId;
          return Align(
            alignment: mine ? Alignment.centerRight : Alignment.centerLeft,
            child: Container(
              margin: const EdgeInsets.only(bottom: 8),
              padding: const EdgeInsets.all(12),
              constraints: const BoxConstraints(maxWidth: 300),
              decoration: BoxDecoration(
                color: mine ? violet : Colors.white,
                borderRadius: BorderRadius.circular(14),
                border: Border.all(color: line),
              ),
              child: Text(message['content']?.toString() ?? '', style: TextStyle(color: mine ? Colors.white : ink)),
            ),
          );
        },
      )),
      if (error.isNotEmpty && messages.isNotEmpty)
        Padding(padding: const EdgeInsets.all(6), child: Text(error, style: const TextStyle(color: Colors.redAccent))),
      SafeArea(child: Padding(
        padding: const EdgeInsets.all(10),
        child: Row(children: [
          Expanded(child: TextField(
            controller: input,
            minLines: 1,
            maxLines: 4,
            textInputAction: TextInputAction.send,
            decoration: const InputDecoration(hintText: 'Votre message...'),
            onSubmitted: (_) => _send(),
          )),
          const SizedBox(width: 8),
          IconButton(onPressed: sending ? null : _send, icon: sending
              ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(strokeWidth: 2))
              : const Icon(Icons.send, color: violet)),
        ]),
      )),
    ]),
  );
}