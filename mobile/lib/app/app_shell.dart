import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';
import '../core/app_core.dart';
import '../features/home/home_page.dart';
import '../features/offers/offers_page.dart';
import '../features/auth/login_page.dart';
import '../features/auth/register_page.dart';
import '../features/developers/directory_page.dart';
import '../features/organizations/organizations_page.dart';
import '../features/admin/admin_page.dart';
import '../features/applications/my_applications_page.dart';
import '../features/applications/received_applications_page.dart';
import '../features/notifications/notifications_page.dart';
import '../features/publishing/publish_page.dart';
import '../features/messages/messages_page.dart';
import '../features/profile/profile_page.dart';
import '../features/chatbot/chat_page.dart';
import '../shared/simple_api_page.dart';

class MobileShell extends StatefulWidget { final Map<String,dynamic>? user; final ValueChanged<Map<String,dynamic>?> onUser; const MobileShell({super.key, required this.user, required this.onUser}); @override State<MobileShell> createState()=>_MobileShellState(); }
class _MobileShellState extends State<MobileShell> {
  int index=0; String page='Accueil';
  bool get _hasProfile => widget.user?['role']=='DEVELOPPEUR' || widget.user?['role']=='ORGANISATION';
  List<String> get _bottomPages => ['Accueil','Opportunités','Développeurs', if (_hasProfile) 'Profil'];
  void go(String p) { setState(() { page=p; final i=_bottomPages.indexOf(p); if(i>=0) index=i; }); }
  void _selectBottomPage(int v) { final items=_bottomPages; if(v>=0 && v<items.length) setState(() { index=v; page=items[v]; }); }
  @override Widget build(BuildContext context) {
    final role=widget.user?['role'];
    final pages=<String,Widget>{
      'Accueil': HomePage(onGo:go), 'Opportunités': OffersPage(user:widget.user), 'Développeurs': DirectoryPage(type:'DEVELOPPEUR',viewer:widget.user), 'Organisations': const OrganizationsPage(),
      'Connexion': LoginPage(onUser:(u){widget.onUser(u); go('Accueil');}, onRegister:(){go('Inscription');}), 'Inscription': RegisterPage(onUser:(u){widget.onUser(u); go('Accueil');}),
      'Mes candidatures': MyApplicationsPage(developerId: '${widget.user?['idDeveloper'] ?? ''}'),
      'Candidatures reçues': ReceivedApplicationsPage(organizationId: '${widget.user?['idOrganization'] ?? ''}'),
      'Mes offres publiées': PublishPage(user:widget.user),
      'Notifications': NotificationsPage(userId: '${widget.user?['idUser'] ?? widget.user?['id'] ?? ''}'),
      'Messagerie': MessagesPage(user:widget.user), 'Publier une offre': PublishPage(user:widget.user), 'Profil': ProfilePage(user:widget.user), 'Assistant': ChatPage(), 'Administration': const AdminPage(),
    };
    final current=pages[page] ?? pages['Accueil']!;
    return Scaffold(
      appBar: AppBar(title: Row(children:[SvgPicture.asset('assets/logos/logo.svg',width:32,height:32),const SizedBox(width:9),RichText(text:const TextSpan(style:TextStyle(color:ink,fontSize:19),children:[TextSpan(text:'Dev'),TextSpan(text:'OnDeck',style:TextStyle(fontWeight:FontWeight.w800,color:violet))]))]), actions:[IconButton(onPressed:()=>go('Assistant'),icon:const Icon(Icons.chat_bubble_outline,color:violet)), const SizedBox(width:4)]),
      drawer: AppDrawer(user:widget.user,onGo:(p){Navigator.pop(context);go(p);},onLogout:() async { Navigator.pop(context); try{await api.post('/auth/logout');}catch(_){} widget.onUser(null);go('Accueil');}),
      body: SafeArea(child: current),
      bottomNavigationBar: NavigationBar(height:66, selectedIndex:index.clamp(0, _bottomPages.length-1), onDestinationSelected:_selectBottomPage, destinations: [
        const NavigationDestination(icon:Icon(Icons.home_outlined),selectedIcon:Icon(Icons.home),label:'Accueil'),
        const NavigationDestination(icon:Icon(Icons.work_outline),selectedIcon:Icon(Icons.work),label:'Offres'),
        const NavigationDestination(icon:Icon(Icons.people_outline),selectedIcon:Icon(Icons.people),label:'Talents'),
        if (_hasProfile) const NavigationDestination(icon:Icon(Icons.person_outline),selectedIcon:Icon(Icons.person),label:'Profil'),
      ]),
    );
  }
}

