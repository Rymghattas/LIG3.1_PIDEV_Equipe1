import 'package:flutter/material.dart';
import '../../core/app_core.dart';
import '../offers/offers_page.dart';

class HomePage extends StatefulWidget {
  final void Function(String) onGo;
  const HomePage({super.key, required this.onGo});
  @override State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> {
  List offers = [];
  bool loading = true;
  @override void initState() {
    super.initState();
    api.get('/offers').then((v) {
      if (mounted) setState(() => offers = v is List ? v : []);
    }).catchError((_) {}).whenComplete(() {
      if (mounted) setState(() => loading = false);
    });
  }

  @override Widget build(BuildContext context) => ListView(
    padding: const EdgeInsets.only(bottom: 28),
    children: [
      Container(
        height: 470, margin: const EdgeInsets.fromLTRB(14, 14, 14, 22), clipBehavior: Clip.antiAlias,
        decoration: BoxDecoration(borderRadius: BorderRadius.circular(23), boxShadow: [
          BoxShadow(color: violetDark.withOpacity(.16), blurRadius: 20, offset: const Offset(0, 8)),
        ]),
        child: Stack(fit: StackFit.expand, children: [
          Image.asset('assets/images/home-hero.jpeg', fit: BoxFit.cover),
          const DecoratedBox(decoration: BoxDecoration(gradient: LinearGradient(
            begin: Alignment.centerLeft, end: Alignment.centerRight,
            colors: [Color(0xE6210E42), Color(0xC2341761), Color(0x71341761)], stops: [0, .58, 1],
          ))),
          Padding(padding: const EdgeInsets.fromLTRB(20, 25, 20, 22), child: Column(
            crossAxisAlignment: CrossAxisAlignment.start, children: [
            Container(padding: const EdgeInsets.symmetric(horizontal: 11, vertical: 8),
                decoration: BoxDecoration(color: Colors.white.withOpacity(.16), borderRadius: BorderRadius.circular(24), border: Border.all(color: Colors.white54)),
                child: const Text('Votre prochaine opportunité vous attend !', style: TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.w700))),
            const SizedBox(height: 25),
            const Text('Where Talent Meets', style: TextStyle(color: Colors.white, fontSize: 31, height: 1.08, fontWeight: FontWeight.w900, letterSpacing: -.7, shadows: [Shadow(color: Colors.black38, blurRadius: 12)])),
            const Text('Opportunity', style: TextStyle(color: Colors.white, fontSize: 36, height: 1.12, fontWeight: FontWeight.w900, letterSpacing: -.7, shadows: [Shadow(color: Colors.black38, blurRadius: 12)])),
            const SizedBox(height: 15),
            const Text('Trouvez les bonnes opportunités. Valorisez vos compétences. Construisez votre avenir avec DevOnDeck.',
                style: TextStyle(color: Colors.white, fontSize: 14, height: 1.55, fontWeight: FontWeight.w600, shadows: [Shadow(color: Colors.black54, blurRadius: 9)])),
            const Spacer(),
            PrimaryButton('Explorer les opportunités', onTap: () => widget.onGo('Opportunités')),
            const SizedBox(height: 10),
            SizedBox(width: double.infinity, child: OutlinedButton(
                onPressed: () => widget.onGo('Développeurs'),
                style: OutlinedButton.styleFrom(foregroundColor: Colors.white, side: const BorderSide(color: Colors.white70), backgroundColor: Colors.white.withOpacity(.10), minimumSize: const Size(double.infinity, 46), shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(13))),
                child: const Text('Voir les développeurs', style: TextStyle(fontWeight: FontWeight.w700)))),
          ],
          )),
        ]),
      ),
      Padding(padding: const EdgeInsets.symmetric(horizontal: 18), child: Column(children: [
        _benefit(Icons.work_outline, 'Des offres variées', 'Trouvez le poste qui correspond à vos compétences.'),
        _benefit(Icons.verified_user_outlined, 'Des profils qualifiés', 'Les organisations découvrent les meilleurs développeurs.'),
        _benefit(Icons.touch_app_outlined, 'Postulez en un clic', 'Suivez l’état de vos candidatures en temps réel.'),
      ])),
      const PageIntro('Dernières opportunités', 'Explorez les offres qui correspondent à vos compétences.'),
      if (loading) const Center(child: Padding(padding: EdgeInsets.all(20), child: CircularProgressIndicator(color: violet)))
      else if (offers.isEmpty) const Padding(padding: EdgeInsets.all(20), child: Text('Aucune offre à afficher pour le moment.', style: TextStyle(color: muted), textAlign: TextAlign.center))
      else ...offers.take(5).map((o) => OfferCard(
          offer: Map<String, dynamic>.from(o),
          onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => OfferDetailPage(offer: Map<String, dynamic>.from(o)))),
        )),
    ],
  );

  Widget _benefit(IconData icon, String title, String desc) => Padding(
    padding: const EdgeInsets.only(bottom: 10),
    child: SurfaceCard(padding: const EdgeInsets.all(14), child: Row(children: [
      Container(width: 42, height: 42, decoration: BoxDecoration(color: violetSoft, borderRadius: BorderRadius.circular(13)), child: Icon(icon, color: violet)),
      const SizedBox(width: 12),
      Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(title, style: const TextStyle(fontWeight: FontWeight.w800, color: ink)),
        Text(desc, style: const TextStyle(color: muted, fontSize: 12)),
      ])),
    ])),
  );
}