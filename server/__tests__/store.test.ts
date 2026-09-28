/** @jest-environment node */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { Store } from '../store';

function tempFile(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'explore-store-'));
  return path.join(dir, 'nested', 'db.json');
}

describe('Store persistence', () => {
  it('survives a restart (users, ratings and comments)', () => {
    const file = tempFile();
    const first = new Store(file);
    const user = first.addUser({ name: 'Asha', email: 'asha@example.com', passwordHash: 'h' });
    first.setRating(user.id, 'pokhara', 5);
    first.addComment(user.id, 'pokhara', 'Great');

    const second = new Store(file);
    expect(second.findUserByEmail('asha@example.com')?.id).toBe(user.id);
    expect(second.getRating(user.id, 'pokhara')).toBe(5);
    expect(second.listComments('pokhara')).toHaveLength(1);
  });

  it('starts empty when the file does not exist yet', () => {
    const store = new Store(tempFile());
    expect(store.findUserByEmail('x@y.co')).toBeUndefined();
  });

  it('fails loudly on a corrupted file instead of silently wiping data', () => {
    const file = tempFile();
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, '{not json');
    expect(() => new Store(file)).toThrow(/Could not read the data file/);
    expect(fs.readFileSync(file, 'utf8')).toBe('{not json');
  });

  it('tolerates a file missing some collections', () => {
    const file = tempFile();
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify({ users: [] }));
    const store = new Store(file);
    expect(store.ratingSummary('pokhara')).toEqual({ average: 0, count: 0 });
  });
});
