import { IsEnum } from 'class-validator';
import { CategoryStockStatus } from '../../../entities/category.entity';

export class UpdateCategoryDto {
        @IsEnum(CategoryStockStatus, {
                message: 'Trạng thái hàng không hợp lệ',
        })
        stock_status: CategoryStockStatus;
}
