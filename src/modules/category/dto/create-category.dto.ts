import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateCategoryDto {
        @IsString({ message: 'Tên danh mục phải là chuỗi ký tự' })
        @IsNotEmpty({ message: 'Tên danh mục không được để trống' })
        @MaxLength(150, {
                message: 'Tên danh mục không được vượt quá 150 ký tự',
        })
        category_name: string;

        @IsOptional()
        @IsString({ message: 'Mô tả danh mục phải là chuỗi ký tự' })
        description?: string;
}
