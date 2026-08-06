import { describe, it, expect } from 'vitest';
import { triggerCommissionEntry } from '../../src/services/commissionService.js';

describe('Commission Service Automation', () => {
  it('does not create commission if application was not submitted by an agent', async () => {
    const application = { _id: 'app123', student: 'stu123', university: 'uni123' };
    const result = await triggerCommissionEntry({ application, agentId: null });
    expect(result).toBeNull();
  });
});
