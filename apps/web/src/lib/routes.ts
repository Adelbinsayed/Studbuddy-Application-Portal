/**
 * Centralized Route Definitions
 * Reused as screen names in future React Native app.
 */
export const ROUTES = {
  HOME: '/',
  UNIVERSITIES: '/universities',
  COMPARE: '/compare',
  UNIVERSITY_DETAIL: (id: string = ':id') => `/universities/${id}`,
  GUIDELINES: (country: string = ':country') => `/guidelines/${country}`,
  LOGIN: '/login',
  REGISTER: '/register',

  // Student Routes
  STUDENT_DASHBOARD: '/student/dashboard',
  STUDENT_PROFILE: '/student/profile',
  STUDENT_APPLICATIONS: '/student/applications',
  STUDENT_APPLICATION_DETAIL: (id: string = ':id') => `/student/applications/${id}`,
  STUDENT_APPLY: (courseId: string = ':courseId') => `/student/apply/${courseId}`,

  // Agent Routes
  AGENT_DASHBOARD: '/agent/dashboard',
  AGENT_STUDENT_DETAIL: (id: string = ':id') => `/agent/students/${id}`,
  AGENT_LEADS: '/agent/leads',
  AGENT_COMMISSIONS: '/agent/commissions',

  // University Routes
  UNIVERSITY_INBOX: '/university/inbox',
  UNIVERSITY_SETTINGS: '/university/settings',

  // Admin Routes
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_STUDENT_DETAIL: (id: string = ':id') => `/admin/students/${id}`,
  ADMIN_INBOX: '/admin/inbox',
  ADMIN_ROUTING: '/admin/routing',
  ADMIN_UNIVERSITIES: '/admin/universities',
  ADMIN_COMMISSIONS: '/admin/commissions',

  // Shared Mailbox Route
  MAILBOX: '/mailbox',
} as const;

/**
 * Returns the home dashboard route for a given authenticated user role.
 */
export function getDashboardRoute(role?: string): string {
  switch (role) {
    case 'student': return ROUTES.STUDENT_DASHBOARD;
    case 'agent': return ROUTES.AGENT_DASHBOARD;
    case 'university': return ROUTES.UNIVERSITY_INBOX;
    case 'admin': return ROUTES.ADMIN_DASHBOARD;
    default: return ROUTES.HOME;
  }
}
