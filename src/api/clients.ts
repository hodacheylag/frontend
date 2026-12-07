import { AxiosInstance } from './axiosInstance';
import { Client } from '../types/models';
import { AddClientRequestDto, UpdateClientRequestDto } from '../types/apiTypes';
import { AccessTokenKey } from '../constants/commonConstants';

const token = localStorage.getItem(AccessTokenKey) ?? '';
const { axiosGet, axiosPost, axiosPut, axiosDelete } = AxiosInstance(token);

export const ClientsApi = {
  getClients: async (): Promise<Client[]> => {
    return await axiosGet('/Clients') as Client[];
  },

  getClientById: async (id: number): Promise<Client> => {
    return await axiosGet(`/Clients/${id}`) as Client;
  },

  addClient: async (data: AddClientRequestDto): Promise<Client> => {
    return await axiosPost('/Clients', data) as Client;
  },

  editClient: async (id: number, data: UpdateClientRequestDto): Promise<Client> => {
    return await axiosPut(`/Clients/${id}`, data) as Client;
  },

  deleteClient: async (id: number): Promise<void> => {
    await axiosDelete(`/Clients/${id}`) as void;
  }
};