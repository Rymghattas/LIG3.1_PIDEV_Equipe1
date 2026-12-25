import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';
import 'package:file_picker/file_picker.dart';
import 'package:dio/dio.dart';
import '../../core/app_core.dart';
class OffersPage extends StatefulWidget{final Map<String,dynamic>? user;const OffersPage({super.key,this.user});@override State<OffersPage> createState()=>_OffersPageState();}
class _OffersPageState extends State<OffersPage>{List all=[];bool loading=true;String search='',city='',contract='',mode='',level='';String error='';@override void initState(){super.initState();_load();}Future<void> _load()async{try{final v=await api.get('/offers');all=v is List?v:[];try{final links=await api.get('/offer-skills');if(links is List){for(final offer in all){final id=offer['idOffer'];final names=<String>[];for(final link in links){if(link is Map && '${link['offer']?['idOffer']}'=='$id'){final skill=link['skill'];if(skill is Map&&skill['name']!=null)names.add(skill['name'].toString());}}offer['skills']=names;}}}catch(_){}}catch(e){error=e.toString();}if(mounted)setState(()=>loading=false);}List get filtered=>all.where((o){final s='${o['title']} ${o['organization']?['name']??''} ${(o['skills']??[]).join(' ')}'.toLowerCase();return s.contains(search.toLowerCase())&&(city.isEmpty||o['city']==city)&&(contract.isEmpty||o['contractType']==contract)&&(mode.isEmpty||o['workMode']==mode)&&(level.isEmpty||o['studyLevel']==level);}).toList()..sort((a,b)=>((b['urgent']==true)?1:0).compareTo((a['urgent']==true)?1:0));
@override Widget build(BuildContext context)=>Column(children:[const PageIntro('Trouvez le poste qui vous correspond','Explorez les offres et trouvez votre prochaine aventure.'),Padding(padding:const EdgeInsets.symmetric(horizontal:16),child:SurfaceCard(child:Column(children:[TextField(decoration:const InputDecoration(prefixIcon:Icon(Icons.search),hintText:'Offre, organisation, compétence...'),onChanged:(v)=>setState(()=>search=v)),const SizedBox(height:9),Row(children:[Expanded(child:_filter(city,['','Tunis','Ariana','Sfax','Sousse','Bizerte','Monastir'],'Toutes les villes',(v)=>city=v)),const SizedBox(width:8),Expanded(child:_filter(contract,['','Full-Time','Part-Time','Stage','Freelance'],'Contrat',(v)=>contract=v))]),const SizedBox(height:9),Row(children:[Expanded(child:_filter(mode,['','Présentiel','Télétravail','Hybride'],'Mode',(v)=>mode=v)),const SizedBox(width:8),Expanded(child:_filter(level,['','Tous niveaux','Licence','Master','Doctorat'],'Niveau',(v)=>level=v))])]))),Padding(padding:const EdgeInsets.fromLTRB(20,16,20,6),child:Align(alignment:Alignment.centerLeft,child:Text('${filtered.length} opportunité(s)',style:const TextStyle(fontWeight:FontWeight.w800,color:ink)))),Expanded(child:loading?const Center(child:CircularProgressIndicator(color:violet)):error.isNotEmpty?Center(child:Text(error)):filtered.isEmpty?const Center(child:Text('Aucune offre trouvée.')):ListView(children:filtered.map((o)=>OfferCard(offer:Map<String,dynamic>.from(o),onTap:()=>Navigator.push(context,MaterialPageRoute(builder:(_)=>OfferDetailPage(offer:Map<String,dynamic>.from(o),user:widget.user))))).toList()))]);
Widget _filter(String val,List<String> options,String hint,ValueChanged<String> change)=>DropdownButtonFormField<String>(value:val.isEmpty?null:val,decoration:InputDecoration(hintText:hint,contentPadding:const EdgeInsets.symmetric(horizontal:10,vertical:12)),isExpanded:true,items:options.map((v)=>DropdownMenuItem(value:v,child:Text(v.isEmpty?hint:v,overflow:TextOverflow.ellipsis,style:const TextStyle(fontSize:12)))).toList(),onChanged:(v)=>setState(()=>change(v??'')));}

