import {
        Body,
        Controller,
        HttpCode,
        HttpStatus,
        Post,
        UsePipes,
        ValidationPipe,
} from '@nestjs/common';
import { AuthUserService } from './login_user.service';
import { LoginDto } from '../dto/login.dto';

@Controller('auth')
export class AuthUserController {
        constructor(private readonly authUserService: AuthUserService) {}

        @Post('login')
        @HttpCode(HttpStatus.OK)
        @UsePipes(
                new ValidationPipe({
                        whitelist: true,
                        forbidNonWhitelisted: true,
                        transform: true,
                })
        )
        async login(@Body() loginDto: LoginDto) {
                return this.authUserService.validateUser(loginDto);
        }
}
