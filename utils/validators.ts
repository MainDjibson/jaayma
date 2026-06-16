export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidPhone(phone: string): boolean {
  return /^(\+?221)?\s?(7[05678])\s?\d{3}\s?\d{2}\s?\d{2}$/.test(phone.trim());
}

export function isValidPassword(password: string): boolean {
  return password.length >= 6;
}

export function isValidPrice(value: string): boolean {
  const n = Number(value);
  return Number.isFinite(n) && n > 0;
}
