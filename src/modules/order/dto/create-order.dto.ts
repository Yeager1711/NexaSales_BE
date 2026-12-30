import {
        IsNotEmpty,
        IsNumber,
        IsOptional,
        IsString,
        IsUUID,
        Matches,
        MaxLength,
        Min,
        Validate,
        ValidatorConstraint,
        ValidatorConstraintInterface,
} from 'class-validator';
import { Type } from 'class-transformer';

@ValidatorConstraint({ name: 'isValidOrderDate', async: false })
class IsValidOrderDateConstraint implements ValidatorConstraintInterface {
        validate(value: string) {
                if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
                        return false;
                }

                const [year, month, day] = value.split('-').map(Number);
                const date = new Date(Date.UTC(year, month - 1, day));

                return (
                        date.getUTCFullYear() === year &&
                        date.getUTCMonth() === month - 1 &&
                        date.getUTCDate() === day
                );
        }

        defaultMessage() {
                return 'Ngày đặt hàng không hợp lệ';
        }
}

export class CreateOrderDto {
        @IsUUID()
        @IsNotEmpty()
        category_id: string;

        @IsString()
        @IsNotEmpty()
        @MaxLength(150)
        customer_name: string;

        @IsOptional()
        @IsString()
        @MaxLength(20)
        customer_phone?: string;

        @IsOptional()
        @IsString()
        customer_address?: string;

        @Type(() => Number)
        @IsNumber()
        @Min(1)
        quantity: number;

        @Type(() => Number)
        @IsNumber()
        @Min(0)
        cost_price: number;

        @Type(() => Number)
        @IsNumber()
        @Min(0)
        selling_price: number;

        @IsString()
        @IsNotEmpty()
        @Matches(/^\d{4}-\d{2}-\d{2}$/, {
                message: 'Ngày đặt hàng phải có định dạng YYYY-MM-DD',
        })
        @Validate(IsValidOrderDateConstraint)
        order_date: string;

        @IsOptional()
        @IsString()
        note?: string;
}
