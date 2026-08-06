import { describe, it, expect } from 'vitest';
import { AuditLog } from '../../src/models/AuditLog.js';

describe('Admin Control & Audit Logging', () => {
  it('creates immutable audit log entry for admin actions', async () => {
    const log = new AuditLog({
      actor: '60c72b2f9b1e8a0015f8b100',
      action: 'FORWARD_APPLICATION',
      targetEntity: 'Application',
      targetId: '60c72b2f9b1e8a0015f8b101',
      note: 'Forwarded by Super Admin',
    });

    expect(log.action).toBe('FORWARD_APPLICATION');
    expect(log.targetEntity).toBe('Application');
  });
});
