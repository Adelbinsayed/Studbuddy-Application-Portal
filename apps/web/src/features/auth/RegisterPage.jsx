import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import GlassCard from '../../components/ui/GlassCard';
import GlassButton from '../../components/ui/GlassButton';
import GlassInput from '../../components/ui/GlassInput';
import { axiosClient } from '../../lib/axiosClient';
import { tokenStorage } from '../../lib/tokenStorage';
import { ROUTES, getDashboardRoute } from '../../lib/routes';

export default function RegisterPage() {
  const navigate = useNavigate();
  const existingUser = tokenStorage.getUser();
  const existingToken = tokenStorage.getAccessToken();

  const [role, setRole] = useState('student');
  const [fullName, setFullName] = useState('');
  const [agencyName, setAgencyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [pendingMessage, setPendingMessage] = useState('');
  const [loading, setLoading] = useState(false);

  if (existingUser && existingToken) {
    return <Navigate to={getDashboardRoute(existingUser.role)} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        role,
        email,
        password,
        phone,
        ...(role === 'student' ? { fullName } : { agencyName, fullName: agencyName }),
      };

      const response = await axiosClient.post('/auth/register', payload);
      const { user, accessToken, refreshToken, pendingApproval } = response.data.data;

      if (pendingApproval || user?.status === 'pending') {
        setPendingMessage(
          'Your agency registration has been submitted and is pending Super Admin approval. You will be able to sign in once approved.'
        );
        return;
      }

      tokenStorage.setAccessToken(accessToken);
      tokenStorage.setRefreshToken(refreshToken);
      tokenStorage.setUser(user);

      navigate(getDashboardRoute(user.role));
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please check your information.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center p-4 py-12 bg-gradient-to-br from-[#FCFDFB] via-[#F4F6F8] to-[#2D2D92]/5">
      <div className="w-full max-w-lg">
        <GlassCard className="p-8 shadow-xl">
          <div className="text-center mb-8 flex flex-col items-center">
            <Link to={ROUTES.HOME} className="mb-4 inline-block">
              <img src="/logo.png" alt="StudyBuddy Logo" className="h-12 w-auto object-contain mx-auto" />
            </Link>
            <h1 className="font-jakarta font-extrabold text-3xl text-brand-primary mb-2">
              Create Your Account
            </h1>
            <p className="font-satoshi text-brand-muted text-sm">
              Start your study abroad journey or manage students as a partner agency
            </p>
          </div>

          {/* Role Selector Tabs */}
          <div className="grid grid-cols-2 gap-2 p-1.5 bg-brand-bgSubtle rounded-lg mb-8 border border-brand-border">
            <button
              type="button"
              onClick={() => setRole('student')}
              className={`py-3 rounded-md font-jakarta font-semibold text-sm transition-all min-h-[44px] ${
                role === 'student'
                  ? 'bg-brand-primary text-brand-surface shadow-sm'
                  : 'text-brand-muted hover:text-brand-text'
              }`}
            >
              🎓 Student Applicant
            </button>
            <button
              type="button"
              onClick={() => setRole('agent')}
              className={`py-3 rounded-md font-jakarta font-semibold text-sm transition-all min-h-[44px] ${
                role === 'agent'
                  ? 'bg-brand-primary text-brand-surface shadow-sm'
                  : 'text-brand-muted hover:text-brand-text'
              }`}
            >
              🏢 Agent Partner
            </button>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-md bg-brand-alert/10 border border-brand-alert/30 text-brand-alert font-satoshi text-sm">
              {error}
            </div>
          )}

          {pendingMessage && (
            <div className="mb-6 p-4 rounded-md bg-emerald-50 border border-emerald-300 text-emerald-900 font-satoshi text-sm space-y-2">
              <p className="font-semibold">Registration Submitted</p>
              <p>{pendingMessage}</p>
              <Link to={ROUTES.LOGIN} className="inline-block font-jakarta font-bold text-brand-primary hover:underline">
                Return to Sign In →
              </Link>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {role === 'student' ? (
              <GlassInput
                label="Full Name"
                type="text"
                placeholder="e.g. Tanvir Ahmed"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            ) : (
              <GlassInput
                label="Agency / Company Name"
                type="text"
                placeholder="e.g. Global Education BD"
                value={agencyName}
                onChange={(e) => setAgencyName(e.target.value)}
                required
              />
            )}

            <GlassInput
              label="Email Address"
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <GlassInput
              label="Phone Number"
              type="tel"
              placeholder="+880 1712 345678"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />

            <GlassInput
              label="Password"
              type="password"
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <GlassButton
              type="submit"
              variant="secondary"
              size="lg"
              fullWidth
              disabled={loading}
              className="mt-4"
            >
              {loading ? 'Creating Account...' : role === 'student' ? 'Register as Student' : 'Register Agency'}
            </GlassButton>
          </form>

          <div className="mt-8 pt-6 border-t border-brand-border text-center">
            <p className="font-satoshi text-sm text-brand-muted">
              Already have an account?{' '}
              <Link to={ROUTES.LOGIN} className="font-jakarta font-bold text-brand-primary hover:underline">
                Sign In
              </Link>
            </p>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
