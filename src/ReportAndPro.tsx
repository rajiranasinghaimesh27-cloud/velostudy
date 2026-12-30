import React, { useState } from 'react';
import { Download, X, Crown, CheckCircle2, Users, AlertTriangle, Send } from 'lucide-react';

export interface StudyLog {
  id: string;
  subject: string;
  minutes: number;
  timeRange: string;
  period: 'day' | 'week' | 'month';
}

interface ReportProps {
  user: { name: string; avatar: string; streak: number; isPro: boolean; rank: number };
  logs: StudyLog[];
  onClose: () => void;
  onOpenPro: () => void;
}

export function StudyReportModal({ user, logs, onClose, onOpenPro }: ReportProps) {
  const [period, setPeriod] = useState<'day' | 'week' | 'month'>('day');
  const filtered = logs.filter((l) => period === 'month' || l.period === period);
  const totalMins = filtered.reduce((a, b) => a + b.minutes, 0);
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;

  const downloadPng = () => {
    if (!user.isPro) return onOpenPro();
    const c = document.createElement('canvas');
    c.width = 900; c.height = 1080;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#070B16'; ctx.fillRect(0, 0, 900, 1080);
    ctx.fillStyle = '#818CF8'; ctx.font = 'bold 26px sans-serif';
    ctx.fillText('VELOSTUDY • VERIFIED STUDY REPORT', 60, 80);
    ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 44px sans-serif';
    ctx.fillText(`${user.name} 👑`, 60, 145);
    ctx.fillStyle = '#94A3B8'; ctx.font = '24px sans-serif';
    ctx.fillText(`${period.toUpperCase()} • Streak: 🔥 ${user.streak}d • Rank #${user.rank}`, 60, 195);
    ctx.fillStyle = '#1E293B'; ctx.fillRect(60, 235, 780, 140);
    ctx.fillStyle = '#34D399'; ctx.font = 'bold 60px monospace';
    ctx.fillText(`${hrs}h ${mins}m`, 90, 325);
    let y = 440;
    filtered.slice(0, 6).forEach((it) => {
      ctx.fillStyle = '#0F172A'; ctx.fillRect(60, y - 32, 780, 68);
      ctx.fillStyle = '#F8FAFC'; ctx.font = 'bold 24px sans-serif';
      ctx.fillText(`${it.subject} — ${it.minutes}m (${it.timeRange})`, 85, y + 10);
      y += 85;
    });
    const a = document.createElement('a');
    a.download = `VeloStudy-${user.name}-${period}.png`;
    a.href = c.toDataURL('image/png'); a.click();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0B1021] p-5 text-slate-100">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-bold">📊 Verified Study Report</h3>
          <div className="flex gap-2">
            <button onClick={downloadPng} className="flex items-center gap-1 rounded-full bg-indigo-500 px-3 py-1.5 text-xs font-bold"><Download className="h-3.5 w-3.5" /> {user.isPro ? 'Download PNG' : 'Pro PNG 👑'}</button>
            <button onClick={onClose} className="rounded-full bg-white/10 p-1.5"><X className="h-4 w-4" /></button>
          </div>
        </div>
        <div className="mb-3 grid grid-cols-3 gap-1 rounded-xl bg-white/5 p-1 text-xs">
          {(['day', 'week', 'month'] as const).map((p) => <button key={p} onClick={() => setPeriod(p)} className={`rounded-lg py-1.5 font-semibold capitalize ${period === p ? 'bg-indigo-500 text-white' : 'text-slate-400'}`}>{p}</button>)}
        </div>
        <div className="mb-3 rounded-2xl bg-indigo-950/40 p-4">
          <p className="text-xs text-slate-400">Total Focus ({period})</p>
          <p className="font-mono text-3xl font-bold text-emerald-400">{hrs}h {mins}m</p>
        </div>
        <div className="max-h-44 space-y-2 overflow-y-auto text-xs">
          {filtered.map((l) => <div key={l.id} className="flex justify-between rounded-xl bg-white/5 px-3 py-2"><span>{l.subject}</span><span className="font-mono text-indigo-300">{l.minutes}m</span></div>)}
        </div>
      </div>
    </div>
  );
}
export function ProUpgradeModal({ onClose, onActivateDemo }: { onClose: () => void; onActivateDemo: () => void }) {
  const [plan, setPlan] = useState<'monthly' | 'quarterly'>('monthly');
  const [payTab, setPayTab] = useState<'qr' | 'bank'>('qr');
  const [slipRef, setSlipRef] = useState('');
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <div className="glass-card w-full max-w-md rounded-3xl border-amber-400/30 p-5 text-slate-100">
        <div className="mb-3 flex items-center justify-between">
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-300">
            <Crown className="h-3.5 w-3.5" /> VELOSTUDY PRO
          </span>
          <button onClick={onClose} className="rounded-full bg-white/10 p-1.5 hover:bg-white/20"><X className="h-4 w-4" /></button>
        </div>

        <h3 className="font-serif-display text-3xl text-white">Study with <span className="italic text-amber-300">100% Discipline</span></h3>

        <div className="my-3 grid grid-cols-2 gap-2">
          <button onClick={() => setPlan('monthly')} className={`rounded-2xl border p-3 text-left transition ${plan === 'monthly' ? 'border-amber-400 bg-amber-400/15' : 'border-white/10 bg-white/5'}`}>
            <p className="text-[11px] text-slate-300">1 Month Access</p>
            <p className="mt-0.5 font-mono text-lg font-extrabold text-white">Rs. 490</p>
          </button>
          <button onClick={() => setPlan('quarterly')} className={`rounded-2xl border p-3 text-left transition ${plan === 'quarterly' ? 'border-amber-400 bg-amber-400/15' : 'border-white/10 bg-white/5'}`}>
            <p className="text-[11px] text-amber-300">3 Months (Save 20%)</p>
            <p className="mt-0.5 font-mono text-lg font-extrabold text-white">Rs. 1,190</p>
          </button>
        </div>

        <div className="mb-3 space-y-1.5 text-xs text-slate-200">
          {['🎥 Live Desk Camera (Bubble & Square Grid)', '👑 Gold Pro Crown Badge & Verified 5★ Reviews', '📊 Downloadable PNG Verified Study Reports', '📈 Unlimited Study History & Analytics'].map((f) => (
            <div key={f} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" /><span>{f}</span></div>
          ))}
        </div>

        <div className="mb-3 rounded-2xl border border-white/10 bg-[#050814]/80 p-3 text-xs">
          <div className="mb-2 grid grid-cols-2 gap-1 rounded-xl bg-white/5 p-1 text-[11px] font-bold">
            <button onClick={() => setPayTab('qr')} className={`rounded-lg py-1.5 ${payTab === 'qr' ? 'bg-indigo-500 text-white' : 'text-slate-400'}`}>LankaQR / PayHere</button>
            <button onClick={() => setPayTab('bank')} className={`rounded-lg py-1.5 ${payTab === 'bank' ? 'bg-indigo-500 text-white' : 'text-slate-400'}`}>Bank Transfer</button>
          </div>
          {payTab === 'qr' ? (
            <p className="text-[11px] text-slate-300">Scan LankaQR via Genie, FriMi, or any Sri Lankan Banking App for <span className="font-bold text-amber-300">{plan === 'monthly' ? 'Rs. 490' : 'Rs. 1,190'}</span> and enter your Ref No below.</p>
          ) : (
                        <div className="space-y-1 text-[11px] text-slate-300">
              <p>Bank: <span className="font-bold text-white">Bank of Ceylon (BOC — Medirigiriya)</span></p>
              <p>Account Name: <span className="font-bold text-white">R A J I Ranasinghe</span></p>
              <div className="flex items-center justify-between pt-0.5">
                <p>Account No: <span className="font-mono text-sm font-extrabold text-amber-300">76941840</span></p>
                <button type="button" onClick={() => navigator.clipboard?.writeText('76941840')} className="rounded-lg bg-white/10 px-2 py-0.5 text-[10px] font-bold text-white hover:bg-white/20">Copy No.</button>
              </div>
            </div>

          )}
          <div className="mt-2.5 flex gap-2">
            <input value={slipRef} onChange={(e) => setSlipRef(e.target.value)} placeholder="Enter Slip / Transaction Ref No..." className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none" />
            <button
              onClick={() => {
                if (!slipRef.trim()) return;
                const reqs = JSON.parse(localStorage.getItem('velostudy_pro_reqs') || '[]');
                localStorage.setItem('velostudy_pro_reqs', JSON.stringify([{ ref: slipRef.trim(), plan, date: new Date().toLocaleDateString() }, ...reqs]));
                setSubmitted(true);
              }}
              className="rounded-xl bg-emerald-500 px-3 py-2 text-xs font-extrabold text-slate-950"
            >
              Submit
            </button>
          </div>
          {submitted && <p className="mt-2 text-[11px] font-bold text-emerald-400">✓ Payment Slip Submitted! Admin will verify & activate your Pro Crown shortly.</p>}
        </div>

        <button onClick={onActivateDemo} className="w-full rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 py-3 text-xs font-extrabold text-slate-950 shadow-lg">
          ⚡ Instant Demo Pro Activation ({plan === 'monthly' ? 'Rs. 490' : 'Rs. 1,190'})
        </button>
      </div>
    </div>
  );
}


