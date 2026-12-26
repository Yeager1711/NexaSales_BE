import {
        IsNotEmpty,
        IsNumber,
        IsOptional,
        IsString,
        IsUUID,
        Matches,
        MaxLength,
        Min,
} from 'class-validator';
import { Type } from 'class-transformer';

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
        @Matches(/^\d{4}-\d{2}-\d{2}$/)
        order_date: string;

        @IsOptional()
        @IsString()
        note?: string;
}
