import 'package:flutter/material.dart';
import '../../core/app_core.dart';

class AdminPage extends StatefulWidget {
  const AdminPage({super.key});
  @override State<AdminPage> createState() => _AdminPageState();
}

class _AdminPageState extends State<AdminPage> {
  List developers = [];
  List organizations = [];
  List offers = [];
  List pendingEvaluations = [];
  bool loading = true;
  String error = '';
  String message = '';
  String tab = 'overview';

  @override void initState() { super.initState(); _load(); }

  Future<void> _load() async {
    setState(() { loading = true; error = ''; });
    try {
      final results = await Future.wait([
        api.get('/developers'),
        api.get('/organizations'),
        api.get('/offers/publiees'),
        api.get('/evaluations/admin/pending'),
      ]);
      if (!mounted) return;
      setState(() {
        developers = results[0] is List ? results[0] : [];
        organizations = results[1] is List ? results[1] : [];
        offers = results[2] is List ? results[2] : [];
        pendingEvaluations = results[3] is List ? results[3] : [];
      });
    } catch (e) { if (mounted) setState(() => error = e.toString()); }
    finally { if (mounted) setState(() => loading = false); }
  }

  Future<void> _deleteDeveloper(Map item) async {
    final id = item['idDeveloper'];
    final name = item['fullName']?.toString() ?? 'ce développeur';
    final confirmed = await _confirm('Supprimer définitivement le compte de $name ?');
    if (!confirmed || id == null) return;
    try { await api.delete('/admin/developers/$id'); setState(() => message = 'Le compte de $name a été supprimé.'); await _load(); }
    catch (e) { setState(() => error = e.toString()); }
  }

  Future<void> _deleteOrganization(Map item) async {
    final id = item['idOrganization'];
    final name = item['name']?.toString() ?? 'cette organisation';
    final confirmed = await _confirm('Supprimer définitivement $name ainsi que toutes ses offres ?');
    if (!confirmed || id == null) return;
    try { await api.delete('/admin/organizations/$id'); setState(() => message = 'Le compte de $name a été supprimé.'); await _load(); }
    catch (e) { setState(() => error = e.toString()); }
  }

  Future<bool> _confirm(String text) async => await showDialog<bool>(
    context: context,
    builder: (context) => AlertDialog(
      title: const Text('Confirmation'), content: Text(text),
      actions: [TextButton(onPressed: () => Navigator.pop(context, false), child: const Text('Annuler')),
        FilledButton(onPressed: () => Navigator.pop(context, true), child: const Text('Supprimer'))],
    ),
  ) ?? false;

