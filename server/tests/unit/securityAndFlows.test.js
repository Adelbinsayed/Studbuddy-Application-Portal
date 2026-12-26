import { describe, it, expect, vi, beforeEach } from 'vitest';
import { isValidStatusTransition } from '../../src/services/routingService.js';
import { uploadApplicationDocument, respondToOffer } from '../../src/controllers/applicationController.js';
import { updateRoutingSettings } from '../../src/controllers/universityPortalController.js';
import { Application } from '../../src/models/Application.js';
import { University } from '../../src/models/University.js';

vi.mock('../../src/models/Application.js', () => ({
  Application: {
    findById: vi.fn(),
    findByIdAndUpdate: vi.fn(),
  },
}));

vi.mock('../../src/models/University.js', () => ({
  University: {
    findByIdAndUpdate: vi.fn(),
  },
}));

function createMockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

describe('Status Transition State Machine (isValidStatusTransition)', () => {
  it.each([
    ['SUBMITTED', 'UNDER_REVIEW', true],
    ['UNDER_REVIEW', 'OFFER_RECEIVED', true],
    ['OFFER_RECEIVED', 'ACCEPTED', true],
    ['ACCEPTED', 'ENROLLED', true],
    ['SUBMITTED', 'ENROLLED', false],
    ['SUBMITTED', 'OFFER_RECEIVED', false],
    ['ENROLLED', 'SUBMITTED', false],
    ['REJECTED', 'ACCEPTED', false],
  ])('%s -> %s should be %s', (from, to, expected) => {
    expect(isValidStatusTransition(from, to)).toBe(expected);
  });
});

describe('Document Upload & Offer Response Ownership Guards', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects document upload (403) when student does not own the application', async () => {
    Application.findById.mockReturnValue({
      lean: vi.fn().mockResolvedValue({ _id: 'app1', student: 'student-owner', submittedByAgent: null }),
    });

    const req = {
      params: { id: 'app1' },
      user: { _id: 'other-student', role: 'student' },
      file: { filename: 'passport.pdf', originalname: 'passport.pdf' },
      body: {},
    };
    const res = createMockRes();
    const next = vi.fn();

    await uploadApplicationDocument(req, res, next);

    expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 403 }));
    expect(Application.findByIdAndUpdate).not.toHaveBeenCalled();
  });

  it('rejects offer response (403) when another student tries to accept', async () => {
    Application.findById.mockResolvedValue({
      _id: 'app1',
      student: 'student-owner',
      status: 'OFFER_RECEIVED',
      statusHistory: [],
      save: vi.fn(),
    });

    const req = {
      params: { id: 'app1' },
      user: { _id: 'other-student', role: 'student' },
      body: { decision: 'ACCEPTED' },
    };
    const res = createMockRes();
    const next = vi.fn();

    await respondToOffer(req, res, next);

    expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 403 }));
  });
});

describe('University Routing Settings Guard (FR-RTE-02)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('submits pendingRoutingRequest instead of mutating routing directly when called by university staff', async () => {
    University.findByIdAndUpdate.mockResolvedValue({ _id: 'uni1', pendingRoutingRequest: { studentSubmissionRoute: 'DIRECT_TO_UNIVERSITY' } });

    const req = {
      user: { _id: 'staff1', role: 'university', university: 'uni1' },
      body: { studentSubmissionRoute: 'DIRECT_TO_UNIVERSITY', agentSubmissionRoute: 'VIA_ADMIN' },
    };
    const res = createMockRes();
    const next = vi.fn();

    await updateRoutingSettings(req, res, next);

    expect(University.findByIdAndUpdate).toHaveBeenCalledWith(
      'uni1',
      expect.objectContaining({
        pendingRoutingRequest: expect.objectContaining({
          studentSubmissionRoute: 'DIRECT_TO_UNIVERSITY',
          agentSubmissionRoute: 'VIA_ADMIN',
          requestedBy: 'staff1',
        }),
      }),
      { new: true }
    );
    expect(res.status).toHaveBeenCalledWith(200);
  });
});
