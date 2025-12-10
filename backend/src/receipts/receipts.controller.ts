import { Controller, Post, UseInterceptors, UploadedFile, Get, Param, Body, Res } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ReceiptsService } from './receipts.service';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { Response } from 'express';

@Controller('api/v1/receipts')
export class ReceiptsController {
    constructor(private readonly receiptsService: ReceiptsService) { }

    @Post('upload')
    @UseInterceptors(FileInterceptor('file', {
        storage: diskStorage({
            destination: './storage/receipts',
            filename: (req, file, cb) => {
                const uniqueSuffix = uuidv4();
                cb(null, `${uniqueSuffix}${extname(file.originalname)}`);
            },
        }),
    }))
    async uploadReceipt(@UploadedFile() file: Express.Multer.File) {
        if (!file) throw new Error('File upload failed');
        return this.receiptsService.processReceipt(file);
    }

    @Get(':id')
    async getReceipt(@Param('id') id: string) {
        return this.receiptsService.getReceipt(id);
    }

    @Post(':id/lines/:lineId/correct')
    async correctLine(
        @Param('id') id: string,
        @Param('lineId') lineId: string,
        @Body() body: any
    ) {
        return this.receiptsService.correctLine(id, lineId, body);
    }

    @Post(':id/save')
    async saveReceipt(@Param('id') id: string) {
        return this.receiptsService.saveReceipt(id);
    }

    @Get(':id/export')
    async exportReceipt(@Param('id') id: string, @Res() res: Response) {
        const json = await this.receiptsService.exportReceipt(id);
        res.set({
            'Content-Type': 'application/json',
            'Content-Disposition': `attachment; filename="receipt_${id}.json"`,
        });
        res.send(json);
    }
}
