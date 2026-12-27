import 'package:flutter/material.dart';
import 'app/app_shell.dart';
import 'core/theme.dart';
import 'features/offers/offers_page.dart';
import 'features/admin/admin_page.dart';
import 'features/developers/directory_page.dart';
import 'features/organizations/organizations_page.dart';
import 'features/publishing/publish_page.dart';
import 'features/messages/messages_page.dart';
import 'features/chatbot/chat_page.dart';

void main() => runApp(const DevOnDeckApp());

class DevOnDeckApp extends StatelessWidget {
  const DevOnDeckApp({super.key});
  @override
  Widget build(BuildContext context) => MaterialApp(
    debugShowCheckedModeBanner: false,
    title: 'DevOnDeck',
    theme: buildAppTheme(),
    home: const AppShell(),
    routes: {
      '/offers': (_) => const OffersPage(),
      '/developers': (_) => const DirectoryPage(type: 'DEVELOPPEUR'),
      '/organizations': (_) => const OrganizationsPage(),
      '/admin': (_) => const AdminPage(),
      '/publish-offer': (_) => const PublishPage(),
      '/messages': (_) => const MessagesPage(),
      '/assistant': (_) => const ChatPage(),
    },
  );
}
