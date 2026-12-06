import { AxiosInstance } from './axiosInstance';
import { LoginRequestDto, LoginResponseDto, RegistrationRequestDto } from '../types/apiTypes';

const { axiosPost } = AxiosInstance();

export const AuthApi = {
  signIn: async (loginData: LoginRequestDto): Promise<LoginResponseDto> => {
    return await axiosPost('/Auth/login', loginData) as LoginResponseDto;
  },

  signUp: async (registrationData: RegistrationRequestDto): Promise<void> => {
    await axiosPost('/Auth/register', registrationData) as void;
  }
};