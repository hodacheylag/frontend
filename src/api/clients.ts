import { AxiosInstance } from './axiosInstance';
import { Client } from '../types/models';
import { AddClientRequestDto, UpdateClientRequestDto } from '../types/apiTypes';
import { AccessTokenKey } from '../constants/commonConstants';

const getToken = () => localStorage.getItem(AccessTokenKey) ?? '';

export const ClientsApi = {
  getClients: async (): Promise<Client[]> => {
    const { axiosGet } = AxiosInstance(getToken());
    return await axiosGet('/Clients') as Client[];
  },

  getClientById: async (id: number): Promise<Client> => {
    const { axiosGet } = AxiosInstance(getToken());
    return await axiosGet(`/Clients/${id}`) as Client;
  },

  addClient: async (data: AddClientRequestDto): Promise<Client> => {
    const { axiosPost } = AxiosInstance(getToken());
    return await axiosPost('/Clients', data) as Client;
  },

  editClient: async (id: number, data: UpdateClientRequestDto): Promise<Client> => {
    const { axiosPut } = AxiosInstance(getToken());
    return await axiosPut(`/Clients/${id}`, data) as Client;
  },

  deleteClient: async (id: number): Promise<void> => {
    const { axiosDelete } = AxiosInstance(getToken());
    await axiosDelete(`/Clients/${id}`) as void;
  }
};