import { Controller, Get, Query } from '@nestjs/common';
import { CatalogService } from './catalog.service';

@Controller('api/v1/catalog')
export class CatalogController {
    constructor(private readonly catalogService: CatalogService) { }

    @Get('search')
    async search(@Query('q') q: string) {
        return this.catalogService.search(q || '');
    }
}
