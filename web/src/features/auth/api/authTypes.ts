export interface User {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  avatar_url: string | null;
  workspaces: Workspace[];
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  timezone: string;
  locale: string;
  currency: string;
  subscription_plan: string;
  role: 'owner' | 'admin' | 'designer' | 'operator';
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  workspace_name: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}
