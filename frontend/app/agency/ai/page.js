'use client';
import { useState } from 'react';
import Navbar from '@/components/Navbar';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { LayoutDashboard, FileText, Package, Brain, Send, Sparkles, Zap, Search } from 'lucide-react';
const NAV = [{ href: '/agency/dashboard', label: 'Dashboard', icon: LayoutDashboard }, { href: '/agency/reports', label: 'Reports', icon: FileText }, { href: '/agency/resources', label: 'Resources', icon: Package }, { href: '/agency/ai', label: 'AI Tools', icon: Brain }];
export default function AgencyAI() {
  const [tab, setTab] = useState('chat');
  const [msgs, setMsgs] = useState([]);
  const [input, setInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [reportId, setReportId] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [sugg, setSugg] = useState({ disasterType: 'flood', severity: 'high', affectedPeople: '', location: '' });
  const [suggestions, setSuggestions] = useState(null);
  const [suggesting, setSuggesting] = useState(false);

  const sendChat = async () => {
    if (!input.trim()) return;
    const msg = input.trim(); setInput('');
    setMsgs(p => [...p, { role: 'user', content: msg }]); setChatLoading(true);
    try { const { data } = await api.post('/ai/chat', { message: msg, context: 'Agency operations' }); setMsgs(p => [...p, { role: 'assistant', content: data.response }]); }
    catch { toast.error('Chat failed'); } finally { setChatLoading(false); }
  };
  const analyzeReport = async () => {
    if (!reportId.trim()) { toast.error('Enter Report ID'); return; }
    setAnalyzing(true); setAnalysis(null);
    try { const { data } = await api.post(`/ai/analyze/${reportId}`); setAnalysis(data.analysis); toast.success('Done!'); }
    catch (e) { toast.error(e.response?.data?.message || 'Failed'); } finally { setAnalyzing(false); }
  };
  const getSuggestions = async () => {
    setSuggesting(true); setSuggestions(null);
    try { const { data } = await api.post('/ai/suggest-resources', sugg); setSuggestions(data.suggestions); }
    catch { toast.error('Failed'); } finally { setSuggesting(false); }
  };

  const TABS = [{ id: 'chat', label: 'AI Chat', icon: Sparkles }, { id: 'analyze', label: 'Analyze Report', icon: Search }, { id: 'resources', label: 'Resource Planner', icon: Zap }];
  const QUICK = ['How many rescue teams for major flood?', 'What resources for earthquake response?', 'Signs of a fake disaster report?'];

  return (
    <div className="min-h-screen bg-slate-50"><Navbar links={NAV} />
      <main className="max-w-3xl mx-auto px-5 py-7">
        <div className="flex items-center gap-3 mb-7 animate-fadeUp">
          <div className="w-11 h-11 bg-violet-100 rounded-2xl flex items-center justify-center"><Brain className="text-violet-600" size={22} /></div>
          <div><h1 className="page-title">AI Tools</h1><p className="page-subtitle">Powered by Google Gemini</p></div>
        </div>
        <div className="flex gap-1 mb-6 p-1 bg-white border border-slate-200 rounded-2xl animate-fadeUp animate-delay-1">
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${tab === t.id ? 'bg-rose-500 text-white shadow-brand' : 'text-slate-500 hover:text-slate-900'}`}>
              <t.icon size={15} />{t.label}
            </button>
          ))}
        </div>

        {tab === 'chat' && (
          <div className="card flex flex-col animate-fadeUp" style={{ height: 520 }}>
            <div className="flex-1 overflow-y-auto space-y-3 mb-4 pr-1">
              {msgs.length === 0 && (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-violet-100 rounded-2xl flex items-center justify-center mx-auto mb-3"><Brain className="text-violet-500" size={28} /></div>
                  <p className="font-bold text-slate-900 mb-1" style={{ fontFamily: 'Sora,sans-serif' }}>ResQNet AI Assistant</p>
                  <p className="text-slate-400 text-sm mb-5">Ask anything about disaster response</p>
                  <div className="space-y-2 text-left">{QUICK.map((q, i) => <button key={i} onClick={() => setInput(q)} className="block w-full text-left text-sm bg-slate-50 hover:bg-slate-100 text-slate-600 px-4 py-2.5 rounded-xl transition-colors border border-slate-200">💬 {q}</button>)}</div>
                </div>
              )}
              {msgs.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${m.role === 'user' ? 'bg-rose-500 text-white' : 'bg-slate-100 text-slate-800'}`}>
                    {m.role === 'assistant' && <p className="text-xs text-violet-500 font-semibold mb-1">🤖 Gemini AI</p>}
                    <p className="whitespace-pre-wrap">{m.content}</p>
                  </div>
                </div>
              ))}
              {chatLoading && <div className="flex justify-start"><div className="bg-slate-100 rounded-2xl px-4 py-3 flex gap-1">{[0, 150, 300].map(d => <div key={d} className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: `${d}ms` }}></div>)}</div></div>}
            </div>
            <div className="flex gap-2 pt-3 border-t border-slate-100">
              <input className="input flex-1" placeholder="Ask about protocols, resources, response strategies..." value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendChat()} />
              <button onClick={sendChat} disabled={chatLoading || !input.trim()} className="btn-primary shrink-0"><Send size={16} /></button>
            </div>
          </div>
        )}

        {tab === 'analyze' && (
          <div className="space-y-4 animate-fadeUp">
            <div className="card">
              <h3 className="font-bold text-slate-900 mb-2" style={{ fontFamily: 'Sora,sans-serif' }}>Analyze Report with AI</h3>
              <p className="text-slate-400 text-sm mb-4">Enter a Report ID to detect fake reports and get insights.</p>
              <div className="flex gap-3"><input className="input flex-1" placeholder="Report ID (MongoDB _id)" value={reportId} onChange={e => setReportId(e.target.value)} /><button onClick={analyzeReport} disabled={analyzing} className="btn-primary shrink-0">{analyzing ? <span className="spinner" style={{ borderTopColor: 'white' }}></span> : <Brain size={16} />}{analyzing ? 'Analyzing...' : 'Analyze'}</button></div>
            </div>
            {analysis && (
              <div className="card border-2 border-violet-200 animate-fadeUp">
                <p className="font-bold text-slate-900 mb-4 flex items-center gap-2" style={{ fontFamily: 'Sora,sans-serif' }}><Sparkles className="text-violet-500" size={18} />AI Analysis Results</p>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className={`p-4 rounded-2xl border text-center ${analysis.isFakeReport ? 'bg-red-50 border-red-200' : 'bg-emerald-50 border-emerald-200'}`}>
                    <p className="text-3xl mb-1">{analysis.isFakeReport ? '🚨' : '✅'}</p>
                    <p className={`font-bold ${analysis.isFakeReport ? 'text-red-700' : 'text-emerald-700'}`}>{analysis.isFakeReport ? 'Possibly Fake' : 'Genuine'}</p>
                    <p className="text-xs text-slate-500 mt-1">Confidence: {analysis.fakeConfidence}%</p>
                  </div>
                  <div className="p-4 rounded-2xl border bg-blue-50 border-blue-200 text-center">
                    <p className="text-3xl font-bold text-blue-700 mb-1" style={{ fontFamily: 'Sora,sans-serif' }}>{analysis.urgencyScore}</p>
                    <p className="text-slate-500 text-sm">Urgency / 100</p>
                    <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2"><div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${analysis.urgencyScore}%` }}></div></div>
                  </div>
                </div>
                <div className="bg-slate-50 rounded-xl p-4 mb-3"><p className="text-xs font-semibold text-slate-400 uppercase mb-1">AI Reasoning</p><p className="text-sm text-slate-700">{analysis.analysisReason}</p></div>
                {analysis.suggestedResources?.length > 0 && <div className="flex flex-wrap gap-2">{analysis.suggestedResources.map((r, i) => <span key={i} className="badge bg-violet-50 text-violet-700 border border-violet-200">{r}</span>)}</div>}
              </div>
            )}
          </div>
        )}

        {tab === 'resources' && (
          <div className="space-y-4 animate-fadeUp">
            <div className="card">
              <h3 className="font-bold text-slate-900 mb-4" style={{ fontFamily: 'Sora,sans-serif' }}>AI Resource Planner</h3>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div><label className="label">Disaster Type</label><select className="select" value={sugg.disasterType} onChange={e => setSugg(f => ({ ...f, disasterType: e.target.value }))}>{['flood', 'fire', 'earthquake', 'cyclone', 'landslide', 'accident', 'medical', 'other'].map(t => <option key={t} value={t}>{t}</option>)}</select></div>
                <div><label className="label">Severity</label><select className="select" value={sugg.severity} onChange={e => setSugg(f => ({ ...f, severity: e.target.value }))}>{['low', 'medium', 'high', 'critical'].map(s => <option key={s} value={s}>{s}</option>)}</select></div>
                <div><label className="label">People Affected</label><input className="input" type="number" placeholder="1000" value={sugg.affectedPeople} onChange={e => setSugg(f => ({ ...f, affectedPeople: e.target.value }))} /></div>
                <div><label className="label">Location</label><input className="input" placeholder="City/District" value={sugg.location} onChange={e => setSugg(f => ({ ...f, location: e.target.value }))} /></div>
              </div>
              <button onClick={getSuggestions} disabled={suggesting} className="btn-primary w-full justify-center">{suggesting ? <span className="spinner" style={{ borderTopColor: 'white' }}></span> : <Zap size={16} />}{suggesting ? 'Planning...' : 'Generate Plan'}</button>
            </div>
            {suggestions && (
              <div className="card border-2 border-amber-200 animate-fadeUp">
                <p className="font-bold text-slate-900 mb-4" style={{ fontFamily: 'Sora,sans-serif' }}>📋 Resource Deployment Plan</p>
                <div className="space-y-3 mb-4">
                  {[{ key: 'immediate', label: '🚨 Immediate (0-2h)', cls: 'bg-red-50 border-red-200' }, { key: 'shortTerm', label: '⏰ Short-term (2-24h)', cls: 'bg-amber-50 border-amber-200' }, { key: 'longTerm', label: '📅 Long-term (24h+)', cls: 'bg-emerald-50 border-emerald-200' }].map(p => (
                    <div key={p.key} className={`p-4 rounded-2xl border ${p.cls}`}>
                      <p className="font-semibold text-sm text-slate-800 mb-2">{p.label}</p>
                      <div className="flex flex-wrap gap-2">{(suggestions[p.key] || []).map((r, i) => <span key={i} className="badge bg-white text-slate-700 border border-slate-200 shadow-card">{r}</span>)}</div>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-50 rounded-xl p-3 text-center"><p className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'Sora,sans-serif' }}>{suggestions.estimatedTeams}</p><p className="text-xs text-slate-400 mt-0.5">Teams Required</p></div>
                  <div className="bg-slate-50 rounded-xl p-3 text-center"><p className="text-2xl font-bold text-slate-900 capitalize" style={{ fontFamily: 'Sora,sans-serif' }}>{suggestions.priority}</p><p className="text-xs text-slate-400 mt-0.5">Priority</p></div>
                </div>
                {suggestions.notes && <div className="bg-slate-50 rounded-xl p-3 mt-3"><p className="text-xs font-semibold text-slate-400 mb-1">Operational Notes</p><p className="text-sm text-slate-700">{suggestions.notes}</p></div>}
              </div>
            )}
          </div>
        )}
      </main></div>
  );
}
