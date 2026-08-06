import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from '../components/ui/Navbar';
import Footer from '../components/ui/Footer';
import { ROUTES } from '../lib/routes';

import HomePage from '../features/home/HomePage';
import UniversitySearchPage from '../features/universities/UniversitySearchPage';
import UniversityProfilePage from '../features/universities/UniversityProfilePage';
import CountryGuidelinePage from '../features/guidelines/CountryGuidelinePage';
import ServicesMarketplacePage from '../features/services/ServicesMarketplacePage';

import LoginPage from '../features/auth/LoginPage';
import RegisterPage from '../features/auth/RegisterPage';
import ProtectedRoute from '../features/auth/ProtectedRoute';

import StudentDashboard from '../features/students/StudentDashboard';
import StudentApplicationsPage from '../features/applications/StudentApplicationsPage';
import ApplicationDetailPage from '../features/applications/ApplicationDetailPage';

import AgentDashboard from '../features/agents/AgentDashboard';
import UniversityInboxPage from '../features/university-portal/UniversityInboxPage';
import AdminDashboard from '../features/admin/AdminDashboard';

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
            </Route>

            {/* University Protected Routes */}
            <Route element={<ProtectedRoute allowedRoles={['university']} />}>
              <Route path={ROUTES.UNIVERSITY_INBOX} element={<UniversityInboxPage />} />
            </Route>

            {/* Admin Protected Routes */}
            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
              <Route path={ROUTES.ADMIN_DASHBOARD} element={<AdminDashboard />} />
            </Route>

            {/* Fallback Catch-all */}
            <Route path="*" element={<HomePage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
