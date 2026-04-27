'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Shield, AlertTriangle, Users, Zap, ArrowRight, CheckCircle } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';

export default function HomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push(`/${user.role}/dashboard`);
    }
  }, [user, loading, router]);

  if (loading) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="spinner" style={{width:32,height:32}}></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white">
      {/* ── Nav ── */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 px-6 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-rose-500 flex items-center justify-center shadow-brand">
            <Shield size={16} className="text-white" strokeWidth={2.5}/>
          </div>
          <span className="font-bold text-slate-900 text-lg" style={{fontFamily:'Sora,sans-serif',letterSpacing:'-0.03em'}}>
            ResQNet
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/auth/login" className="btn-secondary btn-sm">Sign in</Link>
          <Link href="/auth/register" className="btn-primary btn-sm">Get Started</Link>
        </div>
      </nav>

      {/* ── Hero ── */}
      <main className="max-w-5xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-rose-50 border border-rose-200 rounded-full px-4 py-1.5 text-rose-600 text-sm font-semibold mb-8 animate-fadeUp">
          <span className="w-2 h-2 rounded-full bg-rose-500 pulse-brand"></span>
          Live disaster coordination platform
        </div>

        <h1 className="text-6xl font-extrabold text-slate-900 mb-6 leading-[1.08] tracking-tight animate-fadeUp animate-delay-1"
            style={{fontFamily:'Sora,sans-serif',letterSpacing:'-0.04em'}}>
          Report. Respond.<br/>
          <span className="gradient-text">Rescue Lives.</span>
        </h1>

        <p className="text-xl text-slate-500 mb-10 max-w-2xl mx-auto leading-relaxed animate-fadeUp animate-delay-2">
          ResQNet connects citizens with relief agencies and disaster officials in real-time — 
          powered by <strong className="text-slate-700">Gemini AI</strong> for fake detection and intelligent resource planning.
        </p>

        <div className="flex items-center justify-center gap-3 flex-wrap animate-fadeUp animate-delay-3">
          <Link href="/auth/register?role=citizen" className="btn-primary btn-lg gap-2.5">
            Report a Disaster <ArrowRight size={18}/>
          </Link>
          <Link href="/auth/register?role=agency" className="btn-secondary btn-lg">
            Join as Agency
          </Link>
        </div>

        {/* Trust bar */}
        <div className="flex items-center justify-center gap-6 mt-12 text-sm text-slate-400 animate-fadeUp animate-delay-4">
          {['AI-verified reports', 'Real-time alerts', 'Multi-agency coordination'].map(t => (
            <span key={t} className="flex items-center gap-1.5">
              <CheckCircle size={14} className="text-emerald-500"/> {t}
            </span>
          ))}
        </div>
      </main>

      {/* ── Features ── */}
      <section className="max-w-5xl mx-auto px-6 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              icon: '🤖',
              color: 'bg-violet-50 border-violet-100',
              iconBg: 'bg-violet-100 text-violet-600',
              title: 'Gemini AI Detection',
              desc: 'AI analyzes photos and descriptions to detect fake reports instantly, giving confidence scores and urgency ratings.',
            },
            {
              icon: '⚡',
              color: 'bg-amber-50 border-amber-100',
              iconBg: 'bg-amber-100 text-amber-600',
              title: 'Real-time Alerts',
              desc: 'DM officials broadcast emergency alerts — flood warnings, evacuations, all-clear signals — instantly to all users.',
            },
            {
              icon: '🏗️',
              color: 'bg-blue-50 border-blue-100',
              iconBg: 'bg-blue-100 text-blue-600',
              title: 'Resource Coordination',
              desc: 'Track vehicles, medical supplies, rescue teams across agencies. AI suggests deployment plans automatically.',
            },
          ].map((f, i) => (
            <div key={i} className={`card-hover ${f.color} animate-fadeUp`}
                 style={{animationDelay: `${0.1 * i}s`}}>
              <div className={`w-12 h-12 rounded-2xl ${f.iconBg} flex items-center justify-center text-2xl mb-4`}>
                {f.icon}
              </div>
              <h3 className="font-bold text-slate-900 text-lg mb-2" style={{fontFamily:'Sora,sans-serif'}}>
                {f.title}
              </h3>
              <p className="text-slate-500 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Roles ── */}
      <section className="bg-slate-50 border-y border-slate-100 py-16">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-slate-900 mb-2" style={{fontFamily:'Sora,sans-serif',letterSpacing:'-0.03em'}}>
            Three roles, one platform
          </h2>
          <p className="text-slate-500 mb-10">Everyone plays a part in disaster relief</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { role: 'Citizen', emoji: '🏠', color: 'border-t-4 border-emerald-400', desc: 'Submit reports, upload photos, track status, receive alerts', link: '/auth/register?role=citizen', btnClass: 'btn-secondary' },
              { role: 'Agency',  emoji: '🚒', color: 'border-t-4 border-blue-400',    desc: 'Manage assigned reports, update resources, use AI tools',   link: '/auth/register?role=agency',  btnClass: 'btn-secondary' },
              { role: 'DM Official', emoji: '🏛️', color: 'border-t-4 border-rose-400', desc: 'Full control — verify, assign agencies, broadcast alerts, AI command center', link: '/auth/register?role=dm', btnClass: 'btn-primary' },
            ].map(r => (
              <div key={r.role} className={`card ${r.color} text-left`}>
                <div className="text-3xl mb-3">{r.emoji}</div>
                <h3 className="font-bold text-slate-900 mb-1" style={{fontFamily:'Sora,sans-serif'}}>{r.role}</h3>
                <p className="text-slate-500 text-sm mb-4 leading-relaxed">{r.desc}</p>
                <Link href={r.link} className={`${r.btnClass} btn-sm w-full justify-center`}>
                  Register as {r.role} <ArrowRight size={14}/>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="text-center py-8 text-slate-400 text-sm">
        Built for India's disaster relief coordination · ResQNet 2025
      </footer>
    </div>
  );
}
