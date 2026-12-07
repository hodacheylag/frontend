import { AxiosInstance } from './axiosInstance';
import { UserDto } from '../types/models';
import { SetRoleRequestDto } from '../types/apiTypes';
import { AccessTokenKey } from '../constants/commonConstants';

const getToken = () => localStorage.getItem(AccessTokenKey) ?? '';

export const AdministrationApi = {
  getUsers: async (): Promise<UserDto[]> => {
    const { axiosGet } = AxiosInstance(getToken());
    return await axiosGet('/Administration/getusers') as UserDto[];
  },

  setUserRole: async (data: SetRoleRequestDto): Promise<UserDto> => {
    const { axiosPatch } = AxiosInstance(getToken());
    return await axiosPatch('/Administration/setuserrole', data) as UserDto;
  }
};