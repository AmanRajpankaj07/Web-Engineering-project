'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Shield, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(form.email, form.password);
      toast.success(`Welcome back, ${data.user.name.split(' ')[0]}! 👋`);
      router.push(`/${data.user.role}/dashboard`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-2/5 bg-rose-500 p-10 text-white"
           style={{background:'linear-gradient(145deg,#f43f5e 0%,#be123c 100%)'}}>
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
            <Shield size={16} className="text-white" strokeWidth={2.5}/>
          </div>
          <span className="font-bold text-xl" style={{fontFamily:'Sora,sans-serif'}}>ResQNet</span>
        </div>
        <div>
          <p className="text-5xl font-extrabold leading-tight mb-4" style={{fontFamily:'Sora,sans-serif',letterSpacing:'-0.03em'}}>
            Coordinating relief,<br/>saving lives.
          </p>
          <p className="text-white/70 text-lg leading-relaxed">
            India's most advanced disaster management platform — powered by AI, built for speed.
          </p>
        </div>
        <div className="flex gap-4">
          {['500+ Reports', '50+ Agencies', 'AI Verified'].map(s => (
            <div key={s} className="bg-white/10 rounded-xl px-4 py-2">
              <p className="font-semibold text-sm">{s}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md animate-fadeUp">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-xl bg-rose-500 flex items-center justify-center">
              <Shield size={16} className="text-white" strokeWidth={2.5}/>
            </div>
            <span className="font-bold text-slate-900 text-lg" style={{fontFamily:'Sora,sans-serif'}}>ResQNet</span>
          </div>

          <h1 className="text-3xl font-bold text-slate-900 mb-1" style={{fontFamily:'Sora,sans-serif',letterSpacing:'-0.03em'}}>
            Welcome back
          </h1>
          <p className="text-slate-500 mb-8">Sign in to your account to continue</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Email address</label>
              <input type="email" className="input" placeholder="you@example.com"
                value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input type={showPwd ? 'text' : 'password'} className="input pr-12"
                  placeholder="Enter your password"
                  value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required />
                <button type="button" onClick={() => setShowPwd(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 transition-colors">
                  {showPwd ? <EyeOff size={17}/> : <Eye size={17}/>}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="btn-primary w-full py-3 text-base rounded-xl mt-2"
              style={{height:50}}>
              {loading
                ? <span className="spinner" style={{borderTopColor:'white'}}></span>
                : <><span>Sign In</span><ArrowRight size={18}/></>}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            Don't have an account?{' '}
            <Link href="/auth/register" className="text-rose-500 font-semibold hover:text-rose-600">
              Create one free
            </Link>
          </p>

          <div className="mt-8 p-4 bg-slate-100 rounded-2xl text-sm text-slate-500">
            <p className="font-semibold text-slate-700 mb-2">Demo accounts</p>
            <p>Register first with Citizen, Agency or DM role to test the platform.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
