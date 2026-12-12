import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../database/entities/index.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) { }

  findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { email },
    });
  }

  create(data: {
    email: string;
    passwordHash: string;
    displayName?: string;
  }): Promise<User> {
    const user = this.usersRepository.create({
      email: data.email,
      passwordHash: data.passwordHash,
      displayName: data.displayName ?? null,
    });

    return this.usersRepository.save(user);
  }

  findById(id: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { id },
    });
  }


  async updateProfile(
    userId: string,
    data: {
      displayName?: string;
      preferences?: Record<string, unknown>;
    },
  ): Promise<User> {
    const user = await this.findById(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (data.displayName !== undefined) {
      user.displayName = data.displayName;
    }

    if (data.preferences !== undefined) {
      user.preferences = {
        ...user.preferences,
        ...data.preferences,
      };
    }

    return this.usersRepository.save(user);
  }
}