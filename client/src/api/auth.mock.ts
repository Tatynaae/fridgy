
import { ApiError } from './client';
import type { LoginResponse, User } from './auth';
import type {
  ChangePasswordInput,
  UpdateUserInput,
  UserProfile,
} from './users';

// Заглушка авторизации для разработки без сервера.
const TOKEN_PREFIX = 'mock.';

const profiles = new Map<string, UserProfile>();
const passwords = new Map<string, string>();

const delay = () => new Promise((resolve) => setTimeout(resolve, 300));

function mockProfile(email: string): UserProfile {
  let profile = profiles.get(email);

  if (!profile) {
    profile = {
      id: `mock-${email}`,
      email,
      displayName: null,
      avatarUrl: null,
      createdAt: new Date().toISOString(),
    };

    profiles.set(email, profile);
  }

  return profile;
}

function mockUser(email: string): User {
  const profile = mockProfile(email);

  return {
    id: profile.id,
    email: profile.email,
    displayName: profile.displayName,
  };
}

function getEmail(token: string | null): string {
  if (!token?.startsWith(TOKEN_PREFIX)) {
    throw new ApiError('Unauthorized', 401);
  }

  return token.slice(TOKEN_PREFIX.length);
}

export const mockAuthApi = {
  register: async (body: {
    email: string;
    password: string;
    displayName?: string;
  }) => {
    await delay();

    passwords.set(body.email, body.password);

    const profile = mockProfile(body.email);

    if (body.displayName) {
      profiles.set(body.email, {
        ...profile,
        displayName: body.displayName.trim(),
      });
    }

    return mockUser(body.email);
  },

  login: async (body: {
    email: string;
    password: string;
  }): Promise<LoginResponse> => {
    await delay();

    passwords.set(body.email, body.password);

    return {
      accessToken: `${TOKEN_PREFIX}${body.email}`,
      tokenType: 'Bearer',
      user: mockUser(body.email),
    };
  },

  me: async (token: string | null) => {
    const email = getEmail(token);
    const profile = mockProfile(email);

    return {
      id: profile.id,
      email: profile.email,
      displayName: profile.displayName,
      avatarUrl: profile.avatarUrl,
      createdAt: profile.createdAt,
    };
  },

  logout: async () => ({ message: 'ok' }),

  forgotPassword: async (_email: string) => {
    await delay();
    return { message: 'ok' };
  },

  resetPassword: async (_token: string, _newPassword: string) => {
    await delay();
    return { message: 'ok' };
  },
};

export const mockUsersApi = {
  getMe: async (token: string): Promise<UserProfile> => {
    await delay();
    return mockProfile(getEmail(token));
  },

  updateMe: async (
    token: string,
    data: UpdateUserInput,
  ): Promise<UserProfile> => {
    await delay();

    const email = getEmail(token);
    const profile = mockProfile(email);

    const updated = {
      ...profile,
      ...(data.displayName !== undefined
        ? { displayName: data.displayName?.trim() || null }
        : {}),
    };

    profiles.set(email, updated);
    return updated;
  },

  changePassword: async (
    token: string,
    data: ChangePasswordInput,
  ): Promise<{ message: string }> => {
    await delay();

    const email = getEmail(token);
    const currentPassword = passwords.get(email);

    if (currentPassword !== data.currentPassword) {
      throw new ApiError('Current password is incorrect', 400);
    }

    if (data.currentPassword === data.newPassword) {
      throw new ApiError('New password must differ from current password', 400);
    }

    if (
      data.newPassword.length < 8 ||
      data.newPassword.length > 128 ||
      !data.newPassword.trim()
    ) {
      throw new ApiError('Некорректный новый пароль', 400);
    }

    passwords.set(email, data.newPassword);

    return { message: 'Пароль успешно изменён' };
  },

  uploadAvatar: async (
    token: string,
    uri: string,
  ): Promise<UserProfile> => {
    await delay();

    const email = getEmail(token);
    const profile = mockProfile(email);
    const updated = { ...profile, avatarUrl: uri };

    profiles.set(email, updated);
    return updated;
  },

  deleteAvatar: async (token: string): Promise<UserProfile> => {
    await delay();

    const email = getEmail(token);
    const profile = mockProfile(email);
    const updated = { ...profile, avatarUrl: null };

    profiles.set(email, updated);
    return updated;
  },
};
