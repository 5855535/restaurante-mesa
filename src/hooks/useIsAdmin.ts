import { useAuthContext } from '../context/AuthContext';

const ADMIN_EMAILS = [
  'wilsonjpabon@gmail.com',
  // Agrega más emails de admin aquí
];

export function useIsAdmin() {
  const { user } = useAuthContext();
  return user && ADMIN_EMAILS.includes(user.email || '');
}
