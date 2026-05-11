export abstract class DomainException extends Error {
  abstract readonly code: string;
  abstract readonly statusCode: number;
}

export class UserNotFoundException extends DomainException {
  readonly code = 'USER_NOT_FOUND';
  readonly statusCode = 404;
  constructor(id: string) {
    super(`User ${id} not found`);
  }
}

export class InvalidCredentialsException extends DomainException {
  readonly code = 'INVALID_CREDENTIALS';
  readonly statusCode = 401;
  constructor() {
    super('Invalid email or password');
  }
}
