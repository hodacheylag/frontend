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
  files?: ClientFile[];
}

export interface Interaction {
  id: number;
  clientId: number;
  type: string;
  description: string;
  result: string;
  interactionDate: string;
}

export interface ClientFile {
  id: number;
  clientId: number;
  interactionId?: number | null;
  displayName: string;
  systemName: string;
  uploadedAt: string;
}

export interface UserDto {
  id: number;
  login: string;
  // password :string;
  role: 'admin' | 'manager' | 'viewer';
}