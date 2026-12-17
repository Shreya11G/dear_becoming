export const isValidEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
};

export const isValidPassword = (password: string): boolean => {
  return password.length >= 6;
};

export const getFirstName = (fullName?: string): string => {
  if (!fullName) return 'Friend';
  const parts = fullName.trim().split(/\s+/);
  return parts[0] || 'Friend';
};