class OfferCard extends StatelessWidget{final Map<String,dynamic> offer;final VoidCallback onTap;const OfferCard({super.key,required this.offer,required this.onTap});@override Widget build(BuildContext context){final org=offer['organization'];final skills=offer['skills'];return Padding(padding:const EdgeInsets.fromLTRB(16,5,16,9),child:SurfaceCard(child:InkWell(onTap:onTap,borderRadius:BorderRadius.circular(14),child:Column(crossAxisAlignment:CrossAxisAlignment.start,children:[Row(children:[Expanded(child:Text(offer['title']?.toString()??'Offre',style:const TextStyle(fontWeight:FontWeight.w800,fontSize:16,color:ink))),if(offer['urgent']==true)const Chip(label:Text('URGENT',style:TextStyle(fontSize:10,color:Colors.white)),backgroundColor:Color(0xFFBD3544),side:BorderSide.none)]),const SizedBox(height:4),Text(org is Map?(org['name']?.toString()??'Organisation'):'Organisation',style:const TextStyle(color:violet,fontWeight:FontWeight.w700)),const SizedBox(height:9),Wrap(spacing:12,runSpacing:6,children:[_meta(Icons.location_on_outlined,offer['city']?.toString()??'Ville non précisée'),_meta(Icons.work_outline,offer['contractType']?.toString()??'Contrat'),_meta(Icons.home_work_outlined,offer['workMode']?.toString()??'')]),if(skills is List&&skills.isNotEmpty)Padding(padding:const EdgeInsets.only(top:12),child:Wrap(spacing:6,runSpacing:6,children:skills.take(4).map((s)=>_tag(s.toString())).toList())),const SizedBox(height:12),const Row(mainAxisAlignment:MainAxisAlignment.end,children:[Text('Voir les détails',style:TextStyle(color:violet,fontWeight:FontWeight.w800)),Icon(Icons.arrow_forward,color:violet,size:17)])]))));}}
Widget _meta(IconData i,String s){final icon=i==Icons.location_on_outlined?SvgPicture.asset('assets/icons/pin.svg',width:14,height:14):i==Icons.work_outline?SvgPicture.asset('assets/icons/briefcase.svg',width:14,height:14):Icon(i,size:14,color:muted);return Row(mainAxisSize:MainAxisSize.min,children:[icon,const SizedBox(width:3),Text(s,style:const TextStyle(fontSize:11,color:muted))]);}Widget _tag(String s)=>Container(padding:const EdgeInsets.symmetric(horizontal:9,vertical:5),decoration:BoxDecoration(color:violetSoft,borderRadius:BorderRadius.circular(20)),child:Text(s,style:const TextStyle(fontSize:11,color:violet,fontWeight:FontWeight.w700)));

class OfferDetailPage extends StatefulWidget {
  final Map<String, dynamic> offer;
  final Map<String, dynamic>? user;

  const OfferDetailPage({super.key, required this.offer, this.user});

  @override
  State<OfferDetailPage> createState() => _OfferDetailPageState();
}

class _OfferDetailPageState extends State<OfferDetailPage> {
  dynamic matching;
  bool loadingMatching = false;
  bool busy = false;
  bool checkingApplication = false;
  bool alreadyApplied = false;
  PlatformFile? coverLetter;
  String error = '';

  @override
  void initState() {
    super.initState();
    _loadMatching();
    _checkExistingApplication();
  }

  Future<void> _loadMatching() async {
    final developerId = widget.user?['idDeveloper'];
    if (developerId == null) return;

    if (mounted) setState(() => loadingMatching = true);
    try {
      final result = await api.get('/matching/developer/$developerId');
      if (result is List) {
        for (final item in result) {
          if ('${item['offerId']}' == '${widget.offer['idOffer']}') {
            matching = item;
            break;
          }
        }
      }
    } catch (_) {
      // Le matching est indépendant de l'envoi d'une candidature.
    } finally {
      if (mounted) setState(() => loadingMatching = false);
    }
  }

  Future<void> _checkExistingApplication() async {
    final developerId = widget.user?['idDeveloper'];
    if (developerId == null) return;

    setState(() => checkingApplication = true);
    try {
      final result = await api.get('/applications/developer/$developerId');
      if (result is List) {
        alreadyApplied = result.any((item) =>
        item is Map &&
            '${item['offer'] is Map ? item['offer']['idOffer'] : ''}' ==
                '${widget.offer['idOffer']}');
      }
    } catch (_) {
      // Le backend vérifie aussi les candidatures en double à l'envoi.
    } finally {
      if (mounted) setState(() => checkingApplication = false);
    }
  }

