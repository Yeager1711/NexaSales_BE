import { Body, Controller, Get, Post, Patch, Param, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

import { CategoryService } from './category.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Controller('categories')
@UseGuards(AuthGuard('jwt'))
export class CategoryController {
        constructor(private readonly categoryService: CategoryService) {}

        @Get('get-category')
        async getCategory(@Query('is_active') isActive?: string) {
                return this.categoryService.getCategory(isActive);
        }

        @Post()
        async createCategory(@Body() dto: CreateCategoryDto) {
                return this.categoryService.createCategory(dto);
        }

        @Patch(':categoryId')
        async updateCategory(
                @Param('categoryId') categoryId: string,
                @Body() dto: UpdateCategoryDto
        ) {
                return this.categoryService.updateCategory(categoryId, dto);
        }
}
