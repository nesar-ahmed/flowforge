import { Body, Controller, Get, HttpCode, HttpStatus, Post, Res, UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ErrorResponseDto } from '../docs/error-response.dto.js';
import { AuthMeResponseDto, AuthResponseDto } from './dto/auth-response.dto.js';
import { AuthService, type AuthResult } from './auth.service.js';
import type { AuthenticatedUser } from './auth.types.js';
import {
  AUTH_COOKIE_NAME,
  type CookieWriter,
  buildAuthCookieOptions,
  clearCookieOptions,
} from './cookie.util.js';
import { CurrentUser } from './current-user.decorator.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  @Post('register')
  @ApiOperation({
    summary: 'Register a new user account',
    description:
      'Creates a user, returns a JWT access token, and sets it as the httpOnly `flowforge_token` cookie.',
  })
  @ApiCreatedResponse({
    type: AuthResponseDto,
    description: 'Account created. The JWT is returned in the body and set as an httpOnly cookie.',
  })
  @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Validation failed.' })
  @ApiConflictResponse({
    type: ErrorResponseDto,
    description: 'An account with this email already exists.',
  })
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) response: CookieWriter,
  ): Promise<AuthResult> {
    const result = await this.authService.register(dto);
    this.attachAuthCookie(response, result.accessToken);
    return result;
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Sign in with email and password',
    description:
      'Authenticates a user (email is case-insensitive), returns a JWT access token, and sets the httpOnly `flowforge_token` cookie.',
  })
  @ApiOkResponse({
    type: AuthResponseDto,
    description: 'Signed in. The JWT is returned in the body and set as an httpOnly cookie.',
  })
  @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Validation failed.' })
  @ApiUnauthorizedResponse({
    type: ErrorResponseDto,
    description: 'Invalid email or password.',
  })
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) response: CookieWriter,
  ): Promise<AuthResult> {
    const result = await this.authService.login(dto);
    this.attachAuthCookie(response, result.accessToken);
    return result;
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiCookieAuth()
  @ApiOperation({
    summary: 'Sign out',
    description:
      'Requires a valid session and clears the `flowforge_token` cookie. JWTs are stateless, so API clients should also discard their token.',
  })
  @ApiNoContentResponse({ description: 'Auth cookie cleared.' })
  @ApiUnauthorizedResponse({
    type: ErrorResponseDto,
    description: 'Missing, invalid, or expired credentials.',
  })
  logout(@Res({ passthrough: true }) response: CookieWriter): void {
    response.clearCookie(AUTH_COOKIE_NAME, clearCookieOptions(this.isCookieSecure()));
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiCookieAuth()
  @ApiOperation({
    summary: 'Get the signed-in user',
    description: 'Returns the profile of the user identified by the bearer token or auth cookie.',
  })
  @ApiOkResponse({ type: AuthMeResponseDto, description: 'The authenticated user profile.' })
  @ApiUnauthorizedResponse({
    type: ErrorResponseDto,
    description: 'Missing, invalid, or expired credentials.',
  })
  async me(@CurrentUser() user: AuthenticatedUser): Promise<AuthMeResponseDto> {
    const profile = await this.authService.getProfile(user.userId);
    return { user: profile };
  }

  private attachAuthCookie(response: CookieWriter, accessToken: string): void {
    const expiresInSeconds = this.getExpiresInSeconds();
    response.cookie(
      AUTH_COOKIE_NAME,
      accessToken,
      buildAuthCookieOptions(this.isCookieSecure(), expiresInSeconds * 1000),
    );
  }

  private getExpiresInSeconds(): number {
    const configured = Number(this.configService.get<string>('JWT_EXPIRES_IN') ?? 86400);
    return Number.isFinite(configured) && configured > 0 ? configured : 86400;
  }

  private isCookieSecure(): boolean {
    return this.configService.get<string>('COOKIE_SECURE') === 'true';
  }
}
