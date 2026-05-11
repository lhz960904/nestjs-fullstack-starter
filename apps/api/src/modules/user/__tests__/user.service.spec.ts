import { Test } from '@nestjs/testing';
import { UserService } from '../user.service';
import { UserRepository } from '../user.repository';
import { UserNotFoundException } from '@/common/exceptions/domain.exception';

describe('UserService', () => {
  let service: UserService;
  let repo: jest.Mocked<UserRepository>;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        UserService,
        { provide: UserRepository, useValue: { findById: jest.fn() } },
      ],
    }).compile();

    service = moduleRef.get(UserService);
    repo = moduleRef.get(UserRepository);
  });

  it('returns user when found', async () => {
    repo.findById.mockResolvedValue({ id: '1', email: 'a@b.com' } as never);
    await expect(service.getById('1')).resolves.toMatchObject({ id: '1' });
  });

  it('throws UserNotFoundException when missing', async () => {
    repo.findById.mockResolvedValue(null);
    await expect(service.getById('x')).rejects.toBeInstanceOf(UserNotFoundException);
  });
});
