import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { isUUID } from 'class-validator';
import { UsersService } from '../users/users.service.js';
import type { AuthenticatedUser, JwtPayload } from './auth.types.js';
import { AUTH_COOKIE_NAME, getBearerToken, parseCookie } from './cookie.util.js';

interface RequestWithAuth {
  headers: {
    authorization?: string;
    cookie?: string;
  };
  user?: AuthenticatedUser;
}

/**
 * Protects routes using either an `Authorization: Bearer <token>` header
 * (API clients, tests) or the httpOnly auth cookie (browser sessions).
 * The user is re-loaded from the database so deleted accounts lose access.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestWithAuth>();
    const authorization = request.headers.authorization;
    const bearerToken = getBearerToken(authorization);

    if (authorization !== undefined && !bearerToken) {
      throw new UnauthorizedException('Invalid authorization header');
    }

    const token = bearerToken ?? parseCookie(request.headers.cookie, AUTH_COOKIE_NAME);
    if (!token) {
      throw new UnauthorizedException('Authentication required');
    }

    let payload: JwtPayload;
    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(token);
    } catch {
      throw new UnauthorizedException('Invalid or expired access token');
    }

    if (typeof payload.sub !== 'string' || !isUUID(payload.sub)) {
      throw new UnauthorizedException('Invalid or expired access token');
    }

    const user = await this.usersService.findById(payload.sub);
    if (!user) {
      throw new UnauthorizedException('Account is no longer available');
    }

    request.user = {
      userId: user.id,
      email: user.email,
      name: user.name,
    };

    return true;
  }
}
