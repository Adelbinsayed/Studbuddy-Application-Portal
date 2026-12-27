import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from '../components/ui/Navbar';
import Footer from '../components/ui/Footer';
import { ROUTES } from '../lib/routes';

import HomePage from '../features/home/HomePage';
import UniversitySearchPage from '../features/universities/UniversitySearchPage';
import UniversityProfilePage from '../features/universities/UniversityProfilePage';
import ComparePage from '../features/universities/ComparePage';
import CountryGuidelinePage from '../features/guidelines/CountryGuidelinePage';
import ServicesMarketplacePage from '../features/services/ServicesMarketplacePage';

import LoginPage from '../features/auth/LoginPage';
import RegisterPage from '../features/auth/RegisterPage';
import ProtectedRoute from '../features/auth/ProtectedRoute';

import StudentDashboard from '../features/students/StudentDashboard';
import StudentApplicationsPage from '../features/applications/StudentApplicationsPage';
import ApplicationDetailPage from '../features/applications/ApplicationDetailPage';

import AgentDashboard from '../features/agents/AgentDashboard';
import AgentStudentDetailPage from '../features/agents/AgentStudentDetailPage';
import UniversityInboxPage from '../features/university-portal/UniversityInboxPage';
import AdminDashboard from '../features/admin/AdminDashboard';
import AdminStudentDetailPage from '../features/admin/AdminStudentDetailPage';
import MailboxPage from '../features/mailbox/MailboxPage';

export default function AppRouter() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-[#FCFDFB]">
        <Navbar />
        <main className="flex-1">
          <Routes>
            {/* Public Routes */}
            <Route path={ROUTES.HOME} element={<HomePage />} />
            <Route path={ROUTES.UNIVERSITIES} element={<UniversitySearchPage />} />
            <Route path={ROUTES.COMPARE} element={<ComparePage />} />
            <Route path={ROUTES.UNIVERSITY_DETAIL()} element={<UniversityProfilePage />} />
            <Route path={ROUTES.GUIDELINES()} element={<CountryGuidelinePage />} />
            <Route path="/services" element={<ServicesMarketplacePage />} />
            
            <Route path={ROUTES.LOGIN} element={<LoginPage />} />
            <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
            
            {/* Student Protected Routes */}
            <Route element={<ProtectedRoute allowedRoles={['student']} />}>
              <Route path={ROUTES.STUDENT_DASHBOARD} element={<StudentDashboard />} />
              <Route path={ROUTES.STUDENT_APPLICATIONS} element={<StudentApplicationsPage />} />
              <Route path={ROUTES.STUDENT_APPLICATION_DETAIL()} element={<ApplicationDetailPage />} />
            </Route>

            {/* Agent Protected Routes */}
            <Route element={<ProtectedRoute allowedRoles={['agent']} />}>
              <Route path={ROUTES.AGENT_DASHBOARD} element={<AgentDashboard />} />
              <Route path={ROUTES.AGENT_STUDENT_DETAIL()} element={<AgentStudentDetailPage />} />
            </Route>

            {/* University Protected Routes */}
            <Route element={<ProtectedRoute allowedRoles={['university']} />}>
              <Route path={ROUTES.UNIVERSITY_INBOX} element={<UniversityInboxPage />} />
            </Route>

            {/* Admin Protected Routes */}
            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
              <Route path={ROUTES.ADMIN_DASHBOARD} element={<AdminDashboard />} />
              <Route path={ROUTES.ADMIN_STUDENT_DETAIL()} element={<AdminStudentDetailPage />} />
            </Route>

            {/* Shared Email Mailbox Route (All Authenticated Roles) */}
            <Route element={<ProtectedRoute allowedRoles={['student', 'agent', 'university', 'admin']} />}>
              <Route path={ROUTES.MAILBOX} element={<MailboxPage />} />
            </Route>

            {/* Fallback 404 Catch-all */}
            <Route
              path="*"
              element={
                <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
                  <h1 className="font-jakarta font-extrabold text-4xl text-brand-primary">404 — Page Not Found</h1>
                  <p className="font-satoshi text-brand-muted text-sm">
                    The page you are looking for does not exist or has been moved.
                  </p>
                  <a
                    href={ROUTES.HOME}
                    className="inline-block px-6 py-2.5 rounded-lg bg-brand-primary text-white font-jakarta font-semibold text-sm hover:bg-brand-primary-hover transition-colors"
                  >
                    Return Home
                  </a>
                </div>
              }
            />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
