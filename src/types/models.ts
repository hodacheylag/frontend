export interface User {
  id: number;
  login: string;
  role: 'admin' | 'manager' | 'viewer';
}