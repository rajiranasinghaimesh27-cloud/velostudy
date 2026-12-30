import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Video, VideoOff, Volume2, VolumeX, Play, Pause, RotateCcw, LayoutGrid, Users, Share2, Lock, RefreshCw } from 'lucide-react';
import { supabase, SUPER_ADMIN_EMAIL } from './supabase';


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
  const [facing, setFacing] = useState<'environment' | 'user'>('environment');
  const vRef = useRef<HTMLVideoElement | null>(null);
  const sRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const [preset, setPreset] = useState(50);
  const [secs, setSecs] = useState(50 * 60);
  const [run, setRun] = useState(true);
  const [doneSecs, setDoneSecs] = useState(0);
  const [subj, setSubj] = useState('Accounting / General');
  const [aMode, setAMode] = useState<'group' | 'personal'>('group');
  const [soundOn, setSoundOn] = useState(false);
    const [gYt, setGYt] = useState('lTRiuFIWV54');
    useEffect(() => {
    const savedLocal = localStorage.getItem('velostudy_group_yt');
    if (savedLocal) setGYt(savedLocal);
    supabase.from('app_settings').select('group_youtube_id').eq('id', 'global').single().then(({ data }) => {
      if (data?.group_youtube_id) {
        setGYt(data.group_youtube_id);
        localStorage.setItem('velostudy_group_yt', data.group_youtube_id);
      }
    });
    const ch = supabase.channel('global-music').on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'app_settings', filter: 'id=eq.global' }, (p) => {
      const nextId = (p.new as { group_youtube_id?: string }).group_youtube_id;
      if (nextId) {
        setGYt(nextId);
        localStorage.setItem('velostudy_group_yt', nextId);
      }
    }).subscribe();
    return () => { supabase.removeChannel(ch); };
  }, []);

  const [pYt, setPYt] = useState('lTRiuFIWV54');

  const [ytIn, setYtIn] = useState('');
  const [tasks, setTasks] = useState([{ id: '1', text: 'Past Paper MCQ 1-25', done: false }]);
  const [tIn, setTIn] = useState('');
  const [msgs, setMsgs] = useState([{ id: '1', sender: 'Kavindu_AL', text: 'Quiet focus session 📚', pro: true }]);
  const [cIn, setCIn] = useState('');
    const [dailyGoalHrs, setDailyGoalHrs] = useState<number>(() => Number(localStorage.getItem('velostudy_goal_hrs') || '4'));
  const [prevTodayMins] = useState<number>(() => Number(localStorage.getItem('velostudy_today_mins') || '0'));

  const isAdmin = user.email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();

  useEffect(() => {
    if (!run) return;
    const t = setInterval(() => { setSecs((p) => (p > 0 ? p - 1 : 0)); setDoneSecs((p) => p + 1); }, 1000);
    return () => clearInterval(t);
  }, [run]);

  useEffect(() => () => {
    sRef.current?.getTracks().forEach((tr) => tr.stop());
    audioCtxRef.current?.close();
  }, []);

  const startCamera = async (mode: 'environment' | 'user') => {
    sRef.current?.getTracks().forEach((tr) => tr.stop());
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: mode }, audio: false });
      sRef.current = s;
      setCam(true);
      setFacing(mode);
      setTimeout(() => { if (vRef.current) vRef.current.srcObject = s; }, 100);
    } catch {
      alert('Camera permission denied or unavailable.');
    }
  };

  const toggleCam = () => {
    if (!user.isPro && !isAdmin) return onOpenPro();
    if (cam) { sRef.current?.getTracks().forEach((tr) => tr.stop()); sRef.current = null; setCam(false); }
    else startCamera(facing);
  };

  const flipCam = () => startCamera(facing === 'environment' ? 'user' : 'environment');
    const stopRain = () => {
    audioCtxRef.current?.close();
    audioCtxRef.current = null;
  };

  const startRain = () => {
    stopRain();
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const bufferSize = 2 * ctx.sampleRate;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 0.16;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;
      noise.connect(ctx.destination);
      noise.start();
      audioCtxRef.current = ctx;
    } catch {}
  };

  const toggleSound = () => {
    if (soundOn) {
      stopRain();
      setSoundOn(false);
    } else {
      if (aMode === 'personal' && pYt === 'rain-synth') startRain();
      else stopRain();
      setSoundOn(true);
    }
  };


  const leave = () => {
    sRef.current?.getTracks().forEach((tr) => tr.stop());
    audioCtxRef.current?.close();
    onExit(Math.max(1, Math.round(doneSecs / 60)), subj);
  };

    const setAdminYt = async () => {
    const m = ytIn.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([a-zA-Z0-9_-]{11})/);
    if (m) {
      const id = m[1];
      setGYt(id);
      localStorage.setItem('velostudy_group_yt', id);
      setYtIn('');
      await supabase.from('app_settings').upsert({ id: 'global', group_youtube_id: id, updated_at: new Date().toISOString() });
    }
  };


      const [showShareModal, setShowShareModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const shareText = `Join my VeloStudy room "${room.name}"${room.pin ? ` (PIN: ${room.pin})` : ''} & study together!`;
  const shareUrl = window.location.origin;

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: `VeloStudy — ${room.name}`, text: shareText, url: shareUrl });
        return;
      } catch (err: any) {
        if (err?.name === 'AbortError') return;
      }
    }
    setShowShareModal(true);
  };



  const ytId = aMode === 'group' ? gYt : pYt;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#060914] calm-stars text-slate-100">
      <div className="flex items-center justify-between border-b border-white/5 bg-[#080D1C] px-4 py-3">
        <button onClick={leave} className="flex items-center gap-1 rounded-full bg-white/5 px-3 py-1.5 text-xs font-semibold"><ArrowLeft className="h-4 w-4" /> Leave</button>
        <div className="text-center">
          <h2 className="text-sm font-bold">{room.title}</h2>
          <p className="text-[11px] text-slate-400">{PEERS.length + 1} studying {room.pin ? `• PIN: ${room.pin}` : ''}</p>
        </div>
              {showShareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="glass-card w-full max-w-sm rounded-3xl p-5 text-xs">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-serif-display text-2xl text-white">Share <span className="italic text-indigo-300">Study Room</span></h3>
              <button onClick={() => setShowShareModal(false)} className="rounded-full bg-white/10 p-1.5 hover:bg-white/20"><X className="h-4 w-4" /></button>
            </div>
            <p className="mb-4 rounded-xl bg-white/5 p-3 text-slate-300">{shareText}</p>
            <div className="grid grid-cols-2 gap-2 font-bold">
              <a href={'https://whatsapp.com' + encodeURIComponent(shareText + ' ' + shareUrl)} target="_blank" rel="noreferrer" className="rounded-xl bg-emerald-500/20 py-2.5 text-center text-emerald-300 hover:bg-emerald-500/30">WhatsApp</a>
              <a href={'https://t.me' + encodeURIComponent(shareUrl) + '&text=' + encodeURIComponent(shareText)} target="_blank" rel="noreferrer" className="rounded-xl bg-sky-500/20 py-2.5 text-center text-sky-300 hover:bg-sky-500/30">Telegram</a>
              <a href={'https://facebook.com' + encodeURIComponent(shareUrl)} target="_blank" rel="noreferrer" className="rounded-xl bg-indigo-500/20 py-2.5 text-center text-indigo-300 hover:bg-indigo-500/30">Facebook</a>
              <button onClick={() => { navigator.clipboard?.writeText(shareText + ' ' + shareUrl); setCopiedLink(true); setTimeout(() => setCopiedLink(false), 2000); }} className="rounded-xl bg-white/10 py-2.5 text-white hover:bg-white/20">
                {copiedLink ? '✓ Copied!' : '📋 Copy Link'}
              </button>
            </div>
          </div>
        </div>
      )}

        <div className="flex gap-1.5">
          <button onClick={() => setView(view === 'bubbles' ? 'grid' : 'bubbles')} className="flex items-center gap-1 rounded-full bg-indigo-500/20 px-3 py-1.5 text-xs font-semibold text-indigo-300">
            {view === 'bubbles' ? <><LayoutGrid className="h-3.5 w-3.5" /> Grid</> : <><Users className="h-3.5 w-3.5" /> Bubbles</>}
          </button>
          <button onClick={handleNativeShare} className="rounded-full bg-emerald-500/20 p-2 text-emerald-400" title="Share Room Link"><Share2 className="h-4 w-4" /></button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {(() => {
          const totalMins = prevTodayMins + Math.floor(doneSecs / 60);
          const goalMins = Math.max(60, dailyGoalHrs * 60);
          const pct = Math.min(100, Math.round((totalMins / goalMins) * 100));
          return (
            <div className="mx-auto max-w-5xl rounded-2xl border border-indigo-500/25 glass-card p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-indigo-300">🎯 Daily Goal: {Math.floor(totalMins / 60)}h {totalMins % 60}m / {dailyGoalHrs}h ({pct}%)</span>
                <div className="flex items-center gap-1">
                  {[2, 4, 6, 8].map((h) => (
                    <button key={h} onClick={() => { setDailyGoalHrs(h); localStorage.setItem('velostudy_goal_hrs', String(h)); }} className={`rounded-md px-2 py-0.5 font-bold ${dailyGoalHrs === h ? 'bg-indigo-500 text-white' : 'bg-white/5 text-slate-400'}`}>{h}h</button>
                  ))}
                </div>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all" style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })()}

                <div className="glass-card mx-auto max-w-5xl rounded-3xl p-5 text-center">
          <div className="mb-3 flex justify-center gap-2">
            {[25, 50, 90].map((m) => (
              <button
                key={m}
                onClick={() => { setPreset(m); setSecs(m * 60); setRun(true); }}
                className={`rounded-full px-3.5 py-1 text-xs font-bold transition ${preset === m ? 'bg-indigo-500 text-white shadow' : 'bg-white/5 text-slate-400 hover:text-white'}`}
              >
                {m}m
              </button>
            ))}
          </div>

          <div className="relative mx-auto my-2 flex h-44 w-44 items-center justify-center">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 160 160">
              <defs>
                <linearGradient id="timerRing" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="50%" stopColor="#a855f7" />
                  <stop offset="100%" stopColor="#ec4899" />
                </linearGradient>
              </defs>
              <circle cx="80" cy="80" r="68" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
              <circle
                cx="80"
                cy="80"
                r="68"
                fill="none"
                stroke="url(#timerRing)"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={427}
                strokeDashoffset={427 - (427 * Math.max(0, secs)) / Math.max(1, preset * 60)}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono text-4xl font-extrabold tracking-tight text-white">
                {String(Math.floor(secs / 60)).padStart(2, '0')}:{String(secs % 60).padStart(2, '0')}
              </span>
              <span className="mt-1 text-[10px] font-bold uppercase tracking-widest text-indigo-300">
                {run ? '● Deep Focus' : 'Paused'}
              </span>
            </div>
          </div>

          <input
            value={subj}
            onChange={(e) => setSubj(e.target.value)}
            className="mx-auto mb-3.5 block w-56 rounded-xl border border-white/10 bg-[#050814]/80 px-3 py-1.5 text-center text-xs font-semibold text-indigo-200 focus:border-indigo-400 focus:outline-none"
          />

          <div className="flex justify-center gap-3">
            <button
              onClick={() => setRun(!run)}
              className="neon-btn flex items-center gap-1.5 rounded-full px-6 py-2.5 text-xs font-extrabold text-white transition hover:opacity-95"
            >
              {run ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {run ? 'Pause' : 'Start Focus'}
            </button>
            <button
              onClick={() => { setSecs(preset * 60); setRun(false); }}
              className="rounded-full border border-white/10 bg-white/5 p-2.5 text-slate-300 transition hover:bg-white/10"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        </div>


        {view === 'bubbles' ? (
          <div className="mx-auto grid max-w-md grid-cols-3 gap-4">
            <div className="flex flex-col items-center">
              <div className={`relative h-24 w-24 rounded-full border-2 ${user.isPro || isAdmin ? 'border-amber-400' : 'border-indigo-500'} bg-[#10162B] p-1`}>
                {(user.isPro || isAdmin) && <span className="absolute -top-2 left-1/2 -translate-x-1/2 rounded-full bg-amber-400 px-1.5 text-[9px] font-black text-slate-950">👑 PRO</span>}
                {cam ? <video ref={vRef} autoPlay playsInline muted className={`h-full w-full rounded-full object-cover ${facing === 'user' ? 'scale-x-[-1]' : ''}`} /> : <div className="flex h-full items-center justify-center rounded-full bg-indigo-950/60 text-3xl">{user.avatar}</div>}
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
              {cam ? <video ref={vRef} autoPlay playsInline muted className={`h-full w-full object-cover ${facing === 'user' ? 'scale-x-[-1]' : ''}`} /> : <div className="flex h-full flex-col items-center justify-center text-3xl">{user.avatar}<span className="mt-1 text-[10px] text-slate-400">Desk Cam Off</span></div>}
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
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                                <div className="flex gap-1.5">
                  <button onClick={() => { setAMode('group'); stopRain(); }} className={`rounded-full px-3 py-1 ${aMode === 'group' ? 'bg-indigo-500 text-white' : 'bg-white/5 text-slate-400'}`}>Group</button>
                  <button onClick={() => { setAMode('personal'); if (soundOn && pYt === 'rain-synth') startRain(); }} className={`rounded-full px-3 py-1 ${aMode === 'personal' ? 'bg-indigo-500 text-white' : 'bg-white/5 text-slate-400'}`}>Personal</button>
                </div>
                <button onClick={toggleSound} className={`rounded-full px-3.5 py-1 font-bold ${soundOn ? 'bg-emerald-500 text-slate-950' : 'bg-white/10 text-slate-200'}`}>
                  {soundOn ? '🔊 Sound ON' : '▶️ Play Audio'}
                </button>

              </div>
              {aMode === 'group' && isAdmin && (
                <div className="flex gap-1.5 rounded-xl bg-white/5 p-2">
                  <input value={ytIn} onChange={(e) => setYtIn(e.target.value)} placeholder="Admin YouTube URL..." className="flex-1 rounded-lg bg-[#070B16] px-2 py-1 text-xs" />
                  <button onClick={setAdminYt} className="rounded-lg bg-indigo-500 px-3 py-1 font-bold">Set</button>
                </div>
              )}
                            {aMode === 'personal' && (
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { l: '🌧️ Rain', id: 'rain-synth' },
                    { l: '🎹 Lofi', id: 'lTRiuFIWV54' },
                    { l: '🔥 Fire', id: 'L_LUpnjgPso' },
                  ].map((x) => (
                    <button
                      key={x.id}
                      onClick={() => {
                        setPYt(x.id);
                        setSoundOn(true);
                        if (x.id === 'rain-synth') startRain();
                        else stopRain();
                      }}
                      className={`rounded-xl border p-2 ${pYt === x.id ? 'border-indigo-500 bg-indigo-500/20' : 'border-white/10'}`}
                    >
                      {x.l}
                    </button>
                  ))}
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
                                      {soundOn && !(aMode === 'personal' && pYt === 'rain-synth') && (
            <div className="relative mt-2.5 overflow-hidden rounded-xl border border-indigo-500/25 bg-[#070B16] px-3 py-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-indigo-300">🎵 {aMode === 'group' ? 'Group Study Stream • Live' : 'Personal Focus Audio • Live'}</span>
                <span className="text-emerald-400">● Playing</span>
              </div>
              <iframe
                className="pointer-events-none absolute -top-40 left-0 h-1 w-1 opacity-0"
                src={`https://${['www', 'youtube', 'com'].join('.')}/embed/${ytId}?autoplay=1&playsinline=1`}
                allow="autoplay; encrypted-media"
                title="Calm Study Stream"
              />
            </div>
          )}



        </div>
      </div>

      <div className="flex items-center justify-center gap-2.5 border-t border-white/5 bg-[#080D1C] px-4 py-3">
        <button onClick={toggleCam} className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold ${cam ? 'bg-emerald-500 text-slate-950' : 'bg-white/10 text-white'}`}>
          {cam ? <><VideoOff className="h-4 w-4" /> Cam ON</> : <><Video className="h-4 w-4" /> Desk Cam</>}
          {!user.isPro && !isAdmin && <Lock className="h-3 w-3 text-amber-400" />}
        </button>
        {cam && (
          <button onClick={flipCam} className="flex items-center gap-1 rounded-full bg-indigo-500/20 px-3 py-2 text-xs font-bold text-indigo-300">
            <RefreshCw className="h-3.5 w-3.5" /> {facing === 'environment' ? 'Front' : 'Back'}
          </button>
        )}
        <button onClick={toggleSound} className={`rounded-full p-2.5 ${soundOn ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/10 text-slate-300'}`}>
          {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </button>
        {!user.isPro && <button onClick={onOpenPro} className="rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-3.5 py-2 text-xs font-black text-slate-950">👑 Pro</button>}
      </div>
    </div>
  );
}
