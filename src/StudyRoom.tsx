import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Video, VideoOff, Volume2, VolumeX, Play, Pause, RotateCcw, LayoutGrid, Users, Share2, Lock } from 'lucide-react';
import { SUPER_ADMIN_EMAIL } from './supabase';

export interface RoomData {
  id: string;
  title: string;
  category: 'lk' | 'global' | 'private' | 'teacher';
  subtitle: string;
  activeCount: number;
  pin?: string;
  youtubeId?: string;
  isTeacherBatch?: boolean;
}

interface Props {
  room: RoomData;
  user: { id: string; name: string; email: string; avatar: string; isPro: boolean; streak: number; titleBadge: string };
  onExit: (mins: number, subject: string) => void;
  onOpenPro: () => void;
}

const PEERS = [
  { id: '1', name: 'Kavindu_AL', avatar: '🧑‍💻', pro: true, badge: '📖', rank: '🥇', streak: 42, mins: 145, goal: 'A/L 2027 Accounting' },
  { id: '2', name: 'Nethmi_Bio', avatar: '👩‍🔬', pro: true, badge: '📝', rank: '🥈', streak: 31, mins: 120, goal: 'Biology Unit 05' },
  { id: '3', name: 'Sahan_ICT', avatar: '👨‍🎓', pro: false, badge: '☕', rank: '🥉', streak: 19, mins: 95, goal: 'Python & SQL' },
  { id: '4', name: 'Tharushi_OL', avatar: '👧', pro: true, badge: '📖', rank: '#4', streak: 27, mins: 80, goal: 'O/L Mathematics' },
];

