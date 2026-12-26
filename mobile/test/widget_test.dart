
import 'package:flutter_test/flutter_test.dart';
import 'package:devondeck_mobile/main.dart';

void main() {
  testWidgets('DevOnDeck application starts', (WidgetTester tester) async {
    await tester.pumpWidget(const DevOnDeckApp());

    expect(find.text('DevOnDeck'), findsWidgets);
  });
}