  Future<void> _pickCoverLetter() async {
    try {
      final result = await FilePicker.platform.pickFiles(
        type: FileType.custom,
        allowedExtensions: ['pdf'],
        allowMultiple: false,
        withData: false,
      );
      if (result == null || result.files.isEmpty) return;

      final file = result.files.single;
      if (file.path == null) {
        setState(() => error = 'Impossible de lire ce fichier. Choisissez un PDF accessible.');
        return;
      }
      if (!file.name.toLowerCase().endsWith('.pdf')) {
        setState(() => error = 'La lettre de motivation doit être au format PDF.');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setState(() => error = 'Le fichier PDF ne doit pas dépasser 5 Mo.');
        return;
      }

      setState(() {
        coverLetter = file;
        error = '';
      });
    } catch (e) {
      setState(() => error = 'Impossible de sélectionner le fichier : $e');
    }
  }

  Future<void> _apply() async {
    final developerId = widget.user?['idDeveloper'];
    final offerId = widget.offer['idOffer'];

    if (developerId == null) {
      setState(() => error = 'Connectez-vous avec un compte développeur pour postuler.');
      return;
    }
    if (offerId == null) {
      setState(() => error = 'Identifiant de l’offre introuvable.');
      return;
    }
    if (alreadyApplied) {
      setState(() => error = 'Vous avez déjà postulé à cette offre.');
      return;
    }

    setState(() {
      busy = true;
      error = '';
    });

    try {
      final fields = <String, dynamic>{
        'developerId': developerId.toString(),
        'offerId': offerId.toString(),
      };

      // Le champ coverLetter est volontaire : il est absent si aucun PDF n'a été choisi.
      if (coverLetter?.path != null) {
        fields['coverLetter'] = await MultipartFile.fromFile(
          coverLetter!.path!,
          filename: coverLetter!.name,
        );
      }

      await api.multipart('/applications', FormData.fromMap(fields));
      if (!mounted) return;
      setState(() => alreadyApplied = true);
      await showDialog<void>(
        context: context,
        builder: (dialogContext) => AlertDialog(
          title: const Text('Candidature envoyée'),
          content: Text(coverLetter == null
              ? 'Votre candidature a été envoyée sans lettre de motivation.'
              : 'Votre candidature et votre lettre de motivation ont été envoyées.'),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(dialogContext),
              child: const Text('OK'),
            ),
          ],
        ),
      );
    } catch (e) {
      if (mounted) setState(() => error = e.toString());
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final offer = widget.offer;
    final organization = offer['organization'];
    final skills = offer['skills'];
    final canApply = widget.user?['role'] == 'DEVELOPPEUR' &&
        widget.user?['idDeveloper'] != null;

    return Scaffold(
      appBar: AppBar(title: const Text('Détail de l’offre')),
      body: ListView(
        padding: const EdgeInsets.all(18),
        children: [
          SurfaceCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  offer['title']?.toString() ?? 'Offre',
                  style: const TextStyle(fontSize: 23, fontWeight: FontWeight.w900, color: ink),
                ),
                const SizedBox(height: 8),
                Text(
                  organization is Map
                      ? (organization['name']?.toString() ?? 'Organisation')
                      : 'Organisation',
                  style: const TextStyle(color: violet, fontWeight: FontWeight.w700),
                ),
                const Divider(height: 26),
                _detail('Ville', offer['city']),
                _detail('Contrat', offer['contractType']),
                _detail('Mode de travail', offer['workMode']),
                _detail('Niveau d’étude', offer['studyLevel']),
                const SizedBox(height: 12),
                const Text('Description', style: TextStyle(fontWeight: FontWeight.w800)),
                const SizedBox(height: 6),
                Text(
                  offer['description']?.toString() ?? 'Aucune description.',
                  style: const TextStyle(color: muted, height: 1.5),
                ),
                if (skills is List && skills.isNotEmpty) ...[
                  const SizedBox(height: 16),
                  const Text('Compétences requises', style: TextStyle(fontWeight: FontWeight.w800)),
                  Wrap(
                    spacing: 6,
                    children: skills
                        .map<Widget>((skill) => Chip(
                      label: Text(skill is Map ? '${skill['name']}' : '$skill'),
                    ))
                        .toList(),
                  ),
                ],
                const SizedBox(height: 20),
                if (widget.user == null)
                  const Text(
                    'Connectez-vous comme développeur pour postuler.',
                    style: TextStyle(color: muted),
                  ),
                if (error.isNotEmpty)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 10),
                    child: Text(error, style: const TextStyle(color: Colors.red)),
                  ),
                if (canApply) ...[
                  const Divider(height: 24),
                  const Text(
                    'Lettre de motivation (facultative)',
                    style: TextStyle(fontWeight: FontWeight.w800),
                  ),
                  const SizedBox(height: 5),
                  const Text(
                    'Vous pouvez postuler directement sans joindre de lettre. Si vous le souhaitez, ajoutez un fichier PDF de 5 Mo maximum.',
                    style: TextStyle(color: muted, fontSize: 12, height: 1.4),
                  ),
                  const SizedBox(height: 10),
                  OutlinedButton.icon(
                    onPressed: busy || alreadyApplied ? null : _pickCoverLetter,
                    icon: const Icon(Icons.attach_file),
                    label: Text(coverLetter == null
                        ? 'Ajouter une lettre PDF (facultatif)'
                        : 'Changer la lettre PDF'),
                  ),
                  if (coverLetter != null)
                    Padding(
                      padding: const EdgeInsets.only(top: 6, bottom: 8),
                      child: Row(
                        children: [
                          const Icon(Icons.picture_as_pdf, color: violet, size: 18),
                          const SizedBox(width: 7),
                          Expanded(
                            child: Text(coverLetter!.name, overflow: TextOverflow.ellipsis),
                          ),
                          IconButton(
                            tooltip: 'Retirer la lettre',
                            onPressed: busy ? null : () => setState(() => coverLetter = null),
                            icon: const Icon(Icons.close, color: Colors.red),
                          ),
                        ],
                      ),
                    ),
                  const SizedBox(height: 10),
                  if (checkingApplication)
                    const Center(child: CircularProgressIndicator(color: violet))
                  else if (alreadyApplied)
                    const SizedBox(
                      width: double.infinity,
                      child: Text(
                        'Vous avez déjà postulé à cette offre.',
                        textAlign: TextAlign.center,
                        style: TextStyle(color: green, fontWeight: FontWeight.w700),
                      ),
                    )
                  else
                    PrimaryButton(
                      busy ? 'Envoi en cours...' : 'Postuler',
                      busy: busy,
                      onTap: _apply,
                    ),
                ],
              ],
            ),
          ),
          if (widget.user?['idDeveloper'] != null) ...[
            const SizedBox(height: 14),
            const PageIntro('Matching', 'Compatibilité de votre profil avec cette offre.'),
            if (loadingMatching)
              const Center(child: CircularProgressIndicator(color: violet))
            else if (matching is Map)
              _matchingCard(Map<String, dynamic>.from(matching))
            else
              const Text(
                'Le résultat de matching n’est pas disponible pour cette offre.',
                style: TextStyle(color: muted),
              ),
          ],
        ],
      ),
    );
  }
}

