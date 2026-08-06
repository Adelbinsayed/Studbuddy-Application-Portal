import { describe, it, expect } from 'vitest';
import { decideRoute } from '../../src/services/routingService.js';

describe('Core Routing Engine Truth Table (routingService)', () => {
  it('Case 1: Student submits, university.studentSubmissionRoute = VIA_ADMIN → routePath = VIA_ADMIN', () => {
    const route = decideRoute({
      submitterRole: 'student',
      university: { routing: { studentSubmissionRoute: 'VIA_ADMIN' } },
      student: {},
    });
    expect(route).toBe('VIA_ADMIN');
  });

  it('Case 2: Student submits, university.studentSubmissionRoute = DIRECT_TO_UNIVERSITY → routePath = DIRECT_TO_UNIVERSITY', () => {
    const route = decideRoute({
      submitterRole: 'student',
      university: { routing: { studentSubmissionRoute: 'DIRECT_TO_UNIVERSITY' } },
      student: {},
    });
    expect(route).toBe('DIRECT_TO_UNIVERSITY');
  });

  it('Case 3: Agent submits, university.agentSubmissionRoute = VIA_ADMIN → routePath = VIA_ADMIN', () => {
    const route = decideRoute({
      submitterRole: 'agent',
      university: { routing: { agentSubmissionRoute: 'VIA_ADMIN' } },
      student: {},
    });
    expect(route).toBe('VIA_ADMIN');
  });

  it('Case 4: Agent submits, university.agentSubmissionRoute = DIRECT_TO_UNIVERSITY → routePath = DIRECT_TO_UNIVERSITY', () => {
    const route = decideRoute({
      submitterRole: 'agent',
      university: { routing: { agentSubmissionRoute: 'DIRECT_TO_UNIVERSITY' } },
      student: {},
    });
    expect(route).toBe('DIRECT_TO_UNIVERSITY');
  });

  it('Case 5: Student with routingOverride=VIA_ADMIN, university = DIRECT → routePath = VIA_ADMIN (Admin override wins)', () => {
    const route = decideRoute({
      submitterRole: 'student',
      university: { routing: { studentSubmissionRoute: 'DIRECT_TO_UNIVERSITY' } },
      student: { routingOverride: 'VIA_ADMIN' },
    });
    expect(route).toBe('VIA_ADMIN');
  });
});
