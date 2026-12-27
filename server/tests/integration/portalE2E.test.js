import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import http from 'http';
import crypto from 'crypto';
import { REAL_UNIVERSITIES, SPECIFIED_FIVE_UNI_ADMINS, buildRandomStudents } from '../../src/seeds/seedRealData.js';

// --- Lightweight In-Memory Store for Mongoose Models (runs without external mongod) ---
const store = {
  users: [],
  universities: [],
  courses: [],
  applications: [],
  threads: [],
  auditLogs: [],
  commissions: [],
};

const genId = () => crypto.randomBytes(12).toString('hex');

function makeQuery(items) {
  const q = {
    _items: items,
    select() { return q; },
    populate() { return q; },
    sort() { return q; },
    skip(n) { q._items = q._items.slice(n); return q; },
    limit(n) { q._items = q._items.slice(0, n); return q; },
    lean() { return Promise.resolve(q._items); },
    then(resolve, reject) { return Promise.resolve(q._items).then(resolve, reject); },
  };
  return q;
}

function makeDoc(collection, doc) {
  return {
    ...doc,
    save: vi.fn(async function () {
      const idx = store[collection].findIndex((x) => String(x._id) === String(this._id));
      if (idx >= 0) store[collection][idx] = { ...store[collection][idx], ...this };
      return this;
    }),
    toObject() { return { ...this }; },
  };
}

function matchFilter(item, filter = {}) {
  return Object.entries(filter).every(([k, v]) => {
    if (k === '$or') return v.some((sub) => matchFilter(item, sub));
    if (v instanceof RegExp) return v.test(String(item[k] ?? ''));
    if (v && typeof v === 'object' && '$in' in v) return v.$in.map(String).includes(String(item[k]));
    if (v && typeof v === 'object' && '$ne' in v) return String(item[k]) !== String(v.$ne);
    return String(item[k]) === String(v);
  });
}

vi.mock('../../src/models/User.js', () => {
  const User = {
    findOne: vi.fn((filter) => {
      const found = store.users.find((u) => matchFilter(u, filter));
      const q = {
        select() { return q; },
        lean() { return Promise.resolve(found || null); },
        then(res, rej) {
          const doc = found
            ? { ...found, comparePassword: async (pw) => pw === found._plainPassword, toObject: () => ({ ...found }) }
            : null;
          return Promise.resolve(doc).then(res, rej);
        },
      };
      return q;
    }),
    findById: vi.fn((id) => {
      const found = store.users.find((u) => String(u._id) === String(id)) || null;
      return makeQuery(found ? makeDoc('users', found) : null);
    }),
    find: vi.fn((filter) => makeQuery(store.users.filter((u) => matchFilter(u, filter)))),
    countDocuments: vi.fn(async (filter = {}) => store.users.filter((u) => matchFilter(u, filter)).length),
    hashPassword: vi.fn(async (pw) => `hashed:${pw}`),
  };
  const createStaff = vi.fn(async (data) => {
    const doc = makeDoc('users', { _id: genId(), role: 'university', createdAt: new Date(), updatedAt: new Date(), ...data });
    store.users.push(doc);
    return doc;
  });
  return {
    User,
    Student: {
      findById: User.findById,
      countDocuments: vi.fn(async () => store.users.filter((u) => u.role === 'student').length),
      findByIdAndUpdate: vi.fn((id, update) => {
        const idx = store.users.findIndex((u) => String(u._id) === String(id));
        if (idx >= 0) store.users[idx] = { ...store.users[idx], ...update };
        return makeQuery(idx >= 0 ? store.users[idx] : null);
      }),
    },
    Agent: { findById: User.findById },
    UniversityStaff: { findById: User.findById, create: createStaff },
    Admin: { findById: User.findById },
  };
});

vi.mock('../../src/models/University.js', () => ({
  University: {
    find: vi.fn((filter = {}) => makeQuery(store.universities.filter((u) => matchFilter(u, filter)))),
    findOne: vi.fn((filter = {}) => makeQuery(store.universities.find((u) => matchFilter(u, filter)) || null)),
    findById: vi.fn((id) => makeQuery(store.universities.find((u) => String(u._id) === String(id)) || null)),
    countDocuments: vi.fn(async (filter = {}) => store.universities.filter((u) => matchFilter(u, filter)).length),
  },
}));

