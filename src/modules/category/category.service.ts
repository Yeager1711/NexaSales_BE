import {
        Injectable,
        BadRequestException,
        ConflictException,
        InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomUUID } from 'crypto';

import { Category } from '../../entities/category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';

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
                                        'category.description',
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
                                        description: category.description,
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
                const description = dto.description?.trim();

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
                        description: description || null,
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
                                        description: savedCategory.description,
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
}
