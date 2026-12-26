import 'package:flutter/material.dart';

// Palette mobile alignée sur la charte graphique React de DevOnDeck.
const violet = Color(0xFF5D2BD2);
const violetDark = Color(0xFF4320A5);
const violetSoft = Color(0xFFF2EFFF);
const violetSurface = Color(0xFFF0EDFF);
const violetOutline = Color(0xFFDED7F8);
const ink = Color(0xFF27213A);
const muted = Color(0xFF6E687D);
const line = Color(0xFFEAE6F0);
const green = Color(0xFF15803D);
const danger = Color(0xFFBD3544);

ThemeData buildAppTheme() {
  final scheme = ColorScheme.fromSeed(
    seedColor: violet,
    primary: violet,
    secondary: violetDark,
    surface: Colors.white,
    error: danger,
  );

  return ThemeData(
    useMaterial3: true,
    colorScheme: scheme,
    scaffoldBackgroundColor: const Color(0xFFFBFAFF),
    fontFamily: 'Roboto',
    appBarTheme: const AppBarTheme(
      backgroundColor: Colors.white,
      foregroundColor: ink,
      elevation: 0,
      centerTitle: false,
      surfaceTintColor: Colors.white,
      titleTextStyle: TextStyle(
        color: ink,
        fontSize: 19,
        fontWeight: FontWeight.w800,
      ),
      iconTheme: IconThemeData(color: violet),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: Colors.white,
      contentPadding: const EdgeInsets.symmetric(horizontal: 15, vertical: 14),
      hintStyle: const TextStyle(color: muted, fontSize: 13),
      labelStyle: const TextStyle(color: muted),
      prefixIconColor: muted,
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: const BorderSide(color: line),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: const BorderSide(color: line),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: const BorderSide(color: violet, width: 1.5),
      ),
    ),
    elevatedButtonTheme: ElevatedButtonThemeData(
      style: ElevatedButton.styleFrom(
        backgroundColor: violet,
        foregroundColor: Colors.white,
        elevation: 0,
        padding: const EdgeInsets.symmetric(horizontal: 22, vertical: 14),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(28)),
        textStyle: const TextStyle(fontWeight: FontWeight.w800),
      ),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: OutlinedButton.styleFrom(
        foregroundColor: violet,
        side: const BorderSide(color: violetOutline),
        padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 13),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(28)),
        textStyle: const TextStyle(fontWeight: FontWeight.w700),
      ),
    ),
    chipTheme: ChipThemeData(
      backgroundColor: violetSurface,
      selectedColor: violetSoft,
      secondarySelectedColor: violetSoft,
      labelStyle: const TextStyle(color: violetDark, fontWeight: FontWeight.w700),
      side: BorderSide.none,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(22)),
    ),
    navigationBarTheme: NavigationBarThemeData(
      height: 68,
      backgroundColor: Colors.white,
      surfaceTintColor: Colors.white,
      indicatorColor: violetSoft,
      elevation: 8,
      labelTextStyle: MaterialStateProperty.resolveWith((states) => TextStyle(
        fontSize: 11,
        fontWeight: states.contains(MaterialState.selected) ? FontWeight.w800 : FontWeight.w600,
        color: states.contains(MaterialState.selected) ? violet : muted,
      )),
      iconTheme: MaterialStateProperty.resolveWith((states) => IconThemeData(
        color: states.contains(MaterialState.selected) ? violet : muted,
      )),
    ),
    dividerTheme: const DividerThemeData(color: line, thickness: 1),
    progressIndicatorTheme: const ProgressIndicatorThemeData(color: violet),
  );
}