vi.mock('../../src/models/Course.js', () => ({
  Course: {
    find: vi.fn((filter = {}) => makeQuery(store.courses.filter((c) => matchFilter(c, filter)))),
    findById: vi.fn((id) => makeQuery(store.courses.find((c) => String(c._id) === String(id)) || null)),
  },
}));

vi.mock('../../src/models/Application.js', () => ({
  Application: {
    create: vi.fn(async (data) => {
      const doc = makeDoc('applications', { _id: genId(), createdAt: new Date(), updatedAt: new Date(), ...data });
      store.applications.push(doc);
      return doc;
    }),
    find: vi.fn((filter = {}) => makeQuery(store.applications.filter((a) => matchFilter(a, filter)))),
    findById: vi.fn((id) => {
      const found = store.applications.find((a) => String(a._id) === String(id)) || null;
      return makeQuery(found ? makeDoc('applications', found) : null);
    }),
    countDocuments: vi.fn(async (filter = {}) => store.applications.filter((a) => matchFilter(a, filter)).length),
  },
}));

vi.mock('../../src/models/AuditLog.js', () => ({
  AuditLog: {
    create: vi.fn(async (data) => {
      const log = { _id: genId(), ...data };
      store.auditLogs.push(log);
      return log;
    }),
  },
}));

vi.mock('../../src/models/MessageThread.js', () => ({
  MessageThread: {
    findOne: vi.fn((filter = {}) => {
      const found = store.threads.find((t) => matchFilter(t, filter)) || null;
      return makeQuery(found ? makeDoc('threads', found) : null);
    }),
    create: vi.fn(async (data) => {
      const doc = makeDoc('threads', { _id: genId(), ...data });
      store.threads.push(doc);
      return doc;
    }),
  },
}));

vi.mock('../../src/config/email.js', () => ({
  sendEmail: vi.fn(async () => {}),
}));

import { app } from '../../src/app.js';

