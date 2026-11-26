import { User } from 'firebase/auth';

// Danh sách các đuôi email được phép truy cập. Để mảng rỗng [] nếu cho phép mọi tài khoản Google.
export const ALLOWED_DOMAINS: string[] = [
  '@gmail.com',
  '@fpt.edu.vn',
  '@fe.edu.vn',
];

export interface AuthUser {
  uid: string;
  name: string;
  email: string;
  picture: string;
}

export function getNormalizedAllowedDomains(): string[] {
  return ALLOWED_DOMAINS.map((d) => d.trim().toLowerCase())
    .filter((d) => d.length > 0)
    .map((d) => (d.startsWith('@') ? d : `@${d}`));
}

export function isEmailAllowed(email: string): boolean {
  const allowed = getNormalizedAllowedDomains();
  if (allowed.length === 0) return true;
  const normalizedEmail = email.trim().toLowerCase();
  return allowed.some((domain) => normalizedEmail.endsWith(domain));
}

export function mapFirebaseUser(user: User): AuthUser | null {
  if (!user.email) return null;
  return {
    uid: user.uid,
    name: user.displayName?.trim() || user.email.split('@')[0],
    email: user.email.trim(),
    picture: user.photoURL?.trim() || '',
  };
}