export default function StudyRoom({ room, user, onExit, onOpenPro }: Props) {
  const [view, setView] = useState<'bubbles' | 'grid'>('bubbles');
  const [tab, setTab] = useState<'sound' | 'tasks' | 'chat'>('sound');
  const [cam, setCam] = useState(false);
  const vRef = useRef<HTMLVideoElement | null>(null);
  const sRef = useRef<MediaStream | null>(null);
  const [preset, setPreset] = useState(50);
  const [secs, setSecs] = useState(50 * 60);
  const [run, setRun] = useState(true);
  const [doneSecs, setDoneSecs] = useState(0);
  const [subj, setSubj] = useState('Accounting / General');
  const [aMode, setAMode] = useState<'group' | 'personal'>('group');
  const [mute, setMute] = useState(false);
  const [gYt, setGYt] = useState(room.youtubeId || 'jfKfPfyJRdk');
  const [pYt, setPYt] = useState('jfKfPfyJRdk');
  const [ytIn, setYtIn] = useState('');
  const [tasks, setTasks] = useState([{ id: '1', text: 'Past Paper MCQ 1-25', done: false }]);
  const [tIn, setTIn] = useState('');
  const [msgs, setMsgs] = useState([{ id: '1', sender: 'Kavindu_AL', text: 'Quiet focus session 📚', pro: true }]);
  const [cIn, setCIn] = useState('');
  const isAdmin = user.email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();

  useEffect(() => {
    if (!run) return;
    const t = setInterval(() => { setSecs((p) => (p > 0 ? p - 1 : 0)); setDoneSecs((p) => p + 1); }, 1000);
    return () => clearInterval(t);
  }, [run]);

  useEffect(() => () => sRef.current?.getTracks().forEach((tr) => tr.stop()), []);

  const toggleCam = async () => {
    if (!user.isPro && !isAdmin) return onOpenPro();
    if (cam) { sRef.current?.getTracks().forEach((tr) => tr.stop()); sRef.current = null; setCam(false); }
    else {
      try {
        const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
        sRef.current = s; setCam(true);
        setTimeout(() => { if (vRef.current) vRef.current.srcObject = s; }, 100);
      } catch { alert('Camera unavailable'); }
    }
  };

  const leave = () => { sRef.current?.getTracks().forEach((tr) => tr.stop()); onExit(Math.max(1, Math.round(doneSecs / 60)), subj); };
  const setAdminYt = () => { const m = ytIn.match(/(?:youtu\.be\/|v=|embed\/)([a-zA-Z0-9_-]{11})/); if (m) { setGYt(m[1]); setYtIn(''); } };
  const ytId = aMode === 'group' ? gYt : pYt;
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#060914] calm-stars text-slate-100">
      {!mute && <iframe className="hidden" src={`https://youtube.com{ytId}?autoplay=1&loop=1&playlist=${ytId}&controls=0`} allow="autoplay" title="Audio" />}
      <div className="flex items-center justify-between border-b border-white/5 bg-[#080D1C] px-4 py-3">
        <button onClick={leave} className="flex items-center gap-1 rounded-full bg-white/5 px-3 py-1.5 text-xs font-semibold"><ArrowLeft className="h-4 w-4" /> Leave</button>
        <div className="text-center">
          <h2 className="text-sm font-bold">{room.title}</h2>
          <p className="text-[11px] text-slate-400">{PEERS.length + 1} studying {room.pin ? `• PIN: ${room.pin}` : ''}</p>
        </div>
        <div className="flex gap-1.5">
          <button onClick={() => setView(view === 'bubbles' ? 'grid' : 'bubbles')} className="flex items-center gap-1 rounded-full bg-indigo-500/20 px-3 py-1.5 text-xs font-semibold text-indigo-300">
            {view === 'bubbles' ? <><LayoutGrid className="h-3.5 w-3.5" /> Grid</> : <><Users className="h-3.5 w-3.5" /> Bubbles</>}
          </button>
          <button onClick={() => window.open(`https://wa.me{encodeURIComponent(`Join ${room.title} on VeloStudy: ${window.location.origin}`)}`, '_blank')} className="rounded-full bg-emerald-500/20 p-2 text-emerald-400"><Share2 className="h-4 w-4" /></button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="mx-auto max-w-md rounded-3xl border border-white/10 bg-[#0C1224] p-5 text-center">
          <div className="mb-2 flex justify-center gap-2">
            {[25, 50, 90].map((m) => <button key={m} onClick={() => { setPreset(m); setSecs(m * 60); setRun(true); }} className={`rounded-full px-3 py-1 text-xs font-semibold ${preset === m ? 'bg-indigo-500 text-white' : 'bg-white/5 text-slate-400'}`}>{m}m</button>)}
          </div>
          <div className="my-2 font-mono text-5xl font-bold">{String(Math.floor(secs / 60)).padStart(2, '0')}:{String(secs % 60).padStart(2, '0')}</div>
          <input value={subj} onChange={(e) => setSubj(e.target.value)} className="mx-auto mb-3 block w-52 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-center text-xs text-indigo-200" />
          <div className="flex justify-center gap-3">
            <button onClick={() => setRun(!run)} className="flex items-center gap-1 rounded-full bg-indigo-500 px-5 py-2 text-xs font-bold">{run ? <><Pause className="h-3.5 w-3.5" /> Pause</> : <><Play className="h-3.5 w-3.5" /> Resume</>}</button>
            <button onClick={() => { setSecs(preset * 60); setRun(false); }} className="rounded-full bg-white/5 p-2 text-slate-400"><RotateCcw className="h-4 w-4" /></button>
          </div>
        </div>
        {view === 'bubbles' ? (
          <div className="mx-auto grid max-w-md grid-cols-3 gap-4">
            <div className="flex flex-col items-center">
              <div className={`relative h-24 w-24 rounded-full border-2 ${user.isPro || isAdmin ? 'border-amber-400' : 'border-indigo-500'} bg-[#10162B] p-1`}>
                {(user.isPro || isAdmin) && <span className="absolute -top-2 left-1/2 -translate-x-1/2 rounded-full bg-amber-400 px-1.5 text-[9px] font-black text-slate-950">👑 PRO</span>}
                {cam ? <video ref={vRef} autoPlay playsInline muted className="h-full w-full rounded-full object-cover" /> : <div className="flex h-full items-center justify-center rounded-full bg-indigo-950/60 text-3xl">{user.avatar}</div>}
              </div>
              <span className="mt-1 text-xs font-semibold">{user.name}</span>
              <span className="text-[10px] text-emerald-400">{Math.floor(doneSecs / 60)}m • 🔥{user.streak}</span>
            </div>
            {PEERS.map((p) => (
              <div key={p.id} className="flex flex-col items-center">
                <div className={`relative h-24 w-24 rounded-full border ${p.pro ? 'border-amber-400' : 'border-white/15'} bg-[#10162B] p-1`}>
                  {p.pro && <span className="absolute -top-2 left-1/2 -translate-x-1/2 rounded-full bg-amber-400 px-1.5 text-[9px] font-black text-slate-950">👑</span>}
                  <div className="flex h-full items-center justify-center rounded-full bg-slate-900 text-3xl">{p.avatar}</div>
                  <span className="absolute bottom-0 right-0 rounded-full bg-[#070B16] px-1 text-xs">{p.badge}</span>
                </div>
                <span className="mt-1 text-xs font-semibold">{p.name}</span>
                <span className="text-[10px] text-slate-400">{p.mins}m • 🔥{p.streak}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="mx-auto grid max-w-md grid-cols-2 gap-3">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-indigo-500/40 bg-[#0E152B]">
              {cam ? <video ref={vRef} autoPlay playsInline muted className="h-full w-full object-cover" /> : <div className="flex h-full flex-col items-center justify-center text-3xl">{user.avatar}<span className="mt-1 text-[10px] text-slate-400">Desk Cam Off</span></div>}
              <div className="absolute left-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-[10px]">📌 {user.streak}d</div>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 p-2 text-[11px] font-bold">{user.name} • ⏱ {Math.floor(doneSecs / 60)}m</div>
            </div>
            {PEERS.map((p) => (
              <div key={p.id} className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/10 bg-[#0E152B]">
                <div className="flex h-full flex-col items-center justify-center text-3xl">{p.avatar}<span className="mt-1 text-[10px] text-slate-400">{p.goal}</span></div>
                <div className="absolute left-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-[10px]">{p.rank} 📌 {p.streak}d</div>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 p-2 text-[11px] font-bold">{p.name} • ⏱ {p.mins}m</div>
              </div>
            ))}
          </div>
        )}
        <div className="mx-auto max-w-md rounded-2xl border border-white/10 bg-[#0B1021] p-3">
          <div className="mb-2 flex gap-2 border-b border-white/5 pb-2 text-xs">
            {(['sound', 'tasks', 'chat'] as const).map((t) => <button key={t} onClick={() => setTab(t)} className={`rounded-lg px-3 py-1 font-semibold capitalize ${tab === t ? 'bg-indigo-500/20 text-indigo-300' : 'text-slate-400'}`}>{t}</button>)}
          </div>
          {tab === 'sound' && (
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <div className="flex gap-1.5">
                  <button onClick={() => setAMode('group')} className={`rounded-full px-3 py-1 ${aMode === 'group' ? 'bg-indigo-500 text-white' : 'bg-white/5 text-slate-400'}`}>Group</button>
                  <button onClick={() => setAMode('personal')} className={`rounded-full px-3 py-1 ${aMode === 'personal' ? 'bg-indigo-500 text-white' : 'bg-white/5 text-slate-400'}`}>Personal</button>
                </div>
                <button onClick={() => setMute(!mute)} className="rounded-full bg-white/10 px-3 py-1">{mute ? '🔇 Muted' : '🔊 Live'}</button>
              </div>
              {aMode === 'group' ? (
                <div className="rounded-xl bg-white/5 p-2.5">
                  <p className="text-[11px] text-slate-300">{isAdmin ? '👑 Super Admin YouTube Link:' : '🎧 Curated calm ambient stream by VeloStudy Admin'}</p>
                  {isAdmin && <div className="mt-1.5 flex gap-1.5"><input value={ytIn} onChange={(e) => setYtIn(e.target.value)} placeholder="YouTube URL..." className="flex-1 rounded-lg bg-[#070B16] px-2 py-1 text-xs" /><button onClick={setAdminYt} className="rounded-lg bg-indigo-500 px-3 py-1 font-bold">Set</button></div>}
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {[{ l: '🌧️ Rain', id: 'mPZkdNFkNps' }, { l: '🎹 Lofi', id: 'jfKfPfyJRdk' }, { l: '🔥 Fire', id: 'L_LUpnjgPso' }].map((x) => <button key={x.id} onClick={() => { setPYt(x.id); setMute(false); }} className={`rounded-xl border p-2 ${pYt === x.id ? 'border-indigo-500 bg-indigo-500/20' : 'border-white/10'}`}>{x.l}</button>)}
                </div>
              )}
            </div>
          )}
          {tab === 'tasks' && (
            <div className="space-y-2 text-xs">
              <div className="flex gap-1.5"><input value={tIn} onChange={(e) => setTIn(e.target.value)} placeholder="Add goal..." className="flex-1 rounded-lg bg-[#070B16] px-2.5 py-1.5" /><button onClick={() => { if (tIn.trim()) { setTasks([{ id: String(Date.now()), text: tIn, done: false }, ...tasks]); setTIn(''); } }} className="rounded-lg bg-indigo-500 px-3 font-bold">+</button></div>
              {tasks.map((tk) => <div key={tk.id} onClick={() => setTasks(tasks.map((x) => x.id === tk.id ? { ...x, done: !x.done } : x))} className={`cursor-pointer rounded-lg bg-white/5 p-2 ${tk.done ? 'line-through text-slate-500' : ''}`}>{tk.done ? '✅' : '⬜'} {tk.text}</div>)}
            </div>
          )}
          {tab === 'chat' && (
            <div className="space-y-2 text-xs">
              <div className="max-h-28 space-y-1 overflow-y-auto">{msgs.map((m) => <div key={m.id}><span className="font-bold text-indigo-300">{m.sender}{m.pro && '👑'}: </span>{m.text}</div>)}</div>
              <div className="flex gap-1.5"><input value={cIn} onChange={(e) => setCIn(e.target.value)} placeholder="Encourage..." className="flex-1 rounded-lg bg-[#070B16] px-2.5 py-1.5" /><button onClick={() => { if (cIn.trim()) { setMsgs([...msgs, { id: String(Date.now()), sender: user.name, text: cIn, pro: user.isPro }]); setCIn(''); } }} className="rounded-lg bg-indigo-500 px-3 font-bold">Send</button></div>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-center gap-3 border-t border-white/5 bg-[#080D1C] px-4 py-3">
        <button onClick={toggleCam} className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold ${cam ? 'bg-emerald-500 text-slate-950' : 'bg-white/10 text-white'}`}>
          {cam ? <><VideoOff className="h-4 w-4" /> Cam ON</> : <><Video className="h-4 w-4" /> Desk Cam</>}
          {!user.isPro && !isAdmin && <Lock className="h-3 w-3 text-amber-400" />}
        </button>
        <button onClick={() => setMute(!mute)} className="rounded-full bg-white/10 p-2.5">{mute ? <VolumeX className="h-4 w-4 text-rose-400" /> : <Volume2 className="h-4 w-4 text-emerald-400" />}</button>
        {!user.isPro && <button onClick={onOpenPro} className="rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2 text-xs font-black text-slate-950">👑 Go Pro</button>}
      </div>
    </div>
  );
}
