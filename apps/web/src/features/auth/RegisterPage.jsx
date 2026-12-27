import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Barcode, MonoTag, Reveal } from '../../components/ui/DepartureAtoms';
import { axiosClient } from '../../lib/axiosClient';
import { tokenStorage } from '../../lib/tokenStorage';
import { ROUTES, getDashboardRoute } from '../../lib/routes';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [role, setRole] = useState('student');
  const [fullName, setFullName] = useState('');
  const [agencyName, setAgencyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [pendingMessage, setPendingMessage] = useState('');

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
    setPendingMessage('');

    try {
      const payload = {
        role,
        email,
        phone,
        password,
        ...(role === 'student' ? { fullName } : { agencyName }),
      };

      const res = await axiosClient.post('/auth/register', payload);
      const { accessToken, refreshToken, user, pendingApproval } = res.data.data;

      // Agent registrations require Super Admin approval before login token is issued
      if (pendingApproval || !accessToken) {
        setPendingMessage(
          res.data.message ||
            'Your agent partner account has been submitted and is pending Super Admin verification.'
        );
        return;
      }

      tokenStorage.setAccessToken(accessToken);
      if (refreshToken) tokenStorage.setRefreshToken(refreshToken);
      tokenStorage.setUser(user);

      navigate(getDashboardRoute(user.role));
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please check your details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[calc(100vh-112px)] bg-paper text-ink">
      {/* Left — Dark Boarding Counter Panel */}
      <div className="relative bg-ink text-paper overflow-hidden meridians noise hidden lg:flex flex-col justify-between p-12">
        <div className="absolute -bottom-24 -right-24 w-[420px] h-[420px] rounded-full bg-brand-primary/30 blur-[120px]" />
        <div className="relative">
          <MonoTag className="text-amber">
            <span className="inline-block w-8 h-px bg-current align-middle mr-3 -mt-0.5" />
            New passenger check-in
          </MonoTag>
          <h1 className="font-display font-semibold text-[clamp(2.2rem,3.6vw,3.2rem)] leading-[1.06] tracking-tight mt-4 max-w-md">
            Start your <em className="italic text-amber">global degree</em> with zero agency markup.
          </h1>
          <p className="mt-5 text-[14.5px] text-paper/65 leading-relaxed max-w-sm">
            Compare 75+ verified universities across 7 countries in BDT, check instant eligibility, and track every stage live.
          </p>
        </div>

        <div className="relative space-y-2.5 max-w-md">
          {[
            { k: '01', t: 'Create your student or agent profile in 2 mins', s: 'FREE' },
            { k: '02', t: 'Upload academic transcripts & IELTS once', s: 'VERIFIED' },
            { k: '03', t: 'Receive offer letters directly in your portal', s: 'DIRECT' },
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
        </div>
      </div>

      {/* Right — Registration Ticket */}
      <div className="flex items-center justify-center p-6 sm:p-12 bg-paper relative overflow-hidden">
        <div className="absolute inset-0 dotmap-light opacity-30" />
        <Reveal className="relative w-full max-w-md">
          <div className="bg-paper border-2 border-ink rounded-[16px] shadow-hard p-7 sm:p-9">
            <div className="flex items-center justify-between">
              <MonoTag className="text-brand-primary">Check-in · 2 minutes</MonoTag>
              <Barcode className="h-4 w-16 text-ink/40" bars={14} />
            </div>
            <h2 className="font-display font-semibold text-[2rem] leading-tight tracking-tight mt-3">
              Create your <em className="italic text-brand-primary">free account</em>
            </h2>

            {/* Role Selector Tabs */}
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              {[
                { key: 'student', label: '🎓 Student', hint: 'Track offers & visa' },
                { key: 'agent', label: '🏢 Agent Partner', hint: 'Student pipeline' },
              ].map((r) => (
                <button
                  key={r.key}
                  type="button"
                  onClick={() => setRole(r.key)}
                  className={`rounded-[9px] border p-3 text-left transition-all cursor-pointer ${
                    role === r.key
                      ? 'border-ink bg-amber/20 shadow-hard'
                      : 'border-ink/20 hover:border-ink/50'
                  }`}
                >
                  <span className="block font-bold text-[12.5px] text-ink">{r.label}</span>
                  <span className="block font-mono text-[8.5px] tracking-[0.1em] uppercase text-ink-faint mt-1">
                    {r.hint}
                  </span>
                </button>
              ))}
            </div>

            {error && (
              <div className="mt-5 p-3.5 rounded-[9px] bg-stampred/10 border border-stampred/30 text-stampred text-[13px] font-semibold">
                {error}
              </div>
            )}

            {pendingMessage && (
              <div className="mt-5 p-4 rounded-[9px] bg-stamp/10 border border-stamp/35 text-stamp text-[13px] space-y-2">
                <p className="font-bold">Registration Submitted</p>
                <p>{pendingMessage}</p>
                <Link to={ROUTES.LOGIN} className="inline-block font-bold text-brand-primary hover:underline">
                  Return to Sign In →
                </Link>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
              {role === 'student' ? (
                <label className="block">
                  <span className="font-mono text-[9.5px] tracking-[0.22em] uppercase text-ink-faint">
                    Full Name
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Tanvir Ahmed"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="mt-1 w-full h-11 bg-paper-warm border border-ink/20 rounded-[9px] px-4 text-[13.5px] font-semibold outline-none focus:border-ink focus:ring-2 focus:ring-amber/50 transition placeholder:text-ink-faint placeholder:font-normal"
                  />
                </label>
              ) : (
                <label className="block">
                  <span className="font-mono text-[9.5px] tracking-[0.22em] uppercase text-ink-faint">
                    Agency / Company Name
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Global Education BD"
                    value={agencyName}
                    onChange={(e) => setAgencyName(e.target.value)}
                    className="mt-1 w-full h-11 bg-paper-warm border border-ink/20 rounded-[9px] px-4 text-[13.5px] font-semibold outline-none focus:border-ink focus:ring-2 focus:ring-amber/50 transition placeholder:text-ink-faint placeholder:font-normal"
                  />
                </label>
              )}

              <label className="block">
                <span className="font-mono text-[9.5px] tracking-[0.22em] uppercase text-ink-faint">
                  Email Address
                </span>
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full h-11 bg-paper-warm border border-ink/20 rounded-[9px] px-4 text-[13.5px] font-semibold outline-none focus:border-ink focus:ring-2 focus:ring-amber/50 transition placeholder:text-ink-faint placeholder:font-normal"
                />
              </label>

              <label className="block">
                <span className="font-mono text-[9.5px] tracking-[0.22em] uppercase text-ink-faint">
                  Phone Number
                </span>
                <input
                  type="tel"
                  placeholder="+880 1712 345678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 w-full h-11 bg-paper-warm border border-ink/20 rounded-[9px] px-4 text-[13.5px] font-semibold outline-none focus:border-ink focus:ring-2 focus:ring-amber/50 transition placeholder:text-ink-faint placeholder:font-normal"
                />
              </label>

              <label className="block">
                <span className="font-mono text-[9.5px] tracking-[0.22em] uppercase text-ink-faint">
                  Password
                </span>
                <input
                  type="password"
                  required
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 w-full h-11 bg-paper-warm border border-ink/20 rounded-[9px] px-4 text-[13.5px] font-semibold outline-none focus:border-ink focus:ring-2 focus:ring-amber/50 transition placeholder:text-ink-faint placeholder:font-normal"
                />
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 mt-2 bg-amber text-ink border border-ink rounded-[9px] font-bold text-[14.5px] shadow-hard hover:shadow-none hover:-translate-y-[1px] active:translate-x-[2px] active:translate-y-[2px] transition-all cursor-pointer disabled:opacity-60"
              >
                {loading
                  ? 'Creating Account…'
                  : role === 'student'
                  ? 'Create Student Account →'
                  : 'Register Agent Agency →'}
              </button>
            </form>

            <p className="mt-5 text-center text-[12.5px] text-ink-soft">
              Already have an account?{' '}
              <Link to={ROUTES.LOGIN} className="font-bold text-brand-primary hover:underline">
                Sign in here
              </Link>
            </p>
            <p className="mt-4 pt-4 border-t border-dashed border-ink/20 text-center font-mono text-[9px] tracking-[0.18em] uppercase text-ink-faint">
              Free forever for students · No agent fee · BDT transparency
            </p>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
