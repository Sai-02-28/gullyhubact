'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/store/auth';
import { Mail, Lock, Eye, EyeOff, ArrowRight, CheckCircle2, Shield } from 'lucide-react';
import Link from 'next/link';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('admin@gullyhub.com');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const imgs = ['/hero-parts.jpg', '/hero-laser.jpg', '/hero-sparks.jpg', '/mfg-grow.jpg'];
  const [imgIdx, setImgIdx] = useState(0);
  useEffect(() => { const t = setInterval(() => setImgIdx(i => (i + 1) % imgs.length), 3000); return () => clearInterval(t); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await login(email, password);
      setShowSuccess(true);
      setTimeout(() => router.replace('/admin/dashboard'), 1800);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Invalid email or password');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex" style={{ background: '#F0F4FA' }}>
      {/* Success Popup */}
      {showSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(11,29,58,.5)', backdropFilter: 'blur(4px)' }}>
          <div className="bg-white rounded-2xl p-10 text-center" style={{ boxShadow: '0 20px 60px rgba(11,29,58,.3)', animation: 'modalIn .3s ease' }}>
            <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: '#EDFAF4' }}>
              <CheckCircle2 className="w-9 h-9 text-green-600" />
            </div>
            <h2 className="text-xl font-bold mb-2" style={{ color: '#0B1D3A' }}>Login Successful! 🎉</h2>
            <p className="text-sm" style={{ color: '#9AA3B5' }}>Welcome back! Redirecting to dashboard...</p>
          </div>
        </div>
      )}

      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 p-12 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg,#0B1D3A 0%,#1A3157 60%,#243B55 100%)' }}>
        <div className="absolute inset-0 bg-dots opacity-20" />

        {/* Floating images */}
        <div className="absolute right-6 top-16 w-40 h-28 rounded-2xl overflow-hidden float"
          style={{ border: '2px solid rgba(245,166,35,.3)', boxShadow: '0 8px 32px rgba(0,0,0,.4)' }}>
          <img src={imgs[imgIdx]} alt="" className="w-full h-full object-cover transition-opacity duration-500" />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg,rgba(245,166,35,.2),transparent)' }} />
        </div>
        <div className="absolute right-20 top-52 w-32 h-24 rounded-2xl overflow-hidden float-delay"
          style={{ border: '2px solid rgba(255,255,255,.15)', boxShadow: '0 8px 32px rgba(0,0,0,.4)' }}>
          <img src={imgs[(imgIdx + 1) % imgs.length]} alt="" className="w-full h-full object-cover transition-opacity duration-500" />
        </div>
        <div className="absolute right-2 top-80 w-28 h-20 rounded-xl overflow-hidden float-slow"
          style={{ border: '2px solid rgba(0,188,212,.3)', boxShadow: '0 8px 32px rgba(0,0,0,.4)' }}>
          <img src={imgs[(imgIdx + 2) % imgs.length]} alt="" className="w-full h-full object-cover transition-opacity duration-500" />
        </div>

        <div className="relative z-10">
          <Link href="/" className="flex items-center gap-2.5 mb-12">
            <img src="/logo.jpg" alt="GullyHub" className="w-10 h-10 rounded-xl" style={{ objectFit: 'contain' }} />
            <div>
              <p className="font-bold text-white text-lg leading-tight">GullyHub</p>
              <p className="text-xs font-bold" style={{ color: '#F5A623' }}>Manufacturing Marketplace</p>
            </div>
          </Link>
          <h2 className="text-4xl font-black text-white mb-4 leading-tight">
            India's Most Trusted<br /><span style={{ color: '#F5A623' }}>B2B Manufacturing</span><br />Platform
          </h2>
          <p className="text-base leading-relaxed mb-8" style={{ color: 'rgba(255,255,255,.6)' }}>
            Connect with 5,000+ verified manufacturers. Get quotes within 24 hours.
          </p>
          <div className="space-y-3">
            {['5,000+ Verified Manufacturers', '20,000+ RFQs Processed Monthly', '100+ Manufacturing Categories', 'Nationwide Coverage Across India'].map(f => (
              <div key={f} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: '#F5A623' }}>
                  <span className="text-xs font-black" style={{ color: '#0B1D3A' }}>✓</span>
                </div>
                <span className="text-sm" style={{ color: 'rgba(255,255,255,.75)' }}>{f}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom image */}
        <div className="relative z-10 float-slow">
          <img src="/mfg-grow.jpg" alt="Manufacturing" className="w-full rounded-xl opacity-50" style={{ objectFit: 'cover', height: '150px' }} />
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-2.5 mb-8">
            <img src="/logo.jpg" alt="GullyHub" className="w-9 h-9 rounded-xl" style={{ objectFit: 'contain' }} />
            <span className="font-bold text-lg" style={{ color: '#0B1D3A' }}>GullyHub</span>
          </div>

          <div className="bg-white rounded-2xl p-8" style={{ boxShadow: '0 8px 32px rgba(11,29,58,.12)' }}>
            <div className="mb-6">
              <h1 className="text-2xl font-bold mb-1" style={{ color: '#0B1D3A' }}>Welcome back</h1>
              <p className="text-sm" style={{ color: '#9AA3B5' }}>Sign in to your GullyHub account</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="lbl">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: '#9AA3B5' }} />
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                    className="inp pl-10" placeholder="admin@gullyhub.com" required />
                </div>
              </div>
              <div>
                <label className="lbl">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: '#9AA3B5' }} />
                  <input type={showPw ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                    className="inp pl-10 pr-10" placeholder="••••••••" required />
                  <button type="button" onClick={() => setShowPw(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors" style={{ color: '#9AA3B5' }}>
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 p-3 rounded-lg text-sm"
                  style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626' }}>
                  <Shield className="w-4 h-4 flex-shrink-0" />{error}
                </div>
              )}

              <button type="submit" disabled={loading} className="btn btn-primary w-full" style={{ padding: '13px', fontSize: '15px' }}>
                {loading
                  ? <><div className="w-4 h-4 rounded-full animate-spin flex-shrink-0" style={{ border: '2px solid rgba(11,29,58,.2)', borderTopColor: '#0B1D3A' }} />Signing in...</>
                  : <>Sign In <ArrowRight className="w-4 h-4" /></>}
              </button>
            </form>

            <div className="mt-5 pt-4" style={{ borderTop: '1px solid #EEF1F6' }}>
              <p className="text-xs font-semibold text-center mb-2" style={{ color: '#9AA3B5' }}>Quick Access Demo</p>
              <div className="grid grid-cols-2 gap-2">
                {[{ role: 'Admin', email: 'admin@gullyhub.com' }, { role: 'Buyer', email: 'rohit@techcorp.com' }].map(c => (
                  <button key={c.role} onClick={() => { setEmail(c.email); setPassword('password123'); }}
                    className="p-2 rounded-lg text-left transition-all hover:border-orange-400"
                    style={{ border: '1.5px solid #EEF1F6', background: '#F8F9FC' }}>
                    <p className="text-xs font-bold" style={{ color: '#0B1D3A' }}>{c.role}</p>
                    <p className="text-xs" style={{ color: '#9AA3B5', fontSize: '10px' }}>{c.email}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <p className="text-center text-xs mt-4">
            <Link href="/" className="font-bold transition-colors hover:underline" style={{ color: '#F5A623' }}>← Back to GullyHub</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
