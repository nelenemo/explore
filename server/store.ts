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

export interface Rating {
  userId: string;
  destinationId: string;
  value: number;
  updatedAt: string;
}

export interface Comment {
  id: string;
  userId: string;
  destinationId: string;
  text: string;
  createdAt: string;
}

/** A comment as sent to clients: the author's name is resolved, the email is never included. */
export interface PublicComment {
  id: string;
  destinationId: string;
  text: string;
  createdAt: string;
  author: { id: string; name: string };
}

export interface RatingSummary {
  average: number;
  count: number;
}

interface Data {
  users: User[];
  ratings: Rating[];
  comments: Comment[];
}

export function toPublicUser(user: User): PublicUser {
  return { id: user.id, name: user.name, email: user.email };
}

/**
 * Tiny JSON-file store. Everything is held in memory and written to disk
 * (atomically) after each change. Pass `null` to keep data in memory only.
 */
export class Store {
  private data: Data = { users: [], ratings: [], comments: [] };

  constructor(private readonly file: string | null) {
    if (file && fs.existsSync(file)) {
      try {
        const parsed: unknown = JSON.parse(fs.readFileSync(file, 'utf8'));
        this.data = Store.normalize(parsed);
      } catch (error) {
        throw new Error(
          `Could not read the data file ${file}. Fix or delete it. (${(error as Error).message})`,
        );
      }
    }
  }

  private static normalize(parsed: unknown): Data {
    const source = (parsed ?? {}) as Partial<Data>;
    return {
      users: Array.isArray(source.users) ? source.users : [],
      ratings: Array.isArray(source.ratings) ? source.ratings : [],
      comments: Array.isArray(source.comments) ? source.comments : [],
    };
  }

  private persist(): void {
    if (!this.file) return;
    fs.mkdirSync(path.dirname(this.file), { recursive: true });
    const temp = `${this.file}.${process.pid}.tmp`;
    fs.writeFileSync(temp, JSON.stringify(this.data, null, 2));
    fs.renameSync(temp, this.file);
  }

  // ---- users ----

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

  // ---- ratings ----

  /** Creates or updates the user's single rating for a destination. */
  setRating(userId: string, destinationId: string, value: number): Rating {
    const updatedAt = new Date().toISOString();
    const existing = this.data.ratings.find(
      (rating) => rating.userId === userId && rating.destinationId === destinationId,
    );
    if (existing) {
      existing.value = value;
      existing.updatedAt = updatedAt;
      this.persist();
      return existing;
    }
    const rating: Rating = { userId, destinationId, value, updatedAt };
    this.data.ratings.push(rating);
    this.persist();
    return rating;
  }

  getRating(userId: string, destinationId: string): number | null {
    const found = this.data.ratings.find(
      (rating) => rating.userId === userId && rating.destinationId === destinationId,
    );
    return found ? found.value : null;
  }

  ratingSummary(destinationId: string): RatingSummary {
    const values = this.data.ratings
      .filter((rating) => rating.destinationId === destinationId)
      .map((rating) => rating.value);
    if (values.length === 0) return { average: 0, count: 0 };
    const total = values.reduce((sum, value) => sum + value, 0);
    return { average: Math.round((total / values.length) * 10) / 10, count: values.length };
  }

  // ---- comments ----

  private toPublicComment(comment: Comment): PublicComment {
    const author = this.findUserById(comment.userId);
    return {
      id: comment.id,
      destinationId: comment.destinationId,
      text: comment.text,
      createdAt: comment.createdAt,
      author: { id: comment.userId, name: author?.name ?? 'Former user' },
    };
  }

  addComment(userId: string, destinationId: string, text: string): PublicComment {
    const comment: Comment = {
      id: crypto.randomUUID(),
      userId,
      destinationId,
      text,
      createdAt: new Date().toISOString(),
    };
    this.data.comments.push(comment);
    this.persist();
    return this.toPublicComment(comment);
  }

  /** Newest first. */
  listComments(destinationId: string): PublicComment[] {
    return this.data.comments
      .filter((comment) => comment.destinationId === destinationId)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0))
      .map((comment) => this.toPublicComment(comment));
  }

  /** Result tells the caller why nothing was deleted so it can pick the right status code. */
  deleteComment(commentId: string, userId: string): 'deleted' | 'not-found' | 'forbidden' {
    const index = this.data.comments.findIndex((comment) => comment.id === commentId);
    if (index === -1) return 'not-found';
    if (this.data.comments[index].userId !== userId) return 'forbidden';
    this.data.comments.splice(index, 1);
    this.persist();
    return 'deleted';
  }
}
