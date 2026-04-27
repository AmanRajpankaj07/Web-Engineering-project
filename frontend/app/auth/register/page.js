'use client';
import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Shield, ArrowRight, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';

const ROLES = [
  { id: 'citizen', label: 'Citizen',     emoji: '🏠', desc: 'Report disasters, track status, receive alerts' },
  { id: 'agency',  label: 'Agency',      emoji: '🚒', desc: 'Respond to reports, manage resources' },
  { id: 'dm',      label: 'DM Official', emoji: '🏛️', desc: 'Full platform control & coordination' },
];

function RegisterForm() {
  const { register } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultRole = searchParams.get('role') || 'citizen';

  const [form, setForm] = useState({
    name: '', email: '', password: '', role: defaultRole,
    phone: '', agencyName: '', agencyType: 'fire',
    city: '', state: '',
  });
  const [loading, setLoading] = useState(false);
  const upd = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    if (form.role === 'agency' && !form.agencyName) { toast.error('Agency name is required'); return; }
    setLoading(true);
    try {
      const payload = {
        name: form.name, email: form.email, password: form.password,
        role: form.role, phone: form.phone,
        location: { city: form.city, state: form.state },
        ...(form.role === 'agency' && { agencyName: form.agencyName, agencyType: form.agencyType }),
      };
      const data = await register(payload);
      toast.success('Account created! Welcome 🎉');
      router.push(`/${data.user.role}/dashboard`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-start justify-center p-6 py-10">
      <div className="w-full max-w-lg animate-fadeUp">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 mb-8">
          <div className="w-8 h-8 rounded-xl bg-rose-500 flex items-center justify-center">
            <Shield size={16} className="text-white" strokeWidth={2.5}/>
          </div>
          <span className="font-bold text-slate-900 text-lg" style={{fontFamily:'Sora,sans-serif'}}>ResQNet</span>
        </Link>

        <h1 className="text-3xl font-bold text-slate-900 mb-1" style={{fontFamily:'Sora,sans-serif',letterSpacing:'-0.03em'}}>
          Create your account
        </h1>
        <p className="text-slate-500 mb-8">Join the disaster management network</p>

        {/* Role selector */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {ROLES.map(r => (
            <button key={r.id} type="button" onClick={() => upd('role', r.id)}
              className={`p-3 rounded-2xl border-2 text-left transition-all duration-150 ${
                form.role === r.id
                  ? 'border-rose-400 bg-rose-50'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}>
              <div className="text-xl mb-1">{r.emoji}</div>
              <p className={`text-xs font-bold ${form.role === r.id ? 'text-rose-700' : 'text-slate-700'}`}
                 style={{fontFamily:'Sora,sans-serif'}}>{r.label}</p>
              <p className="text-xs text-slate-400 mt-0.5 leading-tight">{r.desc}</p>
            </button>
          ))}
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="label">Full Name *</label>
                <input className="input" placeholder="Your full name"
                  value={form.name} onChange={e => upd('name', e.target.value)} required />
              </div>
              <div className="col-span-2">
                <label className="label">Email Address *</label>
                <input type="email" className="input" placeholder="you@example.com"
                  value={form.email} onChange={e => upd('email', e.target.value)} required />
              </div>
              <div>
                <label className="label">Password *</label>
                <input type="password" className="input" placeholder="Min 6 characters"
                  value={form.password} onChange={e => upd('password', e.target.value)} required />
              </div>
              <div>
                <label className="label">Phone</label>
                <input className="input" placeholder="+91 XXXXX XXXXX"
                  value={form.phone} onChange={e => upd('phone', e.target.value)} />
              </div>

              {form.role === 'agency' && <>
                <div className="col-span-2">
                  <label className="label">Agency Name *</label>
                  <input className="input" placeholder="Official agency name"
                    value={form.agencyName} onChange={e => upd('agencyName', e.target.value)} />
                </div>
                <div className="col-span-2">
                  <label className="label">Agency Type *</label>
                  <select className="select" value={form.agencyType} onChange={e => upd('agencyType', e.target.value)}>
                    {['fire','police','medical','ngo','government','other'].map(t => (
                      <option key={t} value={t}>{t.charAt(0).toUpperCase()+t.slice(1)}</option>
                    ))}
                  </select>
                </div>
              </>}

              <div>
                <label className="label">City</label>
                <input className="input" placeholder="Your city"
                  value={form.city} onChange={e => upd('city', e.target.value)} />
              </div>
              <div>
                <label className="label">State</label>
                <input className="input" placeholder="State"
                  value={form.state} onChange={e => upd('state', e.target.value)} />
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="btn-primary w-full py-3 text-base rounded-xl mt-2"
              style={{height:50}}>
              {loading
                ? <span className="spinner" style={{borderTopColor:'white'}}></span>
                : <><span>Create Account</span><ArrowRight size={18}/></>}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-slate-500 mt-5">
          Already have an account?{' '}
          <Link href="/auth/login" className="text-rose-500 font-semibold hover:text-rose-600">Sign in</Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50 flex items-center justify-center"><div className="spinner" style={{width:32,height:32}}></div></div>}>
      <RegisterForm />
    </Suspense>
  );
}
