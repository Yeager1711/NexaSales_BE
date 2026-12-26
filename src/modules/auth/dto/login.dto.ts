import { IsEmail, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class LoginDto {
        @IsEmail({}, { message: 'Địa chỉ email không hợp lệ' })
        @IsNotEmpty({ message: 'Vui lòng nhập email' })
        @MaxLength(150)
        email: string;

        @IsString()
        @IsNotEmpty({ message: 'Vui lòng nhập mật khẩu' })
        @MaxLength(72)
        password: string;
}
