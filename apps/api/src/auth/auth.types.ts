export interface AuthenticatedUser {
  userId: string;
  email: string;
  name: string;
}

export interface JwtPayload {
  sub: string;
  email: string;
  iat?: number;
  exp?: number;
}
