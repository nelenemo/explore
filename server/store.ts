import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

/** The part of a user that is safe to send to clients. */
export interface PublicUser {
  id: string;
  name: string;
  email: string;
}

interface Data {
  users: User[];
}

export function toPublicUser(user: User): PublicUser {
  return { id: user.id, name: user.name, email: user.email };
}

/**
 * Tiny JSON-file store. Everything is held in memory and written to disk
 * (atomically) after each change. Pass `null` to keep data in memory only.
 */
export class Store {
  protected data: Data = { users: [] };

  constructor(private readonly file: string | null) {
    if (file && fs.existsSync(file)) {
      try {
        const parsed: unknown = JSON.parse(fs.readFileSync(file, 'utf8'));
        this.data = this.normalize(parsed);
      } catch (error) {
        throw new Error(
          `Could not read the data file ${file}. Fix or delete it. (${(error as Error).message})`,
        );
      }
    }
  }

  protected normalize(parsed: unknown): Data {
    const source = (parsed ?? {}) as Partial<Data>;
    return { users: Array.isArray(source.users) ? source.users : [] };
  }

  protected persist(): void {
    if (!this.file) return;
    fs.mkdirSync(path.dirname(this.file), { recursive: true });
    const temp = `${this.file}.${process.pid}.tmp`;
    fs.writeFileSync(temp, JSON.stringify(this.data, null, 2));
    fs.renameSync(temp, this.file);
  }

  findUserByEmail(email: string): User | undefined {
    return this.data.users.find((user) => user.email === email);
  }

  findUserById(id: string): User | undefined {
    return this.data.users.find((user) => user.id === id);
  }

  addUser(input: { name: string; email: string; passwordHash: string }): User {
    const user: User = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), ...input };
    this.data.users.push(user);
    this.persist();
    return user;
  }
}