  @override Widget build(BuildContext context) {
    final tabs = <String, String>{'overview':'Vue générale', 'organisations':'Organisations', 'developpeurs':'Développeurs', 'offres':'Offres publiées', 'evaluations':'Gestion des évaluations'};
    return Column(children: [
      Container(width: double.infinity, padding: const EdgeInsets.fromLTRB(18, 22, 18, 18), decoration: const BoxDecoration(color: violetDark),
          child: const Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text('DevOnDeck', style: TextStyle(color: Colors.white, fontSize: 21, fontWeight: FontWeight.w900)), SizedBox(height: 4), Text('Administration', style: TextStyle(color: Colors.white70))])),
      SizedBox(height: 58, child: ListView(scrollDirection: Axis.horizontal, padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8), children: tabs.entries.map((entry) => Padding(padding: const EdgeInsets.only(right: 7), child: ChoiceChip(label: Text(entry.value), selected: tab == entry.key, onSelected: (_) => setState(() { tab = entry.key; message = ''; error = ''; }), selectedColor: violetSoft, labelStyle: TextStyle(color: tab == entry.key ? violet : ink, fontWeight: FontWeight.w700)))).toList())),
      if (message.isNotEmpty) Padding(padding: const EdgeInsets.all(10), child: Text(message, style: const TextStyle(color: green))),
      if (error.isNotEmpty) Padding(padding: const EdgeInsets.all(10), child: Text(error, style: const TextStyle(color: Colors.red))),
      Expanded(child: loading ? const Center(child: CircularProgressIndicator(color: violet)) : RefreshIndicator(onRefresh: _load, child: _content(tab))),
    ]);
  }

  Widget _content(String selected) {
    if (selected == 'overview') return ListView(padding: const EdgeInsets.all(16), children: [
      _stat('Organisations', organizations.length, Icons.apartment, violet),
      _stat('Développeurs', developers.length, Icons.people_outline, violetDark),
      _stat('Offres publiées', offers.length, Icons.work_outline, const Color(0xFF8B72DF)),
      const SizedBox(height: 12), const Text('Répartition de la communauté', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 16)),
      const SizedBox(height: 8), _communityChart(),
    ]);
    if (selected == 'organisations') return _list(organizations, 'name', Icons.apartment, onDelete: _deleteOrganization);
    if (selected == 'developpeurs') return _list(developers, 'fullName', Icons.code, onDelete: _deleteDeveloper);
    if (selected == 'offres') return _list(offers, 'title', Icons.work_outline);
    return _evaluations();
  }


  Widget _evaluations() => pendingEvaluations.isEmpty
      ? ListView(children: const [Padding(padding: EdgeInsets.all(28), child: Center(child: Text('Aucune évaluation en attente.')))])
      : ListView.builder(padding: const EdgeInsets.all(14), itemCount: pendingEvaluations.length, itemBuilder: (context, index) {
    final e = Map<String,dynamic>.from(pendingEvaluations[index] as Map);
    final dev = e['developer'] is Map ? e['developer'] : {};
    return Card(color: Colors.white, child: Padding(padding: const EdgeInsets.all(14), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      Text(dev['fullName']?.toString() ?? 'Développeur', style: const TextStyle(fontWeight: FontWeight.w800)),
      Text('${e['rating'] ?? 0}/5 ★', style: const TextStyle(color: violet, fontWeight: FontWeight.w700)),
      Text(e['comment']?.toString() ?? ''),
      Row(children: [TextButton(onPressed: () async { try { await api.put('/evaluations/admin/${e['idEvaluation']}/approve', {}); await _load(); } catch(x) { setState(() => error=x.toString()); } }, child: const Text('Approuver')),
        TextButton(onPressed: () async { try { await api.put('/evaluations/admin/${e['idEvaluation']}/reject', {}); await _load(); } catch(x) { setState(() => error=x.toString()); } }, child: const Text('Refuser', style: TextStyle(color: Colors.red)))])
    ])));
  });

  Widget _stat(String title, int count, IconData icon, Color color) => Padding(padding: const EdgeInsets.only(bottom: 10), child: Card(color: Colors.white, elevation: 0, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(17), side: const BorderSide(color: line)), child: ListTile(leading: CircleAvatar(backgroundColor: color.withOpacity(.12), child: Icon(icon, color: color)), title: Text(title, style: const TextStyle(color: muted)), trailing: Text('$count', style: const TextStyle(fontSize: 25, fontWeight: FontWeight.w900, color: ink)))));

  Widget _communityChart() {
    final total = organizations.length + developers.length;
    final orgRatio = total == 0 ? 0.0 : organizations.length / total;
    return Card(color: Colors.white, elevation: 0, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(17), side: const BorderSide(color: line)), child: Padding(padding: const EdgeInsets.all(18), child: Column(children: [
      SizedBox(height: 150, width: 150, child: Stack(alignment: Alignment.center, children: [SizedBox.expand(child: CircularProgressIndicator(value: total == 0 ? 0 : 1, strokeWidth: 16, backgroundColor: line, color: violetDark)), SizedBox.expand(child: CircularProgressIndicator(value: orgRatio, strokeWidth: 16, backgroundColor: Colors.transparent, color: violet)), Column(mainAxisAlignment: MainAxisAlignment.center, children: [Text('$total', style: const TextStyle(fontSize: 27, fontWeight: FontWeight.w900)), const Text('membres', style: TextStyle(color: muted))])])),
      const SizedBox(height: 15), _legend('Organisations', organizations.length, violet), _legend('Développeurs', developers.length, violetDark),
    ])));
  }
  Widget _legend(String title, int count, Color color) => Padding(padding: const EdgeInsets.symmetric(vertical: 4), child: Row(children: [CircleAvatar(radius: 5, backgroundColor: color), const SizedBox(width: 8), Expanded(child: Text(title)), Text('$count', style: const TextStyle(fontWeight: FontWeight.w800))]));

  Widget _list(List items, String titleKey, IconData icon, {Future<void> Function(Map)? onDelete}) => items.isEmpty
      ? ListView(children: const [Padding(padding: EdgeInsets.all(30), child: Center(child: Text('Aucun élément à afficher.')))])
      : ListView.builder(padding: const EdgeInsets.all(14), itemCount: items.length, itemBuilder: (context, index) {
    final item = Map<String, dynamic>.from(items[index] as Map);
    final title = item[titleKey]?.toString() ?? 'Sans nom';
    final subtitle = item['email']?.toString() ?? item['city']?.toString() ?? '';
    return Card(color: Colors.white, elevation: 0, margin: const EdgeInsets.only(bottom: 9), shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(15), side: const BorderSide(color: line)), child: ListTile(leading: CircleAvatar(backgroundColor: violetSoft, child: Icon(icon, color: violet)), title: Text(title, style: const TextStyle(fontWeight: FontWeight.w800)), subtitle: Text(subtitle), trailing: onDelete == null ? null : IconButton(tooltip: 'Supprimer', icon: const Icon(Icons.delete_outline, color: Colors.red), onPressed: () => onDelete(item))));
  });
}