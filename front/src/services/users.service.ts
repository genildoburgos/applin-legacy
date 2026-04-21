import { api } from '../lib/api';
import { CreditsResponse, PublicUser, RegisterUserDto, UpdateMeDto } from '../types';

export const usersService = {
  register: async (dto: RegisterUserDto): Promise<PublicUser> => {
    const { data } = await api.post<PublicUser>('/users', dto);
    return data;
  },

  getCredits: async (): Promise<CreditsResponse> => {
    const { data } = await api.get<CreditsResponse>('/users/me/credits');
    return data;
  },

  updateMe: async (dto: UpdateMeDto): Promise<PublicUser> => {
    const { data } = await api.patch<PublicUser>('/users/me', dto);
    return data;
  },
};
