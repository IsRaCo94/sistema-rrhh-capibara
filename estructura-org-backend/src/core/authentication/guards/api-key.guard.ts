import {
    Injectable,
    CanActivate,
    ExecutionContext,
    UnauthorizedException,
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { Request } from 'express'

@Injectable()
export class ApiKeyGuard implements CanActivate {
    constructor(private readonly configService: ConfigService) { }

    canActivate(context: ExecutionContext): boolean {
        const request = context.switchToHttp().getRequest() as Request
        const apiKey = this.extractApiKeyFromHeader(request)

        if (!apiKey) {
            throw new UnauthorizedException('API Key no proporcionada')
        }

        const validApiKey = this.configService.get<string>('TOKEN_SECRET_KEY')

        if (apiKey !== validApiKey) {
            throw new UnauthorizedException('API Key inválida')
        }

        return true
    }

    private extractApiKeyFromHeader(request: Request): string | undefined {
        const [type, token] = request.headers.authorization?.split(' ') ?? []
        return type === 'Bearer' ? token : undefined
    }
}
