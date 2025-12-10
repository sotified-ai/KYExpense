import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ReceiptDocument = HydratedDocument<Receipt>;

@Schema()
export class ProductSuggestion {
    @Prop() name: string;
    @Prop() score: number;
}
const ProductSuggestionSchema = SchemaFactory.createForClass(ProductSuggestion);

@Schema()
export class ParseLine {
    @Prop() index: number;
    @Prop() product_raw: string;

    @Prop({ type: [ProductSuggestionSchema], default: [] })
    product_suggestions: ProductSuggestion[];

    @Prop() product_normalized: string;
    @Prop() qty: number;
    @Prop() unit: string;
    @Prop() price: number;
    @Prop() date: string;
    @Prop() confidence: number;
}
const ParseLineSchema = SchemaFactory.createForClass(ParseLine);

@Schema({ timestamps: true })
export class Receipt {
    @Prop()
    original_filename: string;

    @Prop()
    image_path: string;

    @Prop()
    raw_ocr_text: string;

    @Prop({ default: 'processing' })
    status: string;

    @Prop({ type: [ParseLineSchema], default: [] })
    parsed_lines: ParseLine[];
}

export const ReceiptSchema = SchemaFactory.createForClass(Receipt);