describe('E2E Portal Flow: 25 Students, 6 Countries, University Admins & Super Admin', () => {
  let server;
  let baseUrl;

  beforeAll(async () => {
    // 1. Seed 12 Universities & 24 Courses (Australia, Malaysia, China, South Korea, Hungary, Lithuania)
    for (const u of REAL_UNIVERSITIES) {
      const uniId = genId();
      const { courses, ...uniFields } = u;
      store.universities.push({ _id: uniId, ...uniFields, isActive: true });
      for (const c of courses) {
        store.courses.push({ _id: genId(), university: uniId, currency: 'BDT', ...c });
      }
    }

    // 2. Seed 100 Students (Bachelor & Master)
    const students = buildRandomStudents(100);
    for (const s of students) {
      store.users.push({ _id: genId(), role: 'student', status: 'active', _plainPassword: 'StudentPass123!', ...s });
    }

    // 3. Seed 5 Specified VIA_ADMIN University Admins + 1 DIRECT UM Admin + 1 Super Admin
    for (const spec of SPECIFIED_FIVE_UNI_ADMINS) {
      const uni = store.universities.find((u) => u.name === spec.uniName);
      store.users.push({
        _id: genId(),
        email: spec.email,
        role: 'university',
        status: 'active',
        fullName: spec.fullName,
        university: uni._id,
        _plainPassword: 'UniAdmin123!',
      });
    }
    const umUniForStaff = store.universities.find((u) => u.name === 'University of Malaya (UM)');
    store.users.push({
      _id: genId(),
      email: 'admissions.malaysia@university.test',
      role: 'university',
      status: 'active',
      fullName: 'UM Admissions Admin',
      university: umUniForStaff._id,
      _plainPassword: 'UniAdmin123!',
    });

    store.users.push({
      _id: genId(),
      email: 'sadmin@studybuddy.com',
      role: 'admin',
      status: 'active',
      fullName: 'Super Admin',
      _plainPassword: 'sadmin123',
    });

    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  afterAll(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  async function api(path, { method = 'GET', token, body } = {}) {
    const res = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const json = await res.json();
    return { status: res.status, json };
  }

  it('verifies seeded catalog has 75 universities across 7 countries and 100 students', async () => {
    expect(store.universities).toHaveLength(75);
    expect(store.courses).toHaveLength(150);
    expect(store.users.filter((u) => u.role === 'student')).toHaveLength(100);
    expect(store.users.filter((u) => u.role === 'university')).toHaveLength(6);

    const res = await api('/api/universities?country=Malaysia&limit=10');
    expect(res.status).toBe(200);
    expect(res.json.data).toHaveLength(10);
  });

  it('runs Student -> AI Match/Visa -> Application -> Admin Forward -> University Offer flow', async () => {
    // 1. Student #1 logs in
    const stuLogin = await api('/api/auth/login', {
      method: 'POST',
      body: { email: 'student1@studybuddy.com', password: 'StudentPass123!' },
    });
    expect(stuLogin.status).toBe(200);
    const stuToken = stuLogin.json.data.accessToken;

    // 2. Pick a DIRECT university course (University of Malaya) and a VIA_ADMIN university course (University of Melbourne)
    const umUni = store.universities.find((u) => u.name === 'University of Malaya (UM)');
    const umCourse = store.courses.find((c) => String(c.university) === String(umUni._id));

    const melbUni = store.universities.find((u) => u.name === 'University of Melbourne');
    const melbCourse = store.courses.find((c) => String(c.university) === String(melbUni._id));

    // 3. Check AI Match Score & Visa Prediction
    const matchRes = await api(`/api/students/me/match/${umCourse._id}`, { method: 'POST', token: stuToken });
    expect(matchRes.status).toBe(200);
    expect(matchRes.json.data.score).toBeGreaterThan(0);

    const visaRes = await api('/api/students/me/visa-prediction/Malaysia', {
      method: 'POST',
      token: stuToken,
    });
    expect(visaRes.status).toBe(200);
    expect(visaRes.json.data.disclaimer).toBeTruthy();

    // 4. Submit DIRECT application (UM) and VIA_ADMIN application (Melbourne)
    const directApp = await api('/api/applications', {
      method: 'POST',
      token: stuToken,
      body: { courseId: umCourse._id, intake: 'March 2026' },
    });
    expect(directApp.status).toBe(201);
    expect(directApp.json.data.routePath).toBe('DIRECT_TO_UNIVERSITY');

    const viaAdminApp = await api('/api/applications', {
      method: 'POST',
      token: stuToken,
      body: { courseId: melbCourse._id, intake: 'July 2026' },
    });
    expect(viaAdminApp.status).toBe(201);
    expect(viaAdminApp.json.data.routePath).toBe('VIA_ADMIN');

    // 5. Super Admin logs in & sees both applications in Central Inbox
    const adminLogin = await api('/api/auth/login', {
      method: 'POST',
      body: { email: 'sadmin@studybuddy.com', password: 'sadmin123' },
    });
    expect(adminLogin.status).toBe(200);
    const adminToken = adminLogin.json.data.accessToken;

    const adminInbox = await api('/api/admin/applications', { token: adminToken });
    expect(adminInbox.status).toBe(200);
    expect(adminInbox.json.data).toHaveLength(2);

    // 6. Check Melbourne University Admin Inbox BEFORE Super Admin forwards VIA_ADMIN app
    const melbAdminLogin = await api('/api/auth/login', {
      method: 'POST',
      body: { email: 'uni_melbourne@studybuddy.com', password: 'UniAdmin123!' },
    });
    expect(melbAdminLogin.status).toBe(200);
    const melbAdminToken = melbAdminLogin.json.data.accessToken;

    const melbInboxBefore = await api('/api/university-portal/applications', { token: melbAdminToken });
    // VIA_ADMIN app in SUBMITTED status must NOT appear in University Inbox until Admin forwards it
    expect(melbInboxBefore.status).toBe(200);
    expect(melbInboxBefore.json.data).toHaveLength(0);

    // 7. Super Admin forwards Melbourne application to University
    const fwdRes = await api(`/api/admin/applications/${viaAdminApp.json.data._id}/forward-to-university`, {
      method: 'POST',
      token: adminToken,
    });
    expect(fwdRes.status).toBe(200);
    expect(fwdRes.json.data.status).toBe('UNDER_REVIEW');

    // Melbourne University Admin now sees the forwarded application
    const melbInboxAfter = await api('/api/university-portal/applications', { token: melbAdminToken });
    expect(melbInboxAfter.status).toBe(200);
    expect(melbInboxAfter.json.data).toHaveLength(1);

    // Cross-university IDOR check: Melbourne Admin cannot modify UM's application (403)
    const idorRes = await api(`/api/university-portal/applications/${directApp.json.data._id}/status`, {
      method: 'PATCH',
      token: melbAdminToken,
      body: { status: 'UNDER_REVIEW' },
    });
    expect(idorRes.status).toBe(403);

    // 8. UM University Admin logs in; invalid jump SUBMITTED -> ENROLLED is blocked (422)
    const umAdminLogin = await api('/api/auth/login', {
      method: 'POST',
      body: { email: 'admissions.malaysia@university.test', password: 'UniAdmin123!' },
    });
    expect(umAdminLogin.status).toBe(200);
    const umAdminToken = umAdminLogin.json.data.accessToken;

    const invalidJump = await api(`/api/university-portal/applications/${directApp.json.data._id}/status`, {
      method: 'PATCH',
      token: umAdminToken,
      body: { status: 'ENROLLED' },
    });
    expect(invalidJump.status).toBe(422);

    // Valid flow: SUBMITTED -> UNDER_REVIEW -> OFFER_RECEIVED
    const reviewRes = await api(`/api/university-portal/applications/${directApp.json.data._id}/status`, {
      method: 'PATCH',
      token: umAdminToken,
      body: { status: 'UNDER_REVIEW' },
    });
    expect(reviewRes.status).toBe(200);

    const offerRes = await api(`/api/university-portal/applications/${directApp.json.data._id}/offer-letter`, {
      method: 'POST',
      token: umAdminToken,
      body: { fileUrl: '/uploads/offer-um.pdf', type: 'unconditional', scholarshipAmount: 50000 },
    });
    expect(offerRes.status).toBe(200);
    expect(offerRes.json.data.status).toBe('OFFER_RECEIVED');

    // 9. Student accepts the UM Offer Letter -> ACCEPTED
    const acceptRes = await api(`/api/applications/${directApp.json.data._id}/respond-offer`, {
      method: 'PATCH',
      token: stuToken,
      body: { decision: 'ACCEPTED' },
    });
    expect(acceptRes.status).toBe(200);
    expect(acceptRes.json.data.status).toBe('ACCEPTED');

    // 10. Super Admin creates a new University Staff Admin and fetches Analytics
    const monashUni = store.universities.find((u) => u.name === 'Monash University');
    const createStaffRes = await api(`/api/admin/universities/${monashUni._id}/staff`, {
      method: 'POST',
      token: adminToken,
      body: { email: 'admissions.monash@university.test', password: 'UniAdmin123!', fullName: 'Monash Staff' },
    });
    expect(createStaffRes.status).toBe(201);
    expect(createStaffRes.json.data.university).toBe(monashUni._id);

    const analyticsRes = await api('/api/admin/analytics', { token: adminToken });
    expect(analyticsRes.status).toBe(200);
    expect(analyticsRes.json.data.totalApplications).toBe(2);
    expect(analyticsRes.json.data.totalUniversities).toBe(75);
    expect(analyticsRes.json.data.totalStudents).toBe(100);
    expect(analyticsRes.json.data.byStatus.ACCEPTED).toBe(1);

    // 11. Admin & University can contact applicant via email + message thread (and cross-uni is 403)
    const contactRes = await api(`/api/applications/${viaAdminApp.json.data._id}/contact`, {
      method: 'POST',
      token: melbAdminToken,
      body: {
        subject: 'Official Transcript Needed',
        message: 'Please upload your certified Bachelor transcript.',
        requestDocs: true,
      },
    });
    expect(contactRes.status).toBe(200);
    expect(contactRes.json.data.application.status).toBe('DOCS_REQUESTED');
    expect(contactRes.json.data.thread.messages).toHaveLength(1);

    const crossUniContact = await api(`/api/applications/${directApp.json.data._id}/contact`, {
      method: 'POST',
      token: melbAdminToken,
      body: { subject: 'Test', message: 'Should fail' },
    });
    expect(crossUniContact.status).toBe(403);
  });
});
