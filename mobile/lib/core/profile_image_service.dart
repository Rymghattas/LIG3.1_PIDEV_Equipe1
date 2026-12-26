
import 'dart:typed_data';

import 'package:dio/dio.dart';
import 'package:image_picker/image_picker.dart';

import 'api_service.dart';

class ProfileImageService {
  String _path(String type, String id) {
    if (type != 'developers' && type != 'organizations') {
      throw ArgumentError('Type de profil invalide.');
    }
    return '/images/$type/$id';
  }

  /// Charge la photo du profil.
  /// Retourne null si aucune photo n'existe.
  Future<Uint8List?> loadImage({
    required String type,
    required String id,
  }) async {
    try {
      final response = await api.dio.get<List<int>>(
        _path(type, id),
        options: Options(
          responseType: ResponseType.bytes,
          validateStatus: (status) =>
          status != null && (status == 200 || status == 404),
        ),
      );

      if (response.statusCode == 404 || response.data == null) {
        return null;
      }

      return Uint8List.fromList(response.data!);
    } on DioException catch (e) {
      throw Exception(
        'Impossible de charger la photo : ${e.message}',
      );
    }
  }

  /// Ajoute ou remplace la photo du profil.
  Future<void> uploadImage({
    required String type,
    required String id,
    required XFile image,
  }) async {
    try {
      final formData = FormData.fromMap({
        'image': await MultipartFile.fromFile(
          image.path,
          filename: image.name,
        ),
      });

      await api.multipart(
        _path(type, id),
        formData,
      );
    } on DioException catch (e) {
      throw Exception(
        'Impossible d’envoyer la photo : ${e.message}',
      );
    }
  }

  /// Supprime la photo du profil.
  Future<void> deleteImage({
    required String type,
    required String id,
  }) async {
    try {
      await api.delete(_path(type, id));
    } catch (e) {
      throw Exception('Impossible de supprimer la photo : $e');
    }
  }
}

final profileImageService = ProfileImageService();
