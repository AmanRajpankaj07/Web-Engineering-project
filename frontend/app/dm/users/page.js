'use client';
import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { LayoutDashboard, FileText, Package, Bell, Users, Brain, CheckCircle, Search } from 'lucide-react';
import { format } from 'date-fns';
const NAV=[{href:'/dm/dashboard',label:'Dashboard',icon:LayoutDashboard},{href:'/dm/reports',label:'Reports',icon:FileText},{href:'/dm/alerts',label:'Alerts',icon:Bell},{href:'/dm/users',label:'Users',icon:Users},{href:'/dm/resources',label:'Resources',icon:Package},{href:'/dm/ai',label:'AI Center',icon:Brain}];
const ROLE_CLS={citizen:'bg-emerald-100 text-emerald-700',agency:'bg-blue-100 text-blue-700',dm:'bg-rose-100 text-rose-700'};
export default function DMUsersPage(){
  const [users,setUsers]=useState([]);
  const [loading,setLoading]=useState(true);
  const [roleFilter,setRoleFilter]=useState('all');
  const [search,setSearch]=useState('');
  useEffect(()=>{api.get('/users').then(r=>setUsers(r.data.users||[])).catch(()=>toast.error('Failed')).finally(()=>setLoading(false));}, []);
  const verifyUser=async(id)=>{try{await api.put(`/users/${id}/verify`);setUsers(p=>p.map(u=>u._id===id?{...u,isVerified:true}:u));toast.success('Verified! ✅');}catch{toast.error('Failed');}};
  const toggleActive=async(id)=>{try{const{data}=await api.put(`/users/${id}/toggle-active`);setUsers(p=>p.map(u=>u._id===id?{...u,isActive:data.user.isActive}:u));toast.success(data.message);}catch{toast.error('Failed');}};
  const counts={all:users.length,citizen:users.filter(u=>u.role==='citizen').length,agency:users.filter(u=>u.role==='agency').length,dm:users.filter(u=>u.role==='dm').length};
  const filtered=users.filter(u=>{const mR=roleFilter==='all'||u.role===roleFilter;const mS=!search||u.name.toLowerCase().includes(search.toLowerCase())||u.email.toLowerCase().includes(search.toLowerCase());return mR&&mS;});
  return(
    <div className="min-h-screen bg-slate-50"><Navbar links={NAV}/>
    <main className="max-w-6xl mx-auto px-5 py-7">
      <div className="mb-6 animate-fadeUp"><h1 className="page-title">User Management</h1><p className="page-subtitle">{users.length} registered users</p></div>
      <div className="flex flex-wrap gap-3 mb-5 animate-fadeUp animate-delay-1">
        <div className="relative flex-1 min-w-[200px]"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16}/><input className="input pl-10" placeholder="Search by name or email..." value={search} onChange={e=>setSearch(e.target.value)}/></div>
        <div className="flex gap-1 p-1 bg-white border border-slate-200 rounded-xl">
          {['all','citizen','agency','dm'].map(r=>(
            <button key={r} onClick={()=>setRoleFilter(r)} className={`px-3 py-1.5 rounded-lg text-sm font-semibold capitalize transition-all ${roleFilter===r?'bg-rose-500 text-white':'text-slate-500 hover:text-slate-900'}`}>
              {r==='all'?'All':r==='dm'?'DM':r+'s'} ({counts[r]})
            </button>
          ))}
        </div>
      </div>
      {loading?<div className="flex justify-center py-20"><div className="spinner" style={{width:32,height:32}}></div></div>:(
        <div className="card overflow-hidden p-0 animate-fadeUp animate-delay-2">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="border-b border-slate-100 bg-slate-50">{['User','Role','Location','Joined','Status','Actions'].map(h=><th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((u,i)=>(
                  <tr key={u._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-rose-100 flex items-center justify-center text-rose-600 font-bold text-sm shrink-0">{u.name?.charAt(0).toUpperCase()}</div>
                        <div className="min-w-0"><p className="font-semibold text-slate-900 text-sm truncate">{u.name}</p><p className="text-xs text-slate-400 truncate">{u.email}</p>{u.agencyName&&<p className="text-xs text-blue-500 truncate">{u.agencyName}</p>}</div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5"><span className={`badge text-xs ${ROLE_CLS[u.role]||'bg-slate-100 text-slate-600'}`}>{u.role}</span></td>
                    <td className="px-5 py-3.5 text-sm text-slate-500">{u.location?.city||'—'}</td>
                    <td className="px-5 py-3.5 text-sm text-slate-400">{format(new Date(u.createdAt),'dd MMM yy')}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-col gap-1">
                        <span className={`badge text-xs w-fit ${u.isVerified?'bg-emerald-100 text-emerald-700':'bg-amber-100 text-amber-700'}`}>{u.isVerified?'✓ Verified':'⏳ Pending'}</span>
                        {!u.isActive&&<span className="badge text-xs bg-red-100 text-red-600 w-fit">Inactive</span>}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex gap-1.5 flex-wrap">
                        {!u.isVerified&&<button onClick={()=>verifyUser(u._id)} className="btn btn-sm bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 rounded-lg text-xs px-2.5 py-1 font-semibold flex items-center gap-1"><CheckCircle size={11}/>Verify</button>}
                        <button onClick={()=>toggleActive(u._id)} className={`btn btn-sm rounded-lg text-xs px-2.5 py-1 font-semibold border ${u.isActive?'bg-red-50 text-red-600 border-red-200 hover:bg-red-100':'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'}`}>{u.isActive?'Deactivate':'Activate'}</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length===0&&<div className="text-center py-12 text-slate-400">No users found</div>}
          </div>
        </div>
      )}
    </main></div>
  );
}