class AppDrawer extends StatelessWidget { final Map<String,dynamic>? user; final void Function(String) onGo; final VoidCallback onLogout; const AppDrawer({super.key,required this.user,required this.onGo,required this.onLogout});
@override Widget build(BuildContext context){ final role=user?['role']; final items=<String>[ 'Accueil', if(role=='DEVELOPPEUR') 'Opportunités','Développeurs','Organisations', if(role=='DEVELOPPEUR') 'Mes candidatures',if(role=='ORGANISATION') ...['Publier une offre','Mes offres publiées','Candidatures reçues'],if(role=='DEVELOPPEUR'||role=='ORGANISATION') ...['Notifications','Messagerie','Profil'],if(role=='ADMIN') 'Administration','Assistant']; return Drawer(child:Column(children:[Container(width:double.infinity,padding:const EdgeInsets.fromLTRB(22,54,22,22),decoration:const BoxDecoration(gradient:LinearGradient(colors:[violet,violetDark])),child:Column(crossAxisAlignment:CrossAxisAlignment.start,children:[SvgPicture.asset('assets/logos/logo.svg',width:48),const SizedBox(height:12),const Text('DevOnDeck',style:TextStyle(color:Colors.white,fontWeight:FontWeight.w800,fontSize:22)),Text(user?['email']?.toString()??'Connectez-vous pour commencer',style:const TextStyle(color:Colors.white70))])),Expanded(child:ListView(children:items.map((s)=>ListTile(leading:Icon(_iconFor(s),color:violet),title:Text(s),onTap:()=>onGo(s))).toList())),const Divider(),if(user==null)ListTile(leading:const Icon(Icons.login,color:violet),title:const Text('Se connecter'),onTap:()=>onGo('Connexion')) else ListTile(leading:const Icon(Icons.logout,color:violet),title:const Text('Se déconnecter'),onTap:onLogout),const SizedBox(height:12)])); }
}
IconData _iconFor(String s)=>switch(s){'Accueil'=>Icons.home_outlined,'Opportunités'=>Icons.work_outline,'Développeurs'=>Icons.code,'Organisations'=>Icons.apartment,'Mes candidatures'=>Icons.assignment_outlined,'Candidatures reçues'=>Icons.inbox_outlined,'Publier une offre'=>Icons.add_box_outlined,'Mes offres publiées'=>Icons.work_history_outlined,'Notifications'=>Icons.notifications_none,'Messagerie'=>Icons.mail_outline,'Profil'=>Icons.person_outline,'Assistant'=>Icons.smart_toy_outlined,_=>Icons.dashboard_outlined};

class AppShell extends StatefulWidget {
  const AppShell({super.key});
  @override State<AppShell> createState() => _AppShellState();
}
class _AppShellState extends State<AppShell> {
  Map<String, dynamic>? user;
  bool checking = true;
  @override void initState() { super.initState(); _restore(); }
  Future<void> _restore() async {
    try { final value = await api.get('/auth/me'); if (value is Map) user = normalizeUser(Map<String, dynamic>.from(value)); } catch (_) {}
    if (mounted) setState(() => checking = false);
  }
  void _setUser(Map<String, dynamic>? value) => setState(() => user = value == null ? null : normalizeUser(value));
  @override Widget build(BuildContext context) => checking
      ? const Scaffold(body: Center(child: CircularProgressIndicator(color: violet)))
      : MobileShell(user: user, onUser: _setUser);
}
