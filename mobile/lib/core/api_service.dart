import 'package:dio/dio.dart';
import 'package:cookie_jar/cookie_jar.dart';
import 'package:dio_cookie_manager/dio_cookie_manager.dart';

const apiUrl = String.fromEnvironment('API_URL', defaultValue: 'http://10.0.2.2:8080/api');

class ApiService {
  late final Dio dio;
  ApiService() {
    dio = Dio(BaseOptions(
      baseUrl: apiUrl,
      connectTimeout: const Duration(seconds: 15),
      receiveTimeout: const Duration(seconds: 30),
      sendTimeout: const Duration(seconds: 30),
      headers: {'Accept': 'application/json'},
    ));
    dio.interceptors.add(CookieManager(CookieJar()));
  }

  Future<dynamic> get(String path, {Map<String, dynamic>? query}) async {
    try { return (await dio.get(path, queryParameters: query)).data; }
    on DioException catch (e) { throw Exception(_message(e)); }
  }
  Future<dynamic> post(String path, [dynamic data]) async {
    try { return (await dio.post(path, data: data)).data; }
    on DioException catch (e) { throw Exception(_message(e)); }
  }
  Future<dynamic> put(String path, [dynamic data]) async {
    try { return (await dio.put(path, data: data)).data; }
    on DioException catch (e) { throw Exception(_message(e)); }
  }
  Future<dynamic> patch(String path, [dynamic data]) async {
    try { return (await dio.patch(path, data: data)).data; }
    on DioException catch (e) { throw Exception(_message(e)); }
  }
  Future<dynamic> delete(String path) async {
    try { return (await dio.delete(path)).data; }
    on DioException catch (e) { throw Exception(_message(e)); }
  }
  Future<dynamic> multipart(String path, FormData data, {String method = 'POST'}) async {
    try { return (await dio.request(path, data: data, options: Options(method: method, contentType: 'multipart/form-data'))).data; }
    on DioException catch (e) { throw Exception(_message(e)); }
  }
  String _message(DioException e) {
    final data = e.response?.data;
    if (data is Map) return (data['message'] ?? data['detail'] ?? data['error'] ?? 'Erreur HTTP ${e.response?.statusCode}').toString();
    if (data is String && data.trim().isNotEmpty) return data;
    if (e.response != null) return 'Erreur HTTP ${e.response?.statusCode}';
    return 'Serveur injoignable. Vérifiez que le backend est démarré et API_URL.';
  }
}

final api = ApiService();
