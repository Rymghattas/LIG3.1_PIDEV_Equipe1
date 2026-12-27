import 'package:flutter/material.dart';
import 'package:file_picker/file_picker.dart';
import 'package:dio/dio.dart';
import '../../core/app_core.dart';
import 'package:image_picker/image_picker.dart';
import '../../core/profile_image_service.dart';
import '../../shared/widgets/profile_avatar.dart';

class ProfilePage extends StatefulWidget {
  final Map<String, dynamic>? user;
  const ProfilePage({super.key, this.user});

  @override
  State<ProfilePage> createState() => _ProfilePageState();
}

class _ProfilePageState extends State<ProfilePage> {
  Map<String, dynamic> data = {};
  List evaluations = [];
  bool loading = true, editing = false, busy = false;
  String error = '', message = '';
  PlatformFile? newCv;
  final languages = <String>{};

  // Gestion de la photo de profil
  final ImagePicker imagePicker = ImagePicker();
  bool imageBusy = false;
  int imageRefreshToken = 0;

  String? get profileId {
    final currentUser = widget.user ?? const <String, dynamic>{};
    final id = isOrg
        ? data['idOrganization'] ?? currentUser['idOrganization']
        : data['idDeveloper'] ?? currentUser['idDeveloper'];
    return id?.toString();
  }

  String get profileType => isOrg ? 'organizations' : 'developers';

  final c = {
    for (final k in [
      'fullName', 'birthDate', 'phone', 'bio', 'education',
      'experience', 'frameworks', 'linkedin', 'github',
      'name', 'description', 'sector', 'organizationSize',
      'website', 'address'
    ])
      k: TextEditingController()
  };

