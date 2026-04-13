import { api } from '../lib/api';
import { PublicUser, UpdateMeDto, CreditsResponse } from '../types';

export const usersService = {
  getCredits: async (): Promise<CreditsResponse> => {
    const { data } = await api.get<CreditsResponse>('/users/me/credits');
    return data;
  },
  
  updateMe: async (dto: UpdateMeDto): Promise<PublicUser> => {
    const { data } = await api.patch<PublicUser>('/users/me', dto);
    return data;
  }
};
