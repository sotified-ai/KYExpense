import 'dart:io';
import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';

class ApiService {
  final Dio _dio = Dio();

  String get baseUrl {
    if (kIsWeb) return 'http://localhost:3000';
    try {
      if (Platform.isAndroid) return 'http://10.0.2.2:3000';
    } catch (e) {
      // Platform check might fail on web if not guarded well, but kIsWeb handles it.
    }
    return 'http://localhost:3000';
  }

  ApiService() {
    _dio.options.baseUrl = '$baseUrl/api/v1';
    _dio.options.connectTimeout = const Duration(seconds: 10);
    _dio.options.receiveTimeout = const Duration(seconds: 30);
  }

  Future<Map<String, dynamic>> uploadReceipt(String filePath) async {
    String fileName = filePath.split('/').last;
    FormData formData = FormData.fromMap({
      'file': await MultipartFile.fromFile(filePath, filename: fileName),
    });
    
    try {
      final response = await _dio.post('/receipts/upload', data: formData);
      return response.data;
    } catch (e) {
      rethrow;
    }
  }

  Future<Map<String, dynamic>> getReceipt(String receiptId) async {
     final response = await _dio.get('/receipts/$receiptId');
     return response.data;
  }
  
  Future<List<dynamic>> getReceipts() async {
    final response = await _dio.get('/receipts');
    return response.data as List<dynamic>;
  }
}
