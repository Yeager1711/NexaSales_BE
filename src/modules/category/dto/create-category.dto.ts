import { IsNotEmpty, IsOptional, IsString, MaxLength, IsEnum } from 'class-validator';

import { CategoryStockStatus } from '../../../entities/category.entity';

export class CreateCategoryDto {
        @IsString({ message: 'Tên danh mục phải là chuỗi ký tự' })
        @IsNotEmpty({ message: 'Tên danh mục không được để trống' })
        @MaxLength(150, {
                message: 'Tên danh mục không được vượt quá 150 ký tự',
        })
        category_name: string;

        @IsOptional()
        @IsEnum(CategoryStockStatus, {
                message: 'Trạng thái hàng không hợp lệ',
        })
        stock_status?: CategoryStockStatus;
}
