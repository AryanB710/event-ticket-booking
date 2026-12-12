import type { Db } from '../db/database';
import type { Role, User, UserWithPassword } from './user';

interface UserRow {
  id: number;
  name: string;
  email: string;
  role: Role;
  password_hash: string;
}

const toUser = (row: UserRow): UserWithPassword => ({
  id: row.id,
  name: row.name,
  email: row.email,
  role: row.role,
  passwordHash: row.password_hash,
});

export class UserRepository {
  constructor(private readonly db: Db) {}

  findByEmail(email: string): UserWithPassword | undefined {
    const row = this.db.prepare('SELECT * FROM users WHERE email = ?').get(email) as
      UserRow | undefined;
    return row && toUser(row);
  }

  findById(id: number): UserWithPassword | undefined {
    const row = this.db.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserRow | undefined;
    return row && toUser(row);
  }

  create(input: {
    name: string;
    email: string;
    passwordHash: string;
    role: Role;
    createdAt: Date;
  }): User {
    const result = this.db
      .prepare(
        `INSERT INTO users (name, email, password_hash, role, created_at)
         VALUES (@name, @email, @passwordHash, @role, @createdAt)`,
      )
      .run({ ...input, createdAt: input.createdAt.toISOString() });
    return {
      id: Number(result.lastInsertRowid),
      name: input.name,
      email: input.email,
      role: input.role,
    };
  }
}
