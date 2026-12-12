import bcrypt from 'bcryptjs';
import type { Clock } from '../shared/clock';
import { AppError, ConflictError, NotFoundError } from '../shared/errors';
import type { User, UserWithPassword } from '../users/user';
import type { UserRepository } from '../users/userRepository';
import type { LoginInput, RegisterInput } from './authSchemas';
import type { TokenService } from './tokenService';

export interface AuthResult {
  token: string;
  user: User;
}

const publicUser = ({ passwordHash: _hash, ...user }: UserWithPassword): User => user;

export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly tokens: TokenService,
    private readonly clock: Clock,
    private readonly hashRounds: number,
  ) {}

  async register(input: RegisterInput): Promise<AuthResult> {
    if (this.users.findByEmail(input.email)) {
      throw new ConflictError('EMAIL_TAKEN', 'An account with this email already exists');
    }
    const passwordHash = await bcrypt.hash(input.password, this.hashRounds);
    const user = this.users.create({
      name: input.name,
      email: input.email,
      passwordHash,
      role: 'user',
      createdAt: this.clock.now(),
    });
    return { token: this.tokens.sign(user), user };
  }

  async login(input: LoginInput): Promise<AuthResult> {
    const found = this.users.findByEmail(input.email);
    // Same error for unknown email and wrong password, so accounts can't be enumerated.
    const valid = found !== undefined && (await bcrypt.compare(input.password, found.passwordHash));
    if (!found || !valid) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect');
    }
    const user = publicUser(found);
    return { token: this.tokens.sign(user), user };
  }

  getProfile(userId: number): User {
    const found = this.users.findById(userId);
    if (!found) throw new NotFoundError('User not found');
    return publicUser(found);
  }
}
