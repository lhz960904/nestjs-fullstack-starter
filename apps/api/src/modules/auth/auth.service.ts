import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InvalidCredentialsException } from '@/common/exceptions/domain.exception';
import { UserService } from '../user/user.service';
import type { LoginInput, LoginOutput } from '@nestjs-fullstack-starter/shared-types';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UserService,
    private readonly jwt: JwtService,
  ) {}

  async login(_input: LoginInput): Promise<LoginOutput> {
    // Stub: fill in real password verification + token refresh logic per project.
    throw new InvalidCredentialsException();
  }
}
