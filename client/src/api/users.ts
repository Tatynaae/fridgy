import { File } from 'expo-file-system';
import { MOCK_AUTH } from '@/lib/config';
import { getAccessToken } from '@/lib/token-storage';

import { ApiError, request } from './client';
import { mockUsersApi } from './auth.mock';

export type UserProfile = {
  id: string;
  email: string;
  displayName: string | null;
  avatarUrl: string | null;
  createdAt: string;
};

export type UpdateUserInput = {
  displayName?: string | null;
};

export type ChangePasswordInput = {
  currentPassword: string;
  newPassword: string;
};

const TIMEOUT_MS = 15_000;
const UPLOAD_TIMEOUT_MS = 30_000;

async function getMockToken(): Promise<string> {
  const token = await getAccessToken();

  if (!token) {
    throw new ApiError('Необходимо войти в аккаунт', 401);
  }

  return token;
}

export const usersApi = {
  getMe: async (): Promise<UserProfile> => {
    if (MOCK_AUTH) {
      return mockUsersApi.getMe(await getMockToken());
    }

    return request<UserProfile>('/users/me', {
      auth: true,
      timeoutMs: TIMEOUT_MS,
    });
  },

  updateMe: async (data: UpdateUserInput): Promise<UserProfile> => {
    if (MOCK_AUTH) {
      return mockUsersApi.updateMe(await getMockToken(), data);
    }

    return request<UserProfile>('/users/me', {
      method: 'PATCH',
      body: data,
      auth: true,
      timeoutMs: TIMEOUT_MS,
    });
  },

  changePassword: async (data: ChangePasswordInput): Promise<{ message: string }> => {
    if (MOCK_AUTH) {
      return mockUsersApi.changePassword(await getMockToken(), data);
    }

    return request<{ message: string }>('/users/me/password', {
      method: 'POST',
      body: data,
      auth: true,
      timeoutMs: TIMEOUT_MS,
    });
  },

 uploadAvatar: async (uri: string): Promise<UserProfile> => {
  if (MOCK_AUTH) {
    return mockUsersApi.uploadAvatar(await getMockToken(), uri);
  }

  const file = new File(uri);
  const formData = new FormData();

  formData.append('file', file);

  return request<UserProfile>('/users/me/avatar', {
    method: 'PUT',
    body: formData,
    auth: true,
    timeoutMs: UPLOAD_TIMEOUT_MS,
  });
},

  deleteAvatar: async (): Promise<UserProfile> => {
    if (MOCK_AUTH) {
      return mockUsersApi.deleteAvatar(await getMockToken());
    }

    return request<UserProfile>('/users/me/avatar', {
      method: 'DELETE',
      auth: true,
      timeoutMs: TIMEOUT_MS,
    });
  },
};
