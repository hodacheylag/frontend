import { AxiosInstance } from './axiosInstance';
import { Interaction } from '../types/models';
import { AddInteractionRequestDto, UpdateInteractionRequestDto } from '../types/apiTypes';
import { AccessTokenKey } from '../constants/commonConstants';

const getToken = () => localStorage.getItem(AccessTokenKey) ?? '';

export const InteractionsApi = {
  getClientInteractions: async (clientId: number): Promise<Interaction[]> => {
    const { axiosGet } = AxiosInstance(getToken());
    return await axiosGet(`/Interactions/client/${clientId}`) as Interaction[];
  },

  addInteraction: async (data: AddInteractionRequestDto): Promise<Interaction> => {
    const { axiosPost } = AxiosInstance(getToken());
    return await axiosPost('/Interactions', data) as Interaction;
  },

  editInteraction: async (id: number, data: UpdateInteractionRequestDto): Promise<Interaction> => {
    const { axiosPut } = AxiosInstance(getToken());
    return await axiosPut(`/Interactions/${id}`, data) as Interaction;
  },

  deleteInteraction: async (id: number): Promise<void> => {
    const { axiosDelete } = AxiosInstance(getToken());
    await axiosDelete(`/Interactions/${id}`) as void;
  }
};