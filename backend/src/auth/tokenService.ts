import jwt, { type SignOptions } from 'jsonwebtoken';
import { UnauthorizedError } from '../shared/errors';
import type { Role, User } from '../users/user';

export interface TokenPayload {
  userId: number;
  role: Role;
}

export class TokenService {
  constructor(
    private readonly secret: string,
    private readonly expiresIn: string,
  ) {}

  sign(user: User): string {
    return jwt.sign({ role: user.role }, this.secret, {
      subject: String(user.id),
      expiresIn: this.expiresIn as SignOptions['expiresIn'],
    });
  }

  verify(token: string): TokenPayload {
    try {
      const decoded = jwt.verify(token, this.secret) as jwt.JwtPayload;
      return { userId: Number(decoded.sub), role: decoded.role as Role };
    } catch {
      throw new UnauthorizedError('Token is invalid or has expired');
    }
  }
}
