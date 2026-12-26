import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
        constructor() {
                const secret = process.env.JWT_SECRET;

                if (!secret) {
                        throw new Error('JWT_SECRET chưa được cấu hình');
                }

                super({
                        jwtFromRequest: ExtractJwt.fromExtractors([
                                ExtractJwt.fromAuthHeaderAsBearerToken(),
                                (request) => request?.cookies?.token ?? null,
                        ]),
                        ignoreExpiration: false,
                        secretOrKey: secret,
                });
        }

        async validate(payload: { userId: string; email: string; roleCode: string }) {
                return {
                        userId: payload.userId,
                        email: payload.email,
                        roleCode: payload.roleCode,
                };
        }
}
