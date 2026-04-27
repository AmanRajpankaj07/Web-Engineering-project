'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/AuthContext';
import Navbar from '@/components/Navbar';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { LayoutDashboard, FileText, Package, Bell, Users, Brain, ArrowRight, AlertTriangle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { formatDistanceToNow } from 'date-fns';

const NAV = [
  { href:'/dm/dashboard', label:'Dashboard', icon:LayoutDashboard },
  { href:'/dm/reports',   label:'Reports',   icon:FileText },
  { href:'/dm/alerts',    label:'Alerts',    icon:Bell },
  { href:'/dm/users',     label:'Users',     icon:Users },
  { href:'/dm/resources', label:'Resources', icon:Package },
  { href:'/dm/ai',        label:'AI Center', icon:Brain },
];

const PIE_COLORS = ['#f59e0b','#8b5cf6','#10b981','#94a3b8'];
const D_EMOJI = { flood:'🌊',fire:'🔥',earthquake:'🌍',cyclone:'🌀',landslide:'⛰️',accident:'🚗',medical:'🏥',other:'⚠️' };

export default function DMDashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState(null);
  const [reports, setReports] = useState([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!loading && !user) router.push('/auth/login');
    if (!loading && user && user.role !== 'dm') router.push(`/${user.role}/dashboard`);
  }, [user, loading]);

  useEffect(() => {
    if (!user) return;
    Promise.all([api.get('/reports/stats/overview'), api.get('/reports?limit=8')])
      .then(([s, r]) => { setStats(s.data.stats); setReports(r.data.reports||[]); })
      .catch(() => toast.error('Failed to load'))
      .finally(() => setFetching(false));
  }, [user]);

  if (loading||fetching) return <div className="min-h-screen bg-slate-50 flex items-center justify-center"><div className="spinner" style={{width:32,height:32}}></div></div>;

  const pieData = [
    { name:'Pending',  value: stats?.pending||0 },
    { name:'Active',   value: stats?.inProgress||0 },
    { name:'Resolved', value: stats?.resolved||0 },
    { name:'Fake',     value: stats?.fake||0 },
  ].filter(d=>d.value>0);

  const barData = (stats?.byType||[]).map(t => ({ type: t._id?.slice(0,4), count: t.count }));

  const statCards = [
    { label:'Total Reports', val:stats?.total||0,      color:'text-slate-800',    bg:'bg-slate-100',    icon:'📊' },
    { label:'Pending',       val:stats?.pending||0,    color:'text-amber-700',    bg:'bg-amber-50',     icon:'⏳' },
    { label:'Active',        val:stats?.inProgress||0, color:'text-violet-700',   bg:'bg-violet-50',    icon:'⚡' },
    { label:'Resolved',      val:stats?.resolved||0,   color:'text-emerald-700',  bg:'bg-emerald-50',   icon:'✅' },
    { label:'Fake Reports',  val:stats?.fake||0,        color:'text-slate-500',    bg:'bg-slate-100',    icon:'🚫' },
    { label:'Critical',      val:stats?.critical||0,   color:'text-red-700',      bg:'bg-red-50',       icon:'🚨' },
  ];

  const STATUS_CLS = { pending:'status-pending', in_progress:'status-in_progress', resolved:'status-resolved', verified:'status-verified', fake:'status-fake' };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar links={NAV}/>
      <main className="max-w-7xl mx-auto px-5 py-7">
        <div className="flex items-start justify-between mb-7 animate-fadeUp">
          <div>
            <h1 className="page-title">DM Control Center</h1>
            <p className="page-subtitle">Welcome, {user?.name} — Real-time overview</p>
          </div>
          {stats?.critical>0 && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-xl text-sm font-semibold">
              <AlertTriangle size={16}/>
              {stats.critical} Critical {stats.critical===1?'Report':'Reports'}
            </div>
          )}
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-7">
          {statCards.map((s,i) => (
            <div key={i} className="card animate-fadeUp" style={{animationDelay:`${0.05*i}s`}}>
              <div className={`w-9 h-9 ${s.bg} rounded-xl flex items-center justify-center text-lg mb-2`}>{s.icon}</div>
              <p className={`text-2xl font-bold ${s.color}`} style={{fontFamily:'Sora,sans-serif'}}>{s.val}</p>
              <p className="text-xs text-slate-500 font-medium mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-7">
          <div className="card animate-fadeUp animate-delay-2">
            <h3 className="font-bold text-slate-900 mb-4" style={{fontFamily:'Sora,sans-serif'}}>Status Distribution</h3>
            {pieData.length>0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" paddingAngle={3}>
                    {pieData.map((_,i) => <Cell key={i} fill={PIE_COLORS[i]} strokeWidth={0}/>)}
                  </Pie>
                  <Tooltip contentStyle={{background:'#fff',border:'1px solid #e2e8f0',borderRadius:'12px',fontSize:13,fontFamily:'DM Sans'}}/>
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{fontSize:12,fontFamily:'DM Sans'}}/>
                </PieChart>
              </ResponsiveContainer>
            ) : <p className="text-slate-400 text-center py-12 text-sm">No data yet</p>}
          </div>

          <div className="card animate-fadeUp animate-delay-3">
            <h3 className="font-bold text-slate-900 mb-4" style={{fontFamily:'Sora,sans-serif'}}>Reports by Type</h3>
            {barData.length>0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={barData} margin={{top:0,right:0,left:-20,bottom:0}}>
                  <XAxis dataKey="type" tick={{fill:'#94a3b8',fontSize:11,fontFamily:'DM Sans'}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fill:'#94a3b8',fontSize:11,fontFamily:'DM Sans'}} axisLine={false} tickLine={false}/>
                  <Tooltip contentStyle={{background:'#fff',border:'1px solid #e2e8f0',borderRadius:'12px',fontSize:13,fontFamily:'DM Sans'}}/>
                  <Bar dataKey="count" fill="#f43f5e" radius={[6,6,0,0]}/>
                </BarChart>
              </ResponsiveContainer>
            ) : <p className="text-slate-400 text-center py-12 text-sm">No data yet</p>}
          </div>
        </div>

        {/* Recent Reports */}
        <div className="card animate-fadeUp animate-delay-4">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-slate-900 text-lg" style={{fontFamily:'Sora,sans-serif'}}>Recent Reports</h2>
            <Link href="/dm/reports" className="btn-ghost btn-sm text-rose-500 hover:bg-rose-50">
              View all <ArrowRight size={14}/>
            </Link>
          </div>
          <div className="space-y-1">
            {reports.map(r => (
              <Link key={r._id} href={`/dm/reports/${r._id}`}
                className="flex items-center gap-4 p-3.5 rounded-xl hover:bg-slate-50 transition-colors group">
                <span className="text-xl shrink-0">{D_EMOJI[r.disasterType]||'⚠️'}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-900 text-sm truncate group-hover:text-rose-600 transition-colors">{r.title}</p>
                  <p className="text-xs text-slate-400">{r.location?.city} · {r.reportedBy?.name} · {formatDistanceToNow(new Date(r.createdAt),{addSuffix:true})}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={`badge text-xs ${r.severity==='critical'?'sev-critical':r.severity==='high'?'sev-high':'sev-medium'}`}>{r.severity}</span>
                  <span className={`${STATUS_CLS[r.status]||'status-pending'}`}>{r.status.replace('_',' ')}</span>
                </div>
                <ArrowRight size={14} className="text-slate-300 group-hover:text-rose-400 transition-colors"/>
              </Link>
            ))}
            {reports.length===0 && <p className="text-slate-400 text-center py-10 text-sm">No reports yet</p>}
          </div>
        </div>
      </main>
    </div>
  );
}