Widget _matchingCard(Map<String, dynamic> matching) => SurfaceCard(
  child: Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      Text(
        '${matching['score'] ?? 0}% de compatibilité',
        style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w900, color: violet),
      ),
      if (matching['explanation'] != null)
        Text('${matching['explanation']}', style: const TextStyle(color: muted)),
      const SizedBox(height: 10),
      const Text('Compétences correspondantes', style: TextStyle(fontWeight: FontWeight.w800)),
      Wrap(
        children: (matching['matchedSkills'] as List? ?? [])
            .map<Widget>((skill) => Chip(
          label: Text('$skill'),
          backgroundColor: violetSoft,
        ))
            .toList(),
      ),
      const Text('Compétences manquantes', style: TextStyle(fontWeight: FontWeight.w800)),
      Wrap(
        children: (matching['missingSkills'] as List? ?? [])
            .map<Widget>((skill) => Chip(
          label: Text('$skill'),
          backgroundColor: const Color(0xFFFFEBEE),
        ))
            .toList(),
      ),
    ],
  ),
);

Widget _detail(String label, dynamic value) => Padding(
  padding: const EdgeInsets.only(bottom: 8),
  child: Row(
    children: [
      SizedBox(width: 125, child: Text(label, style: const TextStyle(color: muted))),
      Expanded(
        child: Text(value?.toString() ?? '—', style: const TextStyle(fontWeight: FontWeight.w700)),
      ),
    ],
  ),
);
