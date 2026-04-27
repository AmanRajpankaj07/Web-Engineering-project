'use client';
import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { Bell, CheckCircle, Plus, LayoutDashboard, FileText } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const NAV = [
  { href: '/citizen/dashboard', label: 'Dashboard',  icon: LayoutDashboard },
  { href: '/citizen/report',    label: 'New Report', icon: Plus },
  { href: '/citizen/reports',   label: 'My Reports', icon: FileText },
  { href: '/citizen/alerts',    label: 'Alerts',     icon: Bell },
];

const ALERT_CFG = {
  emergency:  { bg:'bg-red-50 border-red-200',    icon:'🚨', labelCls:'bg-red-100 text-red-700' },
  warning:    { bg:'bg-amber-50 border-amber-200', icon:'⚠️', labelCls:'bg-amber-100 text-amber-700' },
  info:       { bg:'bg-blue-50 border-blue-200',   icon:'ℹ️', labelCls:'bg-blue-100 text-blue-700' },
  evacuation: { bg:'bg-orange-50 border-orange-200',icon:'🏃',labelCls:'bg-orange-100 text-orange-700' },
  all_clear:  { bg:'bg-emerald-50 border-emerald-200',icon:'✅',labelCls:'bg-emerald-100 text-emerald-700' },
};

export default function AlertsPage() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/alerts')
      .then(r => setAlerts(r.data.alerts||[]))
      .catch(() => toast.error('Failed to load alerts'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar links={NAV}/>
      <main className="max-w-2xl mx-auto px-5 py-7">
        <div className="flex items-center gap-3 mb-7 animate-fadeUp">
          <div className="w-10 h-10 bg-rose-100 rounded-xl flex items-center justify-center">
            <Bell size={20} className="text-rose-600"/>
          </div>
          <div>
            <h1 className="page-title">Emergency Alerts</h1>
            <p className="page-subtitle">{alerts.length} active alerts</p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><div className="spinner" style={{width:32,height:32}}></div></div>
        ) : alerts.length===0 ? (
          <div className="card text-center py-14 animate-fadeUp">
            <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={28} className="text-emerald-500"/>
            </div>
            <p className="font-bold text-slate-900 mb-1" style={{fontFamily:'Sora,sans-serif'}}>All Clear</p>
            <p className="text-slate-400 text-sm">No active emergency alerts in your area</p>
          </div>
        ) : (
          <div className="space-y-3">
            {alerts.map((alert,i) => {
              const cfg = ALERT_CFG[alert.type]||ALERT_CFG.info;
              return (
                <div key={alert._id} className={`p-5 rounded-2xl border ${cfg.bg} animate-fadeUp`}
                     style={{animationDelay:`${0.05*i}s`}}>
                  <div className="flex items-start gap-4">
                    <span className="text-3xl shrink-0">{cfg.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-2">
                        <h3 className="font-bold text-slate-900" style={{fontFamily:'Sora,sans-serif'}}>
                          {alert.title}
                        </h3>
                        <span className={`badge text-xs ${cfg.labelCls}`}>
                          {alert.type.replace('_',' ')}
                        </span>
                        <span className="badge bg-slate-100 text-slate-600 text-xs capitalize">
                          {alert.severity}
                        </span>
                      </div>
                      <p className="text-slate-700 text-sm leading-relaxed mb-3">{alert.message}</p>
                      <div className="flex items-center gap-3 text-xs text-slate-400 flex-wrap">
                        <span>By {alert.createdBy?.name}</span>
                        <span>·</span>
                        <span>{formatDistanceToNow(new Date(alert.createdAt),{addSuffix:true})}</span>
                        {alert.targetArea?.city && (
                          <><span>·</span><span>📍 {alert.targetArea.city}{alert.targetArea.state?`, ${alert.targetArea.state}`:''}</span></>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
