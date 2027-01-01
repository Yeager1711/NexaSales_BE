import {
        Injectable,
        BadRequestException,
        ConflictException,
        InternalServerErrorException,
        NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomUUID } from 'crypto';

import { Category, CategoryStockStatus } from '../../entities/category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoryService {
        constructor(
                @InjectRepository(Category)
                private readonly categoryRepository: Repository<Category>
        ) {}

        async getCategory(isActive?: string) {
                try {
                        const queryBuilder = this.categoryRepository
                                .createQueryBuilder('category')
                                .select([
                                        'category.categoryId',
                                        'category.categoryName',
                                        'category.stockStatus',
                                        'category.isActive',
                                        'category.createdAt',
                                        'category.updatedAt',
                                ]);

                        if (isActive !== undefined) {
                                if (!['true', 'false'].includes(isActive)) {
                                        throw new BadRequestException(
                                                'Trạng thái danh mục không hợp lệ'
                                        );
                                }

                                queryBuilder.andWhere('category.isActive = :isActive', {
                                        isActive: isActive === 'true',
                                });
                        }

                        const categories = await queryBuilder
                                .orderBy('category.createdAt', 'DESC')
                                .getMany();

                        return {
                                success: true,
                                message: 'Lấy danh sách danh mục thành công',
                                total: categories.length,
                                data: categories.map((category) => ({
                                        category_id: category.categoryId,
                                        category_name: category.categoryName,
                                        stock_status: category.stockStatus,
                                        is_active: category.isActive,
                                        created_at: category.createdAt,
                                        updated_at: category.updatedAt,
                                })),
                        };
                } catch (error) {
                        if (error instanceof BadRequestException) {
                                throw error;
                        }

                        throw new InternalServerErrorException('Không thể lấy danh sách danh mục');
                }
        }

        async createCategory(dto: CreateCategoryDto) {
                const categoryName = dto.category_name?.trim();

                if (!categoryName) {
                        throw new BadRequestException('Tên danh mục không được để trống');
                }

                if (categoryName.length > 150) {
                        throw new BadRequestException('Tên danh mục không được vượt quá 150 ký tự');
                }

                const existingCategory = await this.categoryRepository
                        .createQueryBuilder('category')
                        .where('LOWER(category.categoryName) = LOWER(:categoryName)', {
                                categoryName,
                        })
                        .getOne();

                if (existingCategory) {
                        throw new ConflictException('Tên danh mục đã tồn tại');
                }

                const category = this.categoryRepository.create({
                        categoryId: randomUUID(),
                        categoryName,
                        stockStatus: dto.stock_status ?? CategoryStockStatus.IN_STOCK,
                        isActive: true,
                });

                try {
                        const savedCategory = await this.categoryRepository.save(category);

                        return {
                                success: true,
                                message: 'Tạo danh mục thành công',
                                category: {
                                        category_id: savedCategory.categoryId,
                                        category_name: savedCategory.categoryName,
                                        stock_status: savedCategory.stockStatus,
                                        is_active: savedCategory.isActive,
                                        created_at: savedCategory.createdAt,
                                        updated_at: savedCategory.updatedAt,
                                },
                        };
                } catch (error) {
                        if (
                                typeof error === 'object' &&
                                error !== null &&
                                'code' in error &&
                                error.code === 'ER_DUP_ENTRY'
                        ) {
                                throw new ConflictException('Tên danh mục đã tồn tại');
                        }

                        throw new InternalServerErrorException('Không thể tạo danh mục');
                }
        }

        async updateCategory(categoryId: string, dto: UpdateCategoryDto) {
                if (!Object.values(CategoryStockStatus).includes(dto.stock_status)) {
                        throw new BadRequestException('Trạng thái hàng không hợp lệ');
                }

                const category = await this.categoryRepository.findOne({
                        where: { categoryId },
                });

                if (!category) {
                        throw new NotFoundException('Không tìm thấy danh mục');
                }

                try {
                        category.stockStatus = dto.stock_status;

                        const updatedCategory = await this.categoryRepository.save(category);

                        return {
                                success: true,
                                message: 'Cập nhật trạng thái danh mục thành công',
                                category: {
                                        category_id: updatedCategory.categoryId,
                                        category_name: updatedCategory.categoryName,
                                        stock_status: updatedCategory.stockStatus,
                                        is_active: updatedCategory.isActive,
                                        created_at: updatedCategory.createdAt,
                                        updated_at: updatedCategory.updatedAt,
                                },
                        };
                } catch (error) {
                        if (
                                error instanceof BadRequestException ||
                                error instanceof NotFoundException
                        ) {
                                throw error;
                        }

                        throw new InternalServerErrorException(
                                'Không thể cập nhật trạng thái danh mục'
                        );
                }
        }
}
