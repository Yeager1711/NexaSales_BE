import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateOrderStatusDto {
        @IsIn(['shipping', 'received', 'distributed', 'completed'], {
                message: 'Trạng thái đơn hàng không hợp lệ',
        })
        order_status: 'shipping' | 'received' | 'distributed' | 'completed';

        @IsOptional()
        @IsString()
        @MaxLength(500)
        note?: string;
}
