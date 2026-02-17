export interface AuthResponse {
  userId: string;
  email: string;
  name: string;
  lastName: string;
  token: string;
}

export interface UserPermissionsResponse {
  userId: string;
  permissions: string[];
}

export interface JwtPayloadCustom {
  userId?: string;
  sub?: string;
  role?: string;
  perm?: string | string[];
  isOwner?: string | boolean;
  [claim: string]: unknown;
}

export interface StoredAuthUser {
  userId: string;
  email: string;
  name: string;
  lastName: string;
}
