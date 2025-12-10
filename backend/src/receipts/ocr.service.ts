import { Injectable } from '@nestjs/common';
import { createWorker } from 'tesseract.js';

@Injectable()
export class OcrService {
    async processImage(imagePath: string): Promise<{ text: string; lines: any[] }> {
        // In Docker/Node environment, languages need to be downloaded or present.
        // Tesseract.js handles this by downloading to local cache.
        const worker = await createWorker('eng');
        const ret = await worker.recognize(imagePath);
        await worker.terminate();

        const rawText = ret.data.text;
        const parsedLines = this.parseTextToLines(ret.data.lines);

        return { text: rawText, lines: parsedLines };
    }

    private parseTextToLines(ocrLines: any[]): any[] {
        const parsed = [];
        let idx = 0;

        // Regex Patterns
        const priceRegex = /(\$|€|£)?\s?(\d+\.\d{2})/;
        const qtyRegex = /^(\d+)\s?(x|pcs|kg|g|lb|oz)?/i; // Start of line usually

        for (const lineObj of ocrLines) {
            const lineText = lineObj.text.trim();
            if (lineText.length < 3) continue;

            const priceMatch = lineText.match(priceRegex);
            const qtyMatch = lineText.match(qtyRegex);

            if (priceMatch) {
                let price = parseFloat(priceMatch[2]);
                let qty = 1;
                let unit = 'pcs';
                let product = lineText;

                // Remove price from product string
                product = product.replace(priceMatch[0], '').trim();

                // Extract Qty if present
                if (qtyMatch) {
                    qty = parseInt(qtyMatch[1]);
                    unit = qtyMatch[2] || 'pcs';
                    product = product.replace(qtyMatch[0], '').trim();
                }

                // Clean up product
                product = product.replace(/[^\w\s]/gi, '').trim();

                parsed.push({
                    index: idx++,
                    product_raw: lineText,
                    product_normalized: product,
                    qty: qty,
                    unit: unit,
                    price: price,
                    date: '',
                    confidence: lineObj.confidence,
                    product_suggestions: []
                });
            }
        }
        return parsed;
    }
}
