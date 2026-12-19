// Supported pastel avatar preset identifiers (mapped to Lucide icons)
export type AvatarPresetId =
  | 'teddy'
  | 'blossom'
  | 'star'
  | 'bunny'
  | 'kitty'
  | 'butterfly'
  | 'strawberry'
  | 'bow';

// Authenticated user profile returned by backend
export interface UserData {
  id?: string;
  name: string;
  email: string;
  avatar: AvatarPresetId | string;
  customPhoto: string | null;
  diaryTitle: string;
  isAccountVerified: boolean;
}

// Standard response shape for auth and user profile endpoints
export interface AuthResponse {
  success: boolean;
  message?: string;
  token?: string;
  userData?: UserData;
}