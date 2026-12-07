export interface LoginRequestDto {
  login: string;
  password: string;
}

export interface LoginResponseDto {
  access_token: string;
  username: string;
  role: string;
}

export interface RegistrationRequestDto {
  login: string;
  password: string;
  role: string;
}

export interface AddClientRequestDto {
  fullName: string;
  phone: string;
  email: string;
  companyName: string;
}

export interface UpdateClientRequestDto {
  fullName: string;
  phone: string;
  email: string;
  companyName: string;
}

export interface AddInteractionRequestDto {
  clientId: number;
  type: string;
  description: string;
  result: string;
  interactionDate: string; // ISO string
}

export interface UpdateInteractionRequestDto {
  type: string;
  description: string;
  result: string;
  interactionDate: string;
}

export interface SetRoleRequestDto {
  userId: number;
  roleName: 'admin' | 'manager' | 'viewer';
}