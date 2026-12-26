import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import GlassCard from '../../components/ui/GlassCard';
import GlassButton from '../../components/ui/GlassButton';
import GlassInput from '../../components/ui/GlassInput';
import { axiosClient } from '../../lib/axiosClient';
import { tokenStorage } from '../../lib/tokenStorage';
import { ROUTES } from '../../lib/routes';

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await axiosClient.post('/auth/login', { email, password });
      const { user, accessToken, refreshToken } = response.data.data;

      tokenStorage.setAccessToken(accessToken);
      tokenStorage.setRefreshToken(refreshToken);
      tokenStorage.setUser(user);

      // Redirect based on user role
      switch (user.role) {
        case 'student':
          navigate(ROUTES.STUDENT_DASHBOARD);
          break;
        case 'agent':
          navigate(ROUTES.AGENT_DASHBOARD);
          break;
        case 'university':
          navigate(ROUTES.UNIVERSITY_INBOX);
          break;
        case 'admin':
          navigate(ROUTES.ADMIN_DASHBOARD);
          break;
        default:
          navigate(ROUTES.HOME);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to log in. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const setDemoCreds = (id, pass) => {
    setEmail(id);
    setPassword(pass);
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center p-4 py-12 bg-gradient-to-br from-[#FCFDFB] via-[#F4F6F8] to-[#2D2D92]/5">
      <div className="w-full max-w-md space-y-6">
        <GlassCard className="p-8 shadow-xl">
          <div className="text-center mb-6 flex flex-col items-center">
            <Link to={ROUTES.HOME} className="mb-4 inline-block">
              <img src="/logo.png" alt="StudyBuddy Logo" className="h-12 w-auto object-contain mx-auto" />
            </Link>
            <h1 className="font-jakarta font-extrabold text-3xl text-brand-primary mb-2">
              Welcome Back
            </h1>
            <p className="font-satoshi text-brand-muted text-sm">
              Log in to your StudyBuddy account to manage applications
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-md bg-brand-alert/10 border border-brand-alert/30 text-brand-alert font-satoshi text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <GlassInput
              label="User ID / Email"
              type="text"
              autoComplete="username"
              placeholder="e.g. Sadmin or student"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <GlassInput
              label="Password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <GlassButton
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              disabled={loading}
              className="mt-2"
            >
              {loading ? 'Logging in...' : 'Sign In'}
            </GlassButton>
          </form>

          {/* Quick Demo Credentials Box (Dev only) */}
          {import.meta.env.DEV && (
            <div className="mt-6 p-4 bg-brand-bgSubtle rounded-xl border border-brand-border space-y-2">
            <span className="font-jakarta font-bold text-xs text-brand-primary block uppercase tracking-wider">
              Quick Demo Accounts (Click to Fill):
            </span>
            <div className="grid grid-cols-2 gap-2 text-xs font-satoshi">
              <button
                type="button"
                onClick={() => setDemoCreds('Sadmin', 'sadmin123')}
                className="p-2 bg-brand-surface border border-brand-border rounded text-left hover:border-brand-primary transition-colors"
              >
                <div className="font-bold text-brand-text">Super Admin</div>
                <div className="text-[11px] text-brand-muted">Sadmin / sadmin123</div>
              </button>

              <button
                type="button"
                onClick={() => setDemoCreds('student', 'student123')}
                className="p-2 bg-brand-surface border border-brand-border rounded text-left hover:border-brand-primary transition-colors"
              >
                <div className="font-bold text-brand-text">Student</div>
                <div className="text-[11px] text-brand-muted">student / student123</div>
              </button>

              <button
                type="button"
                onClick={() => setDemoCreds('agent1', 'agent1123')}
                className="p-2 bg-brand-surface border border-brand-border rounded text-left hover:border-brand-primary transition-colors"
              >
                <div className="font-bold text-brand-text">Agent Partner 1</div>
                <div className="text-[11px] text-brand-muted">agent1 / agent1123</div>
              </button>

              <button
                type="button"
                onClick={() => setDemoCreds('agent2', 'agent2123')}
                className="p-2 bg-brand-surface border border-brand-border rounded text-left hover:border-brand-primary transition-colors"
              >
                <div className="font-bold text-brand-text">Agent Partner 2</div>
                <div className="text-[11px] text-brand-muted">agent2 / agent2123</div>
              </button>
            </div>
          </div>
          )}

          <div className="mt-6 pt-4 border-t border-brand-border text-center">
            <p className="font-satoshi text-sm text-brand-muted">
              Don't have an account yet?{' '}
              <Link to={ROUTES.REGISTER} className="font-jakarta font-bold text-brand-primary hover:underline">
                Create Account
              </Link>
            </p>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
