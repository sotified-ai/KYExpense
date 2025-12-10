import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../services/api_service.dart';

class ReviewScreen extends StatefulWidget {
  final String receiptId;
  const ReviewScreen({required this.receiptId, super.key});

  @override
  State<ReviewScreen> createState() => _ReviewScreenState();
}

class _ReviewScreenState extends State<ReviewScreen> {
  Map<String, dynamic>? _receipt;
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final api = Provider.of<ApiService>(context, listen: false);
      final data = await api.getReceipt(widget.receiptId);
      setState(() {
        _receipt = data;
        _loading = false;
      });
    } catch (e) {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) return const Scaffold(body: Center(child: CircularProgressIndicator()));
    if (_receipt == null) return const Scaffold(body: Center(child: Text('Error loading receipt')));

    final lines = _receipt!['parsed_lines'] as List;

    return Scaffold(
      appBar: AppBar(title: const Text('Review & Edit')),
      body: Column(
        children: [
          Expanded(
            child: ListView.builder(
              itemCount: lines.length,
              itemBuilder: (ctx, i) {
                final line = lines[i];
                return Card(
                  margin: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                  child: ListTile(
                    title: TextFormField(
                      initialValue: line['product_normalized'] ?? line['product_raw'],
                      decoration: const InputDecoration(labelText: 'Product'),
                      onChanged: (val) {
                          // In a real app, update state locally then save via API
                      },
                    ),
                    subtitle: Row(
                      children: [
                        Expanded(child: TextFormField(initialValue: line['qty'].toString(), decoration: const InputDecoration(labelText: 'Qty'))),
                        const SizedBox(width: 10),
                        Expanded(child: TextFormField(initialValue: line['price'].toString(), decoration: const InputDecoration(labelText: 'Price'))),
                      ],
                    ),
                    trailing: IconButton(icon: const Icon(Icons.delete, color: Colors.red), onPressed: (){}),
                  ),
                );
              },
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(16.0),
            child: ElevatedButton.icon(
              icon: const Icon(Icons.save),
              label: const Text('Save Changes'),
              onPressed: () {
                // Call save API
                Navigator.pop(context);
              },
            ),
          )
        ],
      ),
    );
  }
}
