import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
        @IsString()
        @IsNotEmpty({ message: 'Họ và tên không được để trống' })
        @MaxLength(150, { message: 'Họ và tên không được vượt quá 150 ký tự' })
        full_name: string;

        @IsEmail({}, { message: 'Email không hợp lệ' })
        @IsNotEmpty({ message: 'Email không được để trống' })
        @MaxLength(150, { message: 'Email không được vượt quá 150 ký tự' })
        email: string;

        @IsString()
        @IsNotEmpty({ message: 'Mật khẩu không được để trống' })
        @MinLength(8, { message: 'Mật khẩu phải có ít nhất 8 ký tự' })
        @MaxLength(72, { message: 'Mật khẩu không được vượt quá 72 ký tự' })
        password: string;

        @IsString()
        @IsNotEmpty({ message: 'Vui lòng xác nhận mật khẩu' })
        confirmPassword: string;
}
