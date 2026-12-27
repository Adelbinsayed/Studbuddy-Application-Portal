import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Barcode, MonoTag, Reveal } from '../../components/ui/DepartureAtoms';
import { axiosClient } from '../../lib/axiosClient';
import { tokenStorage } from '../../lib/tokenStorage';
import { ROUTES, getDashboardRoute } from '../../lib/routes';

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Redirect already authenticated users directly to their role dashboard
  const existingUser = tokenStorage.getUser();
  const existingToken = tokenStorage.getAccessToken();
  useEffect(() => {
    if (existingUser && existingToken) {
      navigate(getDashboardRoute(existingUser.role), { replace: true });
    }
  }, [existingUser, existingToken, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await axiosClient.post('/auth/login', { email, password });
      const { accessToken, refreshToken, user } = res.data.data;

      tokenStorage.setAccessToken(accessToken);
      if (refreshToken) tokenStorage.setRefreshToken(refreshToken);
      tokenStorage.setUser(user);

      navigate(getDashboardRoute(user.role));
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Demo quick-login buttons only visible in local development
  const fillDemo = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[calc(100vh-112px)] bg-paper text-ink">
      {/* Left — Dark Boarding Counter Panel */}
      <div className="relative bg-ink text-paper overflow-hidden meridians noise hidden lg:flex flex-col justify-between p-12">
        <div className="absolute -bottom-24 -right-24 w-[420px] h-[420px] rounded-full bg-brand-primary/30 blur-[120px]" />
        <div className="relative">
          <MonoTag className="text-amber">
            <span className="inline-block w-8 h-px bg-current align-middle mr-3 -mt-0.5" />
            Member check-in
          </MonoTag>
          <h1 className="font-display font-semibold text-[clamp(2.2rem,3.6vw,3.2rem)] leading-[1.06] tracking-tight mt-4 max-w-md">
            One account. <em className="italic text-amber">Every counter</em> of the gateway.
          </h1>
          <p className="mt-5 text-[14.5px] text-paper/65 leading-relaxed max-w-sm">
            Students, partner consultancies and university admissions teams share one verified data layer.
          </p>
        </div>

        <div className="relative space-y-2.5 max-w-md">
          {[
            { k: 'STU', t: 'Offer letters & visa checklists', s: 'BOARDING' },
            { k: 'AGT', t: 'Commission-transparent pipeline', s: 'ON TIME' },
            { k: 'UNI', t: 'Document review & offers desk', s: 'ON TIME' },
            { k: 'ADM', t: 'Compliance & application forwarding', s: 'ON TIME' },
          ].map((r) => (
            <div
              key={r.k}
              className="flex items-center gap-4 bg-paper/[0.05] border border-paper/12 rounded-[10px] px-4 py-3"
            >
              <span className="font-mono font-semibold text-[12px] text-amber">{r.k}</span>
              <span className="text-[12.5px] text-paper/80 flex-1">{r.t}</span>
              <span className="font-mono text-[9px] tracking-[0.16em] text-amber border border-amber/40 bg-amber/10 rounded-[4px] px-1.5 py-0.5">
                {r.s}
              </span>
            </div>
          ))}
          <p className="font-mono text-[9.5px] tracking-[0.22em] uppercase text-paper/35 pt-2">
            DAC · Dhaka ⇄ 7 countries · 75+ universities
          </p>
        </div>
      </div>

      {/* Right — Sign In Ticket */}
      <div className="flex items-center justify-center p-6 sm:p-12 bg-paper relative overflow-hidden">
        <div className="absolute inset-0 dotmap-light opacity-30" />
        <Reveal className="relative w-full max-w-md">
          <div className="bg-paper border-2 border-ink rounded-[16px] shadow-hard p-7 sm:p-9">
            <div className="flex items-center justify-between">
              <MonoTag className="text-brand-primary">Check-in · Sign in</MonoTag>
              <Barcode className="h-4 w-16 text-ink/40" bars={14} />
            </div>
            <h2 className="font-display font-semibold text-[2rem] leading-tight tracking-tight mt-3">
              Welcome <em className="italic text-brand-primary">back aboard</em>
            </h2>
            <p className="text-[13px] text-ink-soft mt-1">
              Sign in to manage your study abroad applications.
            </p>

            {error && (
              <div className="mt-5 p-3.5 rounded-[9px] bg-stampred/10 border border-stampred/30 text-stampred text-[13px] font-semibold">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <label className="block">
                <span className="font-mono text-[9.5px] tracking-[0.22em] uppercase text-ink-faint">
                  Email address
                </span>
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 w-full h-12 bg-paper-warm border border-ink/20 rounded-[9px] px-4 text-[14px] font-semibold outline-none focus:border-ink focus:ring-2 focus:ring-amber/50 transition placeholder:text-ink-faint placeholder:font-normal"
                />
              </label>

              <label className="block">
                <span className="font-mono text-[9.5px] tracking-[0.22em] uppercase text-ink-faint">
                  Password
                </span>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1.5 w-full h-12 bg-paper-warm border border-ink/20 rounded-[9px] px-4 text-[14px] font-semibold outline-none focus:border-ink focus:ring-2 focus:ring-amber/50 transition placeholder:text-ink-faint placeholder:font-normal"
                />
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 bg-amber text-ink border border-ink rounded-[9px] font-bold text-[14.5px] shadow-hard hover:shadow-none hover:-translate-y-[1px] active:translate-x-[2px] active:translate-y-[2px] transition-all cursor-pointer disabled:opacity-60"
              >
                {loading ? 'Signing In…' : 'Sign In →'}
              </button>
            </form>

            {/* Quick Demo Accounts (Development Only) */}
            {import.meta.env.DEV && (
              <div className="mt-6 pt-5 border-t border-dashed border-ink/20">
                <p className="font-mono text-[9.5px] tracking-[0.2em] uppercase text-ink-faint text-center mb-3">
                  Dev Quick Demo Accounts
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => fillDemo('student@studybuddy.com', 'student123')}
                    className="p-2 rounded-[7px] bg-paper-warm border border-ink/20 text-left hover:border-ink cursor-pointer transition-colors"
                  >
                    <div className="font-mono text-[11px] font-bold text-ink">🎓 Student</div>
                    <div className="font-mono text-[9.5px] text-ink-faint truncate">student@studybuddy.com</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemo('agent1@studybuddy.com', 'agent1123')}
                    className="p-2 rounded-[7px] bg-paper-warm border border-ink/20 text-left hover:border-ink cursor-pointer transition-colors"
                  >
                    <div className="font-mono text-[11px] font-bold text-ink">🏢 Agent</div>
                    <div className="font-mono text-[9.5px] text-ink-faint truncate">agent1@studybuddy.com</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemo('university@studybuddy.com', 'university123')}
                    className="p-2 rounded-[7px] bg-paper-warm border border-ink/20 text-left hover:border-ink cursor-pointer transition-colors"
                  >
                    <div className="font-mono text-[11px] font-bold text-ink">🏛️ University</div>
                    <div className="font-mono text-[9.5px] text-ink-faint truncate">university@studybuddy.com</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemo('sadmin@studybuddy.com', 'sadmin123')}
                    className="p-2 rounded-[7px] bg-paper-warm border border-ink/20 text-left hover:border-ink cursor-pointer transition-colors"
                  >
                    <div className="font-mono text-[11px] font-bold text-ink">🛡️ Super Admin</div>
                    <div className="font-mono text-[9.5px] text-ink-faint truncate">sadmin@studybuddy.com</div>
                  </button>
                </div>
              </div>
            )}

            <p className="mt-5 text-center text-[12.5px] text-ink-soft">
              New to StudyBuddy?{' '}
              <Link to={ROUTES.REGISTER} className="font-bold text-brand-primary hover:underline">
                Create a free account
              </Link>
            </p>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