  bool get isOrg =>
      (widget.user ?? const <String, dynamic>{})['role'] == 'ORGANISATION';

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    for (final x in c.values) {
      x.dispose();
    }
    super.dispose();
  }

  Future<void> _load() async {
    try {
      final currentUser = widget.user ?? const <String, dynamic>{};
      final id = isOrg
          ? currentUser['idOrganization']
          : currentUser['idDeveloper'];

      if (id == null) {
        throw Exception('Connectez-vous pour consulter votre profil.');
      }

      final r = await api.get(
        isOrg ? '/organizations/$id' : '/developers/$id',
      );

      if (r is Map) {
        data = Map<String, dynamic>.from(r);
        _fill();
      }

      if (!isOrg) {
        final ev = await api.get('/evaluations/developer/$id');
        evaluations = ev is List ? ev : [];
      }
    } catch (e) {
      error = e.toString();
    }

    if (mounted) setState(() => loading = false);
  }

  void _fill() {
    for (final k in c.keys) {
      c[k]!.text = data[k]?.toString() ?? '';
    }

    languages
      ..clear()
      ..addAll(
        (data['technologies'] as List? ?? []).map((e) => e.toString()),
      );
  }

  Future<void> _save() async {
    setState(() {
      busy = true;
      error = '';
      message = '';
    });

    try {
      final id = isOrg
          ? data['idOrganization']
          : data['idDeveloper'];

      final Map<String, dynamic> body = isOrg
          ? {
        'name': c['name']!.text.trim(),
        'description': c['description']!.text.trim(),
        'sector': c['sector']!.text.trim(),
        'organizationSize': c['organizationSize']!.text.trim(),
        'website': c['website']!.text.trim(),
        'address': c['address']!.text.trim(),
        'phone': c['phone']!.text.trim(),
      }
          : {
        'fullName': c['fullName']!.text.trim(),
        'birthDate': c['birthDate']!.text.trim().isEmpty
            ? null
            : c['birthDate']!.text.trim(),
        'phone': c['phone']!.text.trim(),
        'bio': c['bio']!.text.trim(),
        'education': c['education']!.text.trim(),
        'experience': c['experience']!.text.trim(),
        'frameworks': c['frameworks']!.text.trim(),
        'linkedin': c['linkedin']!.text.trim(),
        'github': c['github']!.text.trim(),
        'technologies': languages.toList(),
      };

      final r = await api.put(
        '${isOrg ? '/organizations' : '/developers'}/$id',
        body,
      );

      if (r is Map) {
        data = Map<String, dynamic>.from(r);
      }

      if (!isOrg && newCv?.path != null) {
        final form = FormData.fromMap({
          'file': await MultipartFile.fromFile(
            newCv!.path!,
            filename: newCv!.name,
          ),
        });

        final updated = await api.multipart(
          '/developers/$id/cv',
          form,
        );

        if (updated is Map) {
          data = Map<String, dynamic>.from(updated);
        }

        newCv = null;
      }

      if (mounted) {
        setState(() {
          editing = false;
          message = 'Profil mis à jour.';
        });
      }

      await _load();
    } catch (e) {
      if (mounted) setState(() => error = e.toString());
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  Future<void> _changeProfilePhoto() async {
    if (profileId == null || profileId!.isEmpty) {
      setState(() => error = 'Identifiant du profil introuvable.');
      return;
    }

    try {
      final picked = await imagePicker.pickImage(
        source: ImageSource.gallery,
        imageQuality: 85,
        maxWidth: 1200,
      );

      if (picked == null) return;

      if (await picked.length() > 5 * 1024 * 1024) {
        if (mounted) {
          setState(() => error = 'La photo ne doit pas dépasser 5 Mo.');
        }
        return;
      }

      if (!mounted) return;
      setState(() {
        imageBusy = true;
        error = '';
        message = '';
      });

      await profileImageService.uploadImage(
        type: profileType,
        id: profileId!,
        image: picked,
      );

      if (!mounted) return;
      setState(() {
        imageRefreshToken++;
        message = 'Photo de profil mise à jour.';
      });
    } catch (e) {
      if (mounted) setState(() => error = e.toString());
    } finally {
      if (mounted) setState(() => imageBusy = false);
    }
  }

  Future<void> _deleteProfilePhoto() async {
    if (profileId == null || profileId!.isEmpty) {
      setState(() => error = 'Identifiant du profil introuvable.');
      return;
    }

    final confirmed = await showDialog<bool>(
      context: context,
      builder: (dialogContext) => AlertDialog(
        title: const Text('Supprimer la photo'),
        content: const Text(
          'Voulez-vous vraiment supprimer votre photo de profil ?',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(dialogContext, false),
            child: const Text('Annuler'),
          ),
          TextButton(
            onPressed: () => Navigator.pop(dialogContext, true),
            child: const Text(
              'Supprimer',
              style: TextStyle(color: Colors.red),
            ),
          ),
        ],
      ),
    );

    if (confirmed != true || !mounted) return;

    try {
      setState(() {
        imageBusy = true;
        error = '';
        message = '';
      });

      await profileImageService.deleteImage(
        type: profileType,
        id: profileId!,
      );

      if (!mounted) return;
      setState(() {
        imageRefreshToken++;
        message = 'Photo de profil supprimée.';
      });
    } catch (e) {
      if (mounted) setState(() => error = e.toString());
    } finally {
      if (mounted) setState(() => imageBusy = false);
    }
  }

  Widget _sectionTitle(String title, {String? subtitle}) {
    return Padding(
      padding: const EdgeInsets.only(top: 22, bottom: 12),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            title,
            style: const TextStyle(
              color: ink,
              fontSize: 17,
              fontWeight: FontWeight.w900,
            ),
          ),
          if (subtitle != null) ...[
            const SizedBox(height: 4),
            Text(
              subtitle,
              style: const TextStyle(color: muted, fontSize: 12),
            ),
          ],
        ],
      ),
    );
  }

  Widget _infoCard({
    required IconData icon,
    required String label,
    dynamic value,
  }) {
    final text = value?.toString().trim() ?? '';

    return Container(
      margin: const EdgeInsets.only(bottom: 10),
      padding: const EdgeInsets.all(13),
      decoration: BoxDecoration(
        color: const Color(0xFFF9F7FF),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: const Color(0xFFEDE7FA)),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            width: 38,
            height: 38,
            decoration: BoxDecoration(
              color: violetSoft,
              borderRadius: BorderRadius.circular(11),
            ),
            child: Icon(icon, color: violet, size: 19),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  label,
                  style: const TextStyle(color: muted, fontSize: 11),
                ),
                const SizedBox(height: 4),
                Text(
                  text.isEmpty ? 'Non renseigné' : text,
                  style: const TextStyle(
                    color: ink,
                    fontWeight: FontWeight.w700,
                    fontSize: 13,
                    height: 1.4,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _edit(String key, String label, {int lines = 1}) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 13),
      child: TextField(
        controller: c[key],
        maxLines: lines,
        decoration: InputDecoration(
          labelText: label,
          filled: true,
          fillColor: const Color(0xFFFAF9FD),
          border: OutlineInputBorder(
            borderRadius: BorderRadius.circular(13),
            borderSide: const BorderSide(color: Color(0xFFE9E2F5)),
          ),
          enabledBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(13),
            borderSide: const BorderSide(color: Color(0xFFE9E2F5)),
          ),
          focusedBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(13),
            borderSide: const BorderSide(color: violet, width: 1.5),
          ),
        ),
      ),
    );
  }

  Widget _languageEditor() {
    return Wrap(
      spacing: 7,
      runSpacing: 7,
      children: [
        for (final l in [
          'Python', 'Java', 'C', 'R', 'PHP', 'C++',
          'JavaScript', 'TypeScript', 'C#', 'Go', 'Autre'
        ])
          FilterChip(
            label: Text(l),
            selected: languages.contains(l),
            selectedColor: violetSoft,
            checkmarkColor: violet,
            onSelected: (v) {
              setState(() {
                if (v) {
                  languages.add(l);
                } else {
                  languages.remove(l);
                }
              });
            },
          ),
      ],
    );
  }

  Widget _skillsCard() {
    final tech = (data['technologies'] as List? ?? [])
        .map((e) => e.toString())
        .where((e) => e.isNotEmpty)
        .toList();

    final frameworks = (data['frameworks'] ?? '')
        .toString()
        .split(RegExp(r'[,;]'))
        .map((e) => e.trim())
        .where((e) => e.isNotEmpty)
        .toList();

    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: const Color(0xFFEDE7FA)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Langages de programmation',
            style: TextStyle(fontWeight: FontWeight.w800, color: ink),
          ),
          const SizedBox(height: 12),
          if (tech.isEmpty)
            const Text('Aucun langage renseigné.', style: TextStyle(color: muted))
          else
            Wrap(
              spacing: 7,
              runSpacing: 7,
              children: tech.map((s) => _skillTag(s)).toList(),
            ),
          const SizedBox(height: 20),
          const Text(
            'Frameworks',
            style: TextStyle(fontWeight: FontWeight.w800, color: ink),
          ),
          const SizedBox(height: 12),
          if (frameworks.isEmpty)
            const Text('Aucun framework renseigné.', style: TextStyle(color: muted))
          else
            Wrap(
              spacing: 7,
              runSpacing: 7,
              children: frameworks.map((s) => _skillTag(s)).toList(),
            ),
        ],
      ),
    );
  }

  Widget _skillTag(String value) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      decoration: BoxDecoration(
        color: violetSoft,
        borderRadius: BorderRadius.circular(20),
      ),
      child: Text(
        value,
        style: const TextStyle(
          color: violet,
          fontWeight: FontWeight.w700,
          fontSize: 12,
        ),
      ),
    );
  }

  Widget _socialCard() {
    return Container(
      padding: const EdgeInsets.all(15),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: const Color(0xFFEDE7FA)),
      ),
      child: Column(
        children: [
          if ((data['linkedin'] ?? '').toString().isNotEmpty)
            _socialRow(Icons.link, 'LinkedIn', data['linkedin']),
          if ((data['linkedin'] ?? '').toString().isNotEmpty &&
              (data['github'] ?? '').toString().isNotEmpty)
            const Divider(height: 20),
          if ((data['github'] ?? '').toString().isNotEmpty)
            _socialRow(Icons.code, 'GitHub', data['github']),
          if ((data['linkedin'] ?? '').toString().isEmpty &&
              (data['github'] ?? '').toString().isEmpty)
            const Text(
              'Aucun lien professionnel renseigné.',
              style: TextStyle(color: muted),
            ),
        ],
      ),
    );
  }

  Widget _socialRow(IconData icon, String label, dynamic value) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Icon(icon, color: violet, size: 21),
        const SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(label, style: const TextStyle(color: muted, fontSize: 11)),
              const SizedBox(height: 3),
              Text(
                value.toString(),
                style: const TextStyle(
                  color: ink,
                  fontSize: 12,
                  fontWeight: FontWeight.w700,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _profileHeader(String name) {
    final email = data['email']?.toString() ??
        widget.user?['email']?.toString() ??
        '';

    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          colors: [violet, violetDark],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(22),
        boxShadow: [
          BoxShadow(
            color: violet.withOpacity(.20),
            blurRadius: 18,
            offset: const Offset(0, 8),
          ),
        ],
      ),
      child: Column(
        children: [
          ProfileAvatar(
            type: profileType,
            id: profileId,
            radius: 39,
            refreshToken: imageRefreshToken,
          ),
          const SizedBox(height: 6),
          if (imageBusy)
            const SizedBox(
              width: 20,
              height: 20,
              child: CircularProgressIndicator(
                color: Colors.white,
                strokeWidth: 2,
              ),
            )
          else
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                TextButton.icon(
                  onPressed: _changeProfilePhoto,
                  icon: const Icon(Icons.camera_alt, size: 16),
                  label: const Text('Changer'),
                  style: TextButton.styleFrom(
                    foregroundColor: Colors.white,
                    visualDensity: VisualDensity.compact,
                  ),
                ),
                TextButton.icon(
                  onPressed: _deleteProfilePhoto,
                  icon: const Icon(Icons.delete_outline, size: 16),
                  label: const Text('Supprimer'),
                  style: TextButton.styleFrom(
                    foregroundColor: Colors.white,
                    visualDensity: VisualDensity.compact,
                  ),
                ),
              ],
            ),
          const SizedBox(height: 7),
          Text(
            name.toString(),
            textAlign: TextAlign.center,
            style: const TextStyle(
              color: Colors.white,
              fontSize: 21,
              fontWeight: FontWeight.w900,
            ),
          ),
          const SizedBox(height: 5),
          Text(
            email,
            textAlign: TextAlign.center,
            style: const TextStyle(color: Colors.white70, fontSize: 12),
          ),
          const SizedBox(height: 15),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 13, vertical: 7),
            decoration: BoxDecoration(
              color: Colors.white.withOpacity(.17),
              borderRadius: BorderRadius.circular(20),
            ),
            child: Text(
              isOrg ? 'Compte Organisation' : 'Profil Développeur',
              style: const TextStyle(
                color: Colors.white,
                fontSize: 11,
                fontWeight: FontWeight.w700,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _evaluationCard(dynamic raw) {
    final e = Map<String, dynamic>.from(raw);
    final rating = (e['rating'] as num?)?.toInt() ?? 0;

    return Container(
      margin: const EdgeInsets.only(bottom: 10),
      padding: const EdgeInsets.all(15),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: const Color(0xFFEDE7FA)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              const Icon(Icons.star, color: Color(0xFFF5B942), size: 19),
              const SizedBox(width: 5),
              Text(
                '$rating/5',
                style: const TextStyle(
                  color: violet,
                  fontWeight: FontWeight.w900,
                ),
              ),
            ],
          ),
          const SizedBox(height: 9),
          Text(
            e['comment']?.toString() ?? 'Aucun commentaire.',
            style: const TextStyle(color: ink, height: 1.5),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    if (loading) {
      return const Center(
        child: CircularProgressIndicator(color: violet),
      );
    }

    final name = isOrg
        ? (data['name'] ?? 'Organisation')
        : (data['fullName'] ?? 'Développeur');

    return ListView(
      padding: const EdgeInsets.fromLTRB(18, 18, 18, 30),
      children: [
        Text(
          isOrg ? 'Mon organisation' : 'Mon profil',
          style: const TextStyle(
            fontSize: 23,
            fontWeight: FontWeight.w900,
            color: ink,
          ),
        ),
        const SizedBox(height: 5),
        Text(
          isOrg
              ? 'Gérez les informations de votre organisation.'
              : 'Présentez vos compétences et votre parcours professionnel.',
          style: const TextStyle(color: muted, fontSize: 12),
        ),
        const SizedBox(height: 18),

        if (!editing) ...[
          _profileHeader(name.toString()),

          if (error.isNotEmpty) ...[
            const SizedBox(height: 12),
            Text(error, style: const TextStyle(color: Colors.red)),
          ],
          if (message.isNotEmpty) ...[
            const SizedBox(height: 12),
            Text(message, style: const TextStyle(color: green)),
          ],

          _sectionTitle('Informations personnelles'),

          if (isOrg) ...[
            _infoCard(icon: Icons.business, label: 'Nom', value: data['name']),
            _infoCard(icon: Icons.category_outlined, label: 'Secteur', value: data['sector']),
            _infoCard(icon: Icons.groups_outlined, label: 'Taille', value: data['organizationSize']),
            _infoCard(icon: Icons.location_on_outlined, label: 'Adresse', value: data['address']),
            _infoCard(icon: Icons.phone_outlined, label: 'Téléphone', value: data['phone']),
            _infoCard(icon: Icons.language, label: 'Site web', value: data['website']),
            _infoCard(icon: Icons.description_outlined, label: 'Description', value: data['description']),
          ] else ...[
            _infoCard(icon: Icons.school_outlined, label: 'Niveau d’étude', value: data['education'] ?? data['niveauEtudes']),
            _infoCard(icon: Icons.phone_outlined, label: 'Téléphone', value: data['phone']),
            _infoCard(icon: Icons.calendar_today_outlined, label: 'Date de naissance', value: data['birthDate']),
            _infoCard(icon: Icons.person_outline, label: 'Bio', value: data['bio']),
            _infoCard(icon: Icons.work_outline, label: 'Expériences', value: data['experience']),
            _infoCard(
              icon: Icons.picture_as_pdf_outlined,
              label: 'CV',
              value: data['cv'] == null ? 'Aucun CV ajouté' : 'CV disponible',
            ),

            _sectionTitle(
              'Compétences',
              subtitle: 'Vos langages et technologies maîtrisés.',
            ),
            _skillsCard(),

            _sectionTitle(
              'Réseaux professionnels',
              subtitle: 'Retrouvez vos profils professionnels.',
            ),
            _socialCard(),
          ],

          const SizedBox(height: 20),
          PrimaryButton(
            'Modifier mon profil',
            onTap: () => setState(() {
              editing = true;
              error = '';
              message = '';
            }),
          ),
        ] else ...[
          _profileHeader(name.toString()),
          _sectionTitle('Modifier les informations'),

          SurfaceCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                if (error.isNotEmpty)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 12),
                    child: Text(
                      error,
                      style: const TextStyle(color: Colors.red),
                    ),
                  ),

                if (isOrg) ...[
                  _edit('name', 'Nom de l’organisation'),
                  _edit('sector', 'Secteur'),
                  _edit('organizationSize', 'Taille'),
                  _edit('address', 'Adresse'),
                  _edit('phone', 'Téléphone'),
                  _edit('website', 'Site web'),
                  _edit('description', 'Description', lines: 4),
                ] else ...[
                  _edit('fullName', 'Nom complet'),
                  _edit('birthDate', 'Date de naissance (AAAA-MM-JJ)'),
                  _edit('phone', 'Téléphone'),
                  _edit('education', 'Niveau d’étude'),
                  _edit('bio', 'Bio', lines: 3),
                  _edit('experience', 'Expériences', lines: 4),
                  _edit('frameworks', 'Frameworks'),
                  _edit('linkedin', 'LinkedIn'),
                  _edit('github', 'GitHub'),

                  const SizedBox(height: 5),
                  const Text(
                    'Langages de programmation',
                    style: TextStyle(
                      fontWeight: FontWeight.w800,
                      color: ink,
                    ),
                  ),
                  const SizedBox(height: 10),
                  _languageEditor(),

                  const SizedBox(height: 18),
                  OutlinedButton.icon(
                    onPressed: () async {
                      final f = await FilePicker.platform.pickFiles(
                        type: FileType.custom,
                        allowedExtensions: ['pdf'],
                      );

                      if (f != null) {
                        final file = f.files.single;

                        if (file.size > 5 * 1024 * 1024) {
                          setState(() {
                            error = 'Le CV ne doit pas dépasser 5 Mo.';
                          });
                        } else {
                          setState(() => newCv = file);
                        }
                      }
                    },
                    icon: const Icon(Icons.upload_file),
                    label: Text(
                      newCv == null
                          ? 'Remplacer / ajouter le CV PDF'
                          : 'CV : ${newCv!.name}',
                    ),
                  ),
                ],

                const SizedBox(height: 18),
                PrimaryButton(
                  'Enregistrer les modifications',
                  busy: busy,
                  onTap: _save,
                ),
                TextButton(
                  onPressed: busy
                      ? null
                      : () {
                    setState(() {
                      editing = false;
                      error = '';
                      newCv = null;
                      _fill();
                    });
                  },
                  child: const Text(
                    'Annuler',
                    style: TextStyle(color: muted),
                  ),
                ),
              ],
            ),
          ),
        ],

        if (!isOrg) ...[
          _sectionTitle(
            'Mes évaluations',
            subtitle: 'Avis publiés sur votre profil après validation.',
          ),
          if (evaluations.isEmpty)
            Container(
              padding: const EdgeInsets.all(18),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: const Color(0xFFEDE7FA)),
              ),
              child: const Center(
                child: Text(
                  'Aucune évaluation publiée pour le moment.',
                  style: TextStyle(color: muted),
                  textAlign: TextAlign.center,
                ),
              ),
            )
          else
            ...evaluations.map(_evaluationCard),
        ],
      ],
    );
  }
}