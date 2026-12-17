export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: 'Bearer';
  user: User;
}

export interface UserResponse {
  user: User;
}

export interface ApiErrorBody {
  statusCode: number;
  message: string | string[];
  error?: string;
}
