import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product, ProductDocument } from './schemas/product.schema';

@Injectable()
export class CatalogService {
    constructor(@InjectModel(Product.name) private productModel: Model<ProductDocument>) { }

    async search(query: string) {
        return this.productModel.find({
            name: { $regex: query, $options: 'i' }
        }).limit(10);
    }
}
