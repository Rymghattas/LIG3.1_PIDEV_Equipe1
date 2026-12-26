import 'package:flutter/material.dart';
import 'package:file_picker/file_picker.dart';
import 'package:dio/dio.dart';
import '../../core/app_core.dart';

const _languages = ['Python','Java','C','R','PHP','C++','JavaScript','TypeScript','C#','Go','Autre'];
const _sectors = ['Informatique','Finance','Education','Industrie','Commerce','Autre'];
const _sizes = ['1-10 employés','11-50 employés','51-200 employés','201-500 employés','501-1000 employés','Plus de 1000 employés'];

class RegisterPage extends StatefulWidget {
  final ValueChanged<Map<String,dynamic>> onUser;
  const RegisterPage({super.key, required this.onUser});
  @override State<RegisterPage> createState()=>_RegisterPageState();
}
class _RegisterPageState extends State<RegisterPage> {
  String type='DEVELOPPEUR'; bool busy=false; String error=''; PlatformFile? cv; final selected=<String>{};
  final c={for(final k in ['name','email','password','confirm','phone','birthDate','bio','education','experience','linkedin','github','frameworks','website','sector','address','description','organizationSize']) k:TextEditingController()};
  @override void dispose(){for(final x in c.values){x.dispose();}super.dispose();}
  Future<void> _submit() async {
    final name=c['name']!.text.trim(), email=c['email']!.text.trim(), pass=c['password']!.text;
    if(name.length<2 || !RegExp(r'^\S+@\S+\.\S+$').hasMatch(email) || !RegExp(r'^(?=.*[A-Za-z])(?=.*\d).{8,}$').hasMatch(pass) || pass!=c['confirm']!.text || c['phone']!.text.replaceAll(RegExp(r'\D'),'').length!=8){setState(()=>error='Vérifiez les champs obligatoires, le téléphone, et la confirmation du mot de passe.');return;}
    if(type=='DEVELOPPEUR' && (c['birthDate']!.text.isEmpty || selected.isEmpty)){setState(()=>error='La date de naissance et au moins un langage sont obligatoires.');return;}
    if(type=='ORGANISATION' && (c['sector']!.text.isEmpty || c['address']!.text.isEmpty || c['description']!.text.trim().length<10)){setState(()=>error='Le secteur, l’adresse et une description de 10 caractères minimum sont obligatoires.');return;}
    setState(() { busy=true; error=''; });
    try {
      final body = type=='DEVELOPPEUR' ? <String,dynamic>{
        'fullName':name,'email':email,'password':pass,'birthDate':c['birthDate']!.text,
        'phone':'+216 ${c['phone']!.text.trim()}','bio':c['bio']!.text.trim(),
        'education':c['education']!.text.trim(),'experience':c['experience']!.text.trim(),
        'linkedin':c['linkedin']!.text.trim(),'github':c['github']!.text.trim(),
        'frameworks':c['frameworks']!.text.trim(),'technologies':selected.toList(),
      } : <String,dynamic>{
        'name':name,'email':email,'password':pass,'phone':'+216 ${c['phone']!.text.trim()}',
        'website':c['website']!.text.trim(),'sector':c['sector']!.text,
        'address':c['address']!.text.trim(),'description':c['description']!.text.trim(),
        'organizationSize':c['organizationSize']!.text,
      };
      var r=await api.post(type=='DEVELOPPEUR'?'/auth/register/developer':'/auth/register/organization',body);
      if(type=='DEVELOPPEUR' && cv?.path!=null && r is Map && r['idDeveloper']!=null){final form=FormData.fromMap({'file':await MultipartFile.fromFile(cv!.path!,filename:cv!.name)});r=await api.multipart('/developers/${r['idDeveloper']}/cv',form);}
      if(r is Map){
        // L'inscription ne crée pas de session Spring Security : on connecte le compte immédiatement.
        await api.post('/auth/login',{'email':email,'password':pass});
        final me=await api.get('/auth/me');
        if(me is Map) widget.onUser(normalizeUser(Map<String,dynamic>.from(me)));
      }
    } catch(e){if(mounted)setState(()=>error=e.toString());}
    finally{if(mounted)setState(()=>busy=false);}
  }
  Widget _field(String key,String label,{bool secret=false,int lines=1,String? hint})=>Padding(padding:const EdgeInsets.only(bottom:12),child:TextField(controller:c[key],obscureText:secret,maxLines:secret?1:lines,decoration:InputDecoration(labelText:label,hintText:hint)));
  Widget _dropdown(String key,String label,List<String> values)=>Padding(padding:const EdgeInsets.only(bottom:12),child:DropdownButtonFormField<String>(decoration:InputDecoration(labelText:label),isExpanded:true,items:values.map((v)=>DropdownMenuItem(value:v,child:Text(v))).toList(),onChanged:(v)=>c[key]!.text=v??''));
  @override Widget build(BuildContext context)=>ListView(padding:const EdgeInsets.all(18),children:[const PageIntro('Créez votre compte','Choisissez votre espace pour commencer.'),SurfaceCard(child:Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[SegmentedButton<String>(segments:const [ButtonSegment(value:'DEVELOPPEUR',label:Text('Développeur')),ButtonSegment(value:'ORGANISATION',label:Text('Organisation'))],selected:{type},onSelectionChanged:(v)=>setState(()=>type=v.first)),const SizedBox(height:18),_field('name',type=='DEVELOPPEUR'?'Nom complet':'Nom de l’organisation'),_field('email','Email'),_field('password','Mot de passe',secret:true),_field('confirm','Confirmer le mot de passe',secret:true),_field('phone','Téléphone (+216)',hint:'12 345 678'),
    if(type=='DEVELOPPEUR')...[
      _field('birthDate','Date de naissance (AAAA-MM-JJ)',hint:'2002-05-20'),
      const Align(alignment:Alignment.centerLeft,child:Text('Langages de programmation préférés',style:TextStyle(fontWeight:FontWeight.w700))),
      Wrap(spacing:4,runSpacing:0,children:_languages.map((l)=>SizedBox(width:145,child:CheckboxListTile(dense:true,contentPadding:EdgeInsets.zero,title:Text(l,style:const TextStyle(fontSize:13)),value:selected.contains(l),onChanged:(v)=>setState(()=>v==true?selected.add(l):selected.remove(l))))).toList()),
      _field('bio','Bio (facultatif)',lines:3),_field('education','Niveau d’étude'),_field('experience','Expériences',lines:4),_field('frameworks','Frameworks préférés',hint:'React, Spring Boot'),_field('linkedin','LinkedIn (facultatif)'),_field('github','GitHub (facultatif)'),
      OutlinedButton.icon(onPressed:()async{final f=await FilePicker.platform.pickFiles(type:FileType.custom,allowedExtensions:['pdf','doc','docx']);if(f!=null){final file=f.files.single;if(file.size>5*1024*1024){setState(()=>error='Le CV ne doit pas dépasser 5 Mo.');}else{setState(()=>cv=file);}}},icon:const Icon(Icons.upload_file),label:Text(cv==null?'Ajouter un CV (facultatif)':'CV : ${cv!.name}')),
    ] else ...[
      _dropdown('sector','Secteur d’activité',_sectors),_dropdown('organizationSize','Taille de l’organisation',_sizes),_field('address','Adresse'),_field('website','Site web (facultatif)'),_field('description','Description',lines:4),
    ],
    if(error.isNotEmpty)Padding(padding:const EdgeInsets.only(bottom:12),child:Text(error,style:const TextStyle(color:Colors.red))),PrimaryButton('Créer mon compte',busy:busy,onTap:_submit),
  ]))]);
}
