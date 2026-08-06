import { describe, it, expect } from 'vitest';
import { University } from '../../src/models/University.js';
import { Course } from '../../src/models/Course.js';

describe('University and Course Model Validation', () => {
  it('creates university with default VIA_ADMIN routing', () => {
    const uni = new University({
      name: 'Test University',
      country: 'Malaysia',
      city: 'Kuala Lumpur',
    });
    expect(uni.routing.studentSubmissionRoute).toBe('VIA_ADMIN');
    expect(uni.routing.agentSubmissionRoute).toBe('VIA_ADMIN');
  });

  it('validates course required fields', () => {
    const course = new Course({
      name: 'BSc Computer Science',
      level: 'Bachelor',
      tuitionPerYear: 500000,
    });
    expect(course.currency).toBe('BDT');
    expect(course.requirements.minGpa).toBe(2.5);
  });
});
