export interface User {
  id: number;
  login: string;
  role: 'admin' | 'manager' | 'viewer';
}

export interface Client {
  id: number;
  fullName: string;
  phone: string;
  email: string;
  companyName: string;
  createdAt: string;
}

export interface Interaction {
  id: number;
  clientId: number;
  type: string;
  description: string;
  result: string;
  interactionDate: string;
}