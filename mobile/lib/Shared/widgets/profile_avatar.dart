
import 'dart:typed_data';

import 'package:flutter/material.dart';

import '../../core/profile_image_service.dart';
import '../../core/theme.dart';

class ProfileAvatar extends StatefulWidget {
  final String type;
  final String? id;
  final double radius;
  final Object? refreshToken;

  const ProfileAvatar({
    super.key,
    required this.type,
    required this.id,
    this.radius = 38,
    this.refreshToken,
  });

  @override
  State<ProfileAvatar> createState() => _ProfileAvatarState();
}

class _ProfileAvatarState extends State<ProfileAvatar> {
  late Future<Uint8List?> imageFuture;

  @override
  void initState() {
    super.initState();
    _loadImage();
  }

  @override
  void didUpdateWidget(covariant ProfileAvatar oldWidget) {
    super.didUpdateWidget(oldWidget);

    if (oldWidget.id != widget.id ||
        oldWidget.type != widget.type ||
        oldWidget.refreshToken != widget.refreshToken) {
      _loadImage();
    }
  }

  void _loadImage() {
    if (widget.id == null || widget.id!.isEmpty) {
      imageFuture = Future.value(null);
      return;
    }

    imageFuture = profileImageService.loadImage(
      type: widget.type,
      id: widget.id!,
    );
  }

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<Uint8List?>(
      future: imageFuture,
      builder: (context, snapshot) {
        final image = snapshot.data;

        return CircleAvatar(
          radius: widget.radius,
          backgroundColor: violetSoft,
          child: ClipOval(
            child: SizedBox(
              width: widget.radius * 2,
              height: widget.radius * 2,
              child: image != null
                  ? Image.memory(
                image,
                fit: BoxFit.cover,
                errorBuilder: (_, __, ___) => _placeholder(),
              )
                  : _placeholder(),
            ),
          ),
        );
      },
    );
  }

  Widget _placeholder() {
    return Center(
      child: Icon(
        widget.type == 'organizations'
            ? Icons.apartment
            : Icons.person,
        size: widget.radius,
        color: violet,
      ),
    );
  }
}

