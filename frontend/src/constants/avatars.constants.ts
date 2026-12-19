import type React from 'react';
import {
  Cloud,
  Flower2,
  Heart,
  Moon,
  Smile,
  Sparkles,
  Star,
  Sun,
} from 'lucide-react';

// Local Lucide avatar preset definitions matching the backend allowed IDs
export interface AvatarPresetOption {
  id: string;
  label: string;
  bg: string;
  ring: string;
  iconColor: string;
  Icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
}

export const AVATAR_PRESET_OPTIONS: AvatarPresetOption[] = [
  { id: 'teddy', label: 'Rose', bg: '#FCE7F3', ring: '#F472B6', iconColor: '#DB2777', Icon: Heart },
  { id: 'blossom', label: 'Blossom', bg: '#FFE4E6', ring: '#FB7185', iconColor: '#E11D48', Icon: Flower2 },
  { id: 'star', label: 'Stardust', bg: '#FEF3C7', ring: '#F59E0B', iconColor: '#D97706', Icon: Sparkles },
  { id: 'bunny', label: 'Buttercup', bg: '#EDE9FE', ring: '#A78BFA', iconColor: '#7C3AED', Icon: Star },
  { id: 'kitty', label: 'Peach', bg: '#FFEDD5', ring: '#FB923C', iconColor: '#EA580C', Icon: Sun },
  { id: 'butterfly', label: 'Lilac', bg: '#E0E7FF', ring: '#818CF8', iconColor: '#4F46E5', Icon: Moon },
  { id: 'strawberry', label: 'Sky', bg: '#E0F2FE', ring: '#38BDF8', iconColor: '#0284C7', Icon: Cloud },
  { id: 'bow', label: 'Mint', bg: '#D1FAE5', ring: '#34D399', iconColor: '#059669', Icon: Smile },
];

export const getAvatarOption = (avatarId?: string): AvatarPresetOption => {
  return AVATAR_PRESET_OPTIONS.find((item) => item.id === avatarId) || AVATAR_PRESET_OPTIONS[0];
};

export const isDataUrlImage = (value?: string): boolean => {
  return Boolean(value && value.startsWith('data:image/'));
};
