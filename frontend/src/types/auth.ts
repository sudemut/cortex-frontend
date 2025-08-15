export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

// Backend response structure
export interface BackendAuthResponse {
  user: {
    id: string;
    email: string;
    username?: string;
    full_name?: string;
    is_verified: boolean;
    is_admin: boolean;
    created_at?: string;
  };
  tokens: {
    access_token: string;
    refresh_token: string;
    token_type: string;
    expires_in: number;
  };
  api_key?: string;
  session_id?: string;
}

// Frontend response structure (transformed from backend)
export interface AuthResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
  api_key?: string;
  session_id?: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
} 