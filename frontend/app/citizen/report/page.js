'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { Plus, Upload, X, AlertTriangle, LayoutDashboard, FileText, Bell, ArrowRight } from 'lucide-react';

const NAV = [
  { href: '/citizen/dashboard', label: 'Dashboard',  icon: LayoutDashboard },
  { href: '/citizen/report',    label: 'New Report', icon: Plus },
  { href: '/citizen/reports',   label: 'My Reports', icon: FileText },
  { href: '/citizen/alerts',    label: 'Alerts',     icon: Bell },
];

const D_TYPES = ['flood','fire','earthquake','cyclone','landslide','accident','medical','other'];
const D_EMOJI = { flood:'🌊',fire:'🔥',earthquake:'🌍',cyclone:'🌀',landslide:'⛰️',accident:'🚗',medical:'🏥',other:'⚠️' };
const SEV_CFG = {
  low:      { color:'text-emerald-700', bg:'bg-emerald-50 border-emerald-200', label:'Low — minor impact' },
  medium:   { color:'text-amber-700',   bg:'bg-amber-50 border-amber-200',     label:'Medium — moderate urgency' },
  high:     { color:'text-orange-700',  bg:'bg-orange-50 border-orange-200',   label:'High — urgent attention needed' },
  critical: { color:'text-red-700',     bg:'bg-red-50 border-red-200',         label:'Critical — immediate response!' },
};

