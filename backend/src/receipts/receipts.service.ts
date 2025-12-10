import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Receipt, ReceiptDocument } from './schemas/receipt.schema';
import { OcrService } from './ocr.service';

@Injectable()
export class ReceiptsService {
    constructor(
        @InjectModel(Receipt.name) private receiptModel: Model<ReceiptDocument>,
        private ocrService: OcrService
    ) { }

    async processReceipt(file: Express.Multer.File) {
        const receipt = new this.receiptModel({
            original_filename: file.originalname,
            image_path: file.path,
            status: 'processing'
        });
        const saved = await receipt.save();

        this.runOcrPipeline(saved._id.toString(), file.path).catch(err => {
            console.error("Async OCR Error:", err);
        });

        return { receipt_id: saved._id, status: 'processing' };
    }

    private async runOcrPipeline(id: string, imagePath: string) {
        try {
            const { text, lines } = await this.ocrService.processImage(imagePath);

            await this.receiptModel.findByIdAndUpdate(id, {
                raw_ocr_text: text,
                parsed_lines: lines,
                status: 'completed'
            });
        } catch (e) {
            console.error('OCR pipeline failed for', id, e);
            await this.receiptModel.findByIdAndUpdate(id, { status: 'failed' });
        }
    }

    async getReceipt(id: string) {
        const receipt = await this.receiptModel.findById(id).lean();
        if (!receipt) throw new NotFoundException('Receipt not found');

        // transform parsed_lines to include line_id if needed
        const parsedLines = receipt.parsed_lines.map((l: any) => ({
            ...l,
            line_id: l._id || l.index
        }));

        return {
            receipt_id: receipt._id,
            uploaded_at: receipt['createdAt'],
            raw_ocr_text: receipt.raw_ocr_text,
            parsed_lines: parsedLines,
            status: receipt.status
        };
    }

    async correctLine(receiptId: string, lineId: string, updates: any) {
        const receipt = await this.receiptModel.findById(receiptId);
        if (!receipt) throw new NotFoundException('Receipt not found');

        const line = receipt.parsed_lines.find((l: any) =>
            (l._id && l._id.toString() === lineId) || l.index.toString() === lineId
        );

        if (line) {
            Object.assign(line, updates);
            // Mark correct
            receipt.markModified('parsed_lines');
            await receipt.save();
            return line;
        }
        throw new NotFoundException('Line not found');
    }

    async saveReceipt(id: string) {
        return this.receiptModel.findByIdAndUpdate(id, { status: 'saved' }, { new: true });
    }

    async exportReceipt(id: string) {
        const receipt = await this.receiptModel.findById(id);
        if (!receipt) throw new NotFoundException();
        return JSON.stringify(receipt.parsed_lines, null, 2);
    }
}
