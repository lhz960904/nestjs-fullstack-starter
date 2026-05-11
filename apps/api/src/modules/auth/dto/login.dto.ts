import { LoginInput } from '@nestjs-fullstack-starter/shared-types';
import { ZodDto } from '@/common/pipes/zod-validation.pipe';

export class LoginDto extends ZodDto(LoginInput) {}