export default function ReportPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    title:'', description:'', disasterType:'flood', severity:'medium',
    address:'', city:'', state:'', pincode:''
  });
  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const upd = (k,v) => setForm(f=>({...f,[k]:v}));

  const handleImages = (e) => {
    const files = Array.from(e.target.files).slice(0,5);
    setImages(files);
    setPreviews(files.map(f => URL.createObjectURL(f)));
  };
  const removeImg = (i) => {
    setImages(arr => arr.filter((_,idx)=>idx!==i));
    setPreviews(arr => arr.filter((_,idx)=>idx!==i));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title||!form.description||!form.address) { toast.error('Please fill all required fields'); return; }
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries({ title:form.title, description:form.description, disasterType:form.disasterType, severity:form.severity }).forEach(([k,v]) => fd.append(k,v));
      fd.append('location', JSON.stringify({ address:form.address, city:form.city, state:form.state, pincode:form.pincode }));
      images.forEach(img => fd.append('images', img));
      await api.post('/reports', fd, { headers: { 'Content-Type':'multipart/form-data' } });
      toast.success('Report submitted! Authorities notified ✅');
      router.push('/citizen/reports');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally { setLoading(false); }
  };

  const sc = SEV_CFG[form.severity];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar links={NAV}/>
      <main className="max-w-2xl mx-auto px-5 py-7">

        {/* Header */}
        <div className="mb-7 animate-fadeUp">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 bg-rose-100 rounded-xl flex items-center justify-center">
              <AlertTriangle size={20} className="text-rose-600"/>
            </div>
            <div>
              <h1 className="page-title">Submit Disaster Report</h1>
              <p className="page-subtitle">Your report will be verified by authorities</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Disaster type picker */}
          <div className="card animate-fadeUp">
            <h3 className="font-bold text-slate-900 mb-4" style={{fontFamily:'Sora,sans-serif'}}>Disaster Type</h3>
            <div className="grid grid-cols-4 gap-2">
              {D_TYPES.map(t => (
                <button key={t} type="button" onClick={() => upd('disasterType',t)}
                  className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all duration-150 ${
                    form.disasterType===t
                      ? 'border-rose-400 bg-rose-50'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}>
                  <span className="text-xl">{D_EMOJI[t]}</span>
                  <span className={`text-xs font-semibold capitalize ${form.disasterType===t?'text-rose-700':'text-slate-600'}`}>{t}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Severity */}
          <div className="card animate-fadeUp animate-delay-1">
            <h3 className="font-bold text-slate-900 mb-4" style={{fontFamily:'Sora,sans-serif'}}>Severity Level</h3>
            <div className="grid grid-cols-4 gap-2 mb-3">
              {Object.entries(SEV_CFG).map(([k,v]) => (
                <button key={k} type="button" onClick={() => upd('severity',k)}
                  className={`py-2 px-3 rounded-xl text-sm font-semibold border-2 capitalize transition-all ${
                    form.severity===k ? `border-current ${v.bg} ${v.color}` : 'border-slate-200 text-slate-500 hover:border-slate-300'
                  }`}>
                  {k}
                </button>
              ))}
            </div>
            <div className={`flex items-center gap-2 p-2.5 rounded-xl border text-sm ${sc.bg} ${sc.color}`}>
              <AlertTriangle size={14}/> {sc.label}
            </div>
          </div>

          {/* Details */}
          <div className="card space-y-4 animate-fadeUp animate-delay-2">
            <h3 className="font-bold text-slate-900" style={{fontFamily:'Sora,sans-serif'}}>Incident Details</h3>
            <div>
              <label className="label">Title *</label>
              <input className="input" placeholder="e.g. Heavy flooding on MG Road near bridge"
                value={form.title} onChange={e=>upd('title',e.target.value)} required/>
            </div>
            <div>
              <label className="label">Description *</label>
              <textarea className="input min-h-[120px] resize-y"
                placeholder="Describe the situation — number of people affected, immediate dangers, what help is needed..."
                value={form.description} onChange={e=>upd('description',e.target.value)} required/>
            </div>
          </div>

          {/* Location */}
          <div className="card space-y-4 animate-fadeUp animate-delay-3">
            <h3 className="font-bold text-slate-900" style={{fontFamily:'Sora,sans-serif'}}>Location</h3>
            <div>
              <label className="label">Full Address *</label>
              <input className="input" placeholder="Street, landmark, area name"
                value={form.address} onChange={e=>upd('address',e.target.value)} required/>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="label">City</label>
                <input className="input" placeholder="City" value={form.city} onChange={e=>upd('city',e.target.value)}/>
              </div>
              <div>
                <label className="label">State</label>
                <input className="input" placeholder="State" value={form.state} onChange={e=>upd('state',e.target.value)}/>
              </div>
              <div>
                <label className="label">Pincode</label>
                <input className="input" placeholder="000000" value={form.pincode} onChange={e=>upd('pincode',e.target.value)}/>
              </div>
            </div>
          </div>

          {/* Photos */}
          <div className="card animate-fadeUp animate-delay-4">
            <h3 className="font-bold text-slate-900 mb-1" style={{fontFamily:'Sora,sans-serif'}}>Evidence Photos</h3>
            <p className="text-slate-400 text-sm mb-4">AI will analyze your photos to verify the report. Max 5 images, 10MB each.</p>
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 hover:border-rose-400 rounded-2xl p-8 cursor-pointer transition-colors group">
              <Upload className="text-slate-400 group-hover:text-rose-400 transition-colors mb-2" size={28}/>
              <p className="text-slate-600 font-medium text-sm">Click to upload photos</p>
              <p className="text-slate-400 text-xs mt-1">JPG, PNG, GIF</p>
              <input type="file" accept="image/*" multiple onChange={handleImages} className="hidden"/>
            </label>
            {previews.length > 0 && (
              <div className="flex gap-3 mt-4 flex-wrap">
                {previews.map((p,i) => (
                  <div key={i} className="relative group">
                    <img src={p} className="w-20 h-20 object-cover rounded-xl border border-slate-200" alt="preview"/>
                    <button type="button" onClick={() => removeImg(i)}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-opacity">
                      <X size={10} className="text-white"/>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button type="submit" disabled={loading}
            className="btn-primary w-full py-4 text-base rounded-2xl"
            style={{height:56}}>
            {loading
              ? <span className="spinner" style={{borderTopColor:'white'}}></span>
              : <><AlertTriangle size={18}/><span>Submit Report</span><ArrowRight size={18}/></>
            }
          </button>
        </form>
      </main>
    </div>
  );
}
