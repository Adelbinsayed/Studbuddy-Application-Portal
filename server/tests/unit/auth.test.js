import { describe, it, expect } from 'vitest';
import { User } from '../../src/models/User.js';

describe('User Model Password Hashing', () => {
  it('hashes plain text password correctly', async () => {
    const plain = 'SecretPass123!';
    const hash = await User.hashPassword(plain);
    expect(hash).not.toBe(plain);
    expect(typeof hash).toBe('string');
  });
});