const TOP_30 = Array.from({ length: 30 }, (_, i) => ({
  rank: i + 1,
  name: ['Kavindu Perera', 'Nethmi Silva', 'Sahan Jayawardena', 'Tharushi Fernando', 'Dinesh Bandara', 'Hiruni Peris', 'Kasun Mendis', 'Malsha Kumari', 'Ravindu Gamage', 'Sachini Dias'][i % 10] + (i >= 10 ? ` #${i + 1}` : ''),
  hours: `${Math.max(12, 86 - i * 2)}h ${(i * 17) % 60}m`,
  pro: i % 2 === 0,
}));

export function TeacherBatchModal({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<'top30' | 'inactive'>('top30');
  const [batch, setBatch] = useState('2027 A/L Commerce Batch');
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl border border-indigo-500/30 bg-[#0B1021] p-5 text-slate-100">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">100% FREE FOR TEACHERS</span>
            <h3 className="mt-1 text-base font-bold">🎓 Teacher Batch Monitor</h3>
          </div>
          <button onClick={onClose} className="rounded-full bg-white/10 p-1.5"><X className="h-4 w-4" /></button>
        </div>
        <div className="mb-3 flex gap-2">
          <input value={batch} onChange={(e) => setBatch(e.target.value)} className="flex-1 rounded-xl border border-white/10 bg-[#070B16] px-3 py-2 text-xs" />
                    <button onClick={() => window.open('https://wa.me', '_blank')} className="flex items-center gap-1 rounded-xl bg-emerald-500 px-3 py-2 text-xs font-bold text-slate-950"><Send className="h-3.5 w-3.5" /> Invite</button>

        </div>
        <div className="mb-3 grid grid-cols-2 gap-1 rounded-xl bg-white/5 p-1 text-xs">
          <button onClick={() => setTab('top30')} className={`flex items-center justify-center gap-1 rounded-lg py-1.5 font-semibold ${tab === 'top30' ? 'bg-indigo-500 text-white' : 'text-slate-400'}`}><Users className="h-3.5 w-3.5" /> Top 30 Performers</button>
          <button onClick={() => setTab('inactive')} className={`flex items-center justify-center gap-1 rounded-lg py-1.5 font-semibold ${tab === 'inactive' ? 'bg-rose-500 text-white' : 'text-slate-400'}`}><AlertTriangle className="h-3.5 w-3.5" /> 3-Day Inactive (3)</button>
        </div>
        {tab === 'top30' ? (
          <div className="max-h-52 space-y-1.5 overflow-y-auto text-xs">
            {TOP_30.map((s) => <div key={s.rank} className="flex justify-between rounded-xl bg-white/5 px-3 py-2"><span><strong className="text-indigo-300">#{s.rank}</strong> {s.name} {s.pro && '👑'}</span><span className="font-mono text-emerald-400">{s.hours}</span></div>)}
          </div>
        ) : (
          <div className="space-y-2 text-xs">
            {[{ n: 'Chathura_AL', d: '4 days ago' }, { n: 'Dinithi_27', d: '5 days ago' }, { n: 'Pramod_SL', d: '3 days ago' }].map((x) => (
              <div key={x.n} className="flex justify-between rounded-xl border border-rose-500/20 bg-rose-950/20 px-3 py-2.5"><span className="font-bold text-rose-200">{x.n}</span><span className="text-rose-300">{x.d}</span></div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
