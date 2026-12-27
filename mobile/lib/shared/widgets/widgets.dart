import 'package:flutter/material.dart';
import '../../core/theme.dart';
class PageIntro extends StatelessWidget {
  final String title, subtitle;
  const PageIntro(this.title, this.subtitle, {super.key});

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.fromLTRB(18, 22, 18, 14),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(title, style: const TextStyle(fontSize: 24, fontWeight: FontWeight.w900, color: ink, letterSpacing: -.35)),
        const SizedBox(height: 6),
        Text(subtitle, style: const TextStyle(color: muted, height: 1.45, fontSize: 13)),
        const SizedBox(height: 12),
        Container(width: 46, height: 3, decoration: BoxDecoration(color: violet, borderRadius: BorderRadius.circular(8))),
      ],
    ),
  );
}

class PrimaryButton extends StatelessWidget {
  final String label;
  final VoidCallback? onTap;
  final bool busy;
  const PrimaryButton(this.label, {super.key, this.onTap, this.busy = false});

  @override
  Widget build(BuildContext context) => SizedBox(
    width: double.infinity,
    height: 50,
    child: ElevatedButton(
      onPressed: busy ? null : onTap,
      child: busy
          ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white))
          : Text(label, style: const TextStyle(fontWeight: FontWeight.w800)),
    ),
  );
}

class SurfaceCard extends StatelessWidget {
  final Widget child;
  final EdgeInsets padding;
  const SurfaceCard({super.key, required this.child, this.padding = const EdgeInsets.all(17)});

  @override
  Widget build(BuildContext context) => Container(
    width: double.infinity,
    padding: padding,
    decoration: BoxDecoration(
      color: Colors.white,
      borderRadius: BorderRadius.circular(18),
      border: Border.all(color: line),
      boxShadow: [BoxShadow(color: const Color(0xFF342576).withOpacity(.055), blurRadius: 22, offset: const Offset(0, 7))],
    ),
    child: child,
  );
}
