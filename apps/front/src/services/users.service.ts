import { api } from '../lib/api';
import {
  CreditsResponse,
  ListUsersResponse,
  PublicUser,
  RegisterUserDto,
  UpdateMeDto,
} from '../types';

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

  listUsers: async (limit = 10, cursor?: string): Promise<ListUsersResponse> => {
    const params = { limit, cursor };
    const { data } = await api.get<ListUsersResponse>('/users', { params });
    return data;
  },
};
