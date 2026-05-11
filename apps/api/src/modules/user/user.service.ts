import { Injectable } from '@nestjs/common';
import { Traced } from '@/common/decorators/traced.decorator';
import { UserNotFoundException } from '@/common/exceptions/domain.exception';
import { UserRepository } from './user.repository';

@Injectable()
export class UserService {
  constructor(private readonly users: UserRepository) {}

  @Traced('user.getById')
  async getById(id: string) {
    const user = await this.users.findById(id);
    if (!user) throw new UserNotFoundException(id);
    return user;
  }
}
