import React, { useEffect, useState } from 'react';
import {
  Flame, Snowflake, Bell, Crown, Home, Compass, MessageCircle, Trophy, User,
  Star, Plus, Search, Lock, Camera, GraduationCap, LogOut, Bot, Eye, EyeOff, X
} from 'lucide-react';
import { supabase, SUPER_ADMIN_EMAIL } from './supabase';
import { Lang, TRANSLATIONS } from './i18n';
import StudyRoom, { RoomData } from './StudyRoom';
import { StudyReportModal, ProUpgradeModal, TeacherBatchModal, StudyLog } from './ReportAndPro';

const INITIAL_ROOMS: RoomData[] = [
  { id: 'lk-al-com', title: '2027 A/L Commerce Sanctuary', category: 'lk', subtitle: 'Accounting • Econ • BS Quiet Focus', activeCount: 48, youtubeId: 'jfKfPfyJRdk' },
  { id: 'lk-al-sci', title: 'A/L Bio & Maths Deep Focus', category: 'lk', subtitle: 'Physics, Chemistry & Combined Maths', activeCount: 64, youtubeId: 'jfKfPfyJRdk' },
  { id: 'lk-ol', title: 'G.C.E. O/L 2026 Night Owls', category: 'lk', subtitle: 'Maths, Science & English Revision', activeCount: 39, youtubeId: 'mPZkdNFkNps' },
  { id: 'lk-g5', title: '5 ශිෂ්‍යත්වය (Grade 5 Focus)', category: 'lk', subtitle: 'පරිසරය සහ ගණිතය සන්සුන් පුහුණුව', activeCount: 22, youtubeId: 'jfKfPfyJRdk' },
  { id: 'lk-uni', title: 'Sri Lanka Campus & Tech', category: 'lk', subtitle: 'UOM • UOC • USJP • SLIIT Coding', activeCount: 31, youtubeId: 'jfKfPfyJRdk' },
  { id: 'gl-lofi', title: 'Halo Midnight Lofi Global', category: 'global', subtitle: '24/7 Calm Global Study Circle', activeCount: 142, youtubeId: 'jfKfPfyJRdk' },
  { id: 'gl-med', title: 'Global Med & Pre-Med Desk', category: 'global', subtitle: 'Pomodoro 50/10 Silent Accountability', activeCount: 87, youtubeId: 'L_LUpnjgPso' },
];

const PRO_REVIEWS = [
  { name: 'Kavindu Perera', exam: 'A/L 2027 Commerce', streak: 42, avatar: '🧑‍💻', text: 'Live Desk Cam එක ON කරගෙන පාඩම් කරද්දී phone එක අල්ලන්නවත් හිතෙන්නේ නැහැ. දවසට පැය 5ක් ලේසියෙන්ම cover වුණා!' },
  { name: 'Nethmi Silva', exam: 'A/L Bio Science', streak: 31, avatar: '👩‍🔬', text: 'Downloadable PNG Study Report එක අම්මටයි සර්ටයි WhatsApp කළාම මටත් ලොකු motivation එකක් ආවා!' },
  { name: 'Sahan Jayawardena', exam: 'SLIIT Undergraduate', streak: 28, avatar: '👨‍🎓', text: 'Private PIN Room එකේ අපේ batch යාළුවෝ 6 දෙනා හැමදාම රෑ 9–12 පාඩම් කරනවා. 100% calm පරිසරයක්!' },
];

export default function App() {
    const [lang, setLang] = useState<Lang>('en');
  const t = TRANSLATIONS[lang];
  const [sessionUser, setSessionUser] = useState<{ id: string; email: string; name: string } | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [authMsg, setAuthMsg] = useState('');

  const [tab, setTab] = useState<'home' | 'rooms' | 'community' | 'ranking' | 'you'>('home');
  const [country, setCountry] = useState<'lk' | 'global'>('lk');
  const [search, setSearch] = useState('');
  const [starred, setStarred] = useState<string[]>(['lk-al-com']);
  const [rooms, setRooms] = useState<RoomData[]>(INITIAL_ROOMS);
  const [activeRoom, setActiveRoom] = useState<RoomData | null>(null);

  const [isPro, setIsPro] = useState(false);
  const [streak, setStreak] = useState(5);
  const [freezes, setFreezes] = useState(1);
  const [xp, setXp] = useState(1199);
  const [avatar, setAvatar] = useState('🧑‍🎓');
  const [photoUrl, setPhotoUrl] = useState('');
  const [titleBadge, setTitleBadge] = useState('Academic Weapon');
  const [showProModal, setShowProModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showTeacherModal, setShowTeacherModal] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);
    const [showPass, setShowPass] = useState(false);
  const [showStreakModal, setShowStreakModal] = useState(false);
  const [chartRange, setChartRange] = useState<'week' | 'month' | 'year'>('week');
  const [showTitles, setShowTitles] = useState(true);

  const [showAi, setShowAi] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiReply, setAiReply] = useState('Ask me any A/L, O/L, or study planning question!');
  const [rankFilter, setRankFilter] = useState<'lk' | 'global' | 'friends'>('lk');
  const [newRoomTitle, setNewRoomTitle] = useState('');
  const [newRoomPin, setNewRoomPin] = useState('');
  const [posts, setPosts] = useState([
    { id: 'p1', author: 'Kavindu_AL 👑', text: 'Finished 4 hours of Accounting Past Papers today! 🔥', likes: 18 },
    { id: 'p2', author: 'Nethmi_Bio 👑', text: 'Anyone joining 2027 Bio night session at 9 PM?', likes: 12 },
  ]);
  const [postIn, setPostIn] = useState('');
  const [logs, setLogs] = useState<StudyLog[]>([
    { id: 'l1', subject: 'Accounting', minutes: 95, timeRange: '06:00 AM - 07:35 AM', period: 'day' },
    { id: 'l2', subject: 'Economics', minutes: 65, timeRange: '08:00 PM - 09:05 PM', period: 'day' },
    { id: 'l3', subject: 'ICT & Python', minutes: 140, timeRange: 'Weekly Total', period: 'week' },
  ]);
      useEffect(() => {
    const saved = localStorage.getItem('velostudy_saved_user');
    if (saved) {
      try { setSessionUser(JSON.parse(saved)); } catch {}
    }
    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        const u = data.session.user;
        const prof = { id: u.id, email: u.email || '', name: u.user_metadata?.full_name || u.email?.split('@')[0] || 'Student' };
        localStorage.setItem('velostudy_saved_user', JSON.stringify(prof));
        setSessionUser(prof);
      }
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      if (s?.user) {
        const prof = { id: s.user.id, email: s.user.email || '', name: s.user.user_metadata?.full_name || s.user.email?.split('@')[0] || 'Student' };
        localStorage.setItem('velostudy_saved_user', JSON.stringify(prof));
        setSessionUser(prof);
      } else if (event === 'SIGNED_OUT') {
        localStorage.removeItem('velostudy_saved_user');
        setSessionUser(null);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, []);


    const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthMsg('');
    const cleanEmail = email.trim().toLowerCase();
    const accounts: Record<string, { id: string; email: string; name: string; pass: string }> =
      JSON.parse(localStorage.getItem('velostudy_accounts') || '{}');

    try {
      const res = authMode === 'signup'
        ? await supabase.auth.signUp({ email: cleanEmail, password, options: { data: { full_name: fullName || cleanEmail.split('@')[0] } } })
        : await supabase.auth.signInWithPassword({ email: cleanEmail, password });

      if (!res.error) return;
      if (!res.error.message.toLowerCase().includes('fetch')) {
        setAuthMsg(res.error.message);
        return;
      }
    } catch {}

    if (authMode === 'signup') {
      if (accounts[cleanEmail]) {
        setAuthMsg('Account already exists! Please switch to Sign In.');
        return;
      }
      const newAcc = { id: `user-${Date.now()}`, email: cleanEmail, name: fullName || cleanEmail.split('@')[0], pass: password };
      accounts[cleanEmail] = newAcc;
      localStorage.setItem('velostudy_accounts', JSON.stringify(accounts));
          localStorage.setItem('velostudy_saved_user', JSON.stringify({ id: newAcc.id, email: newAcc.email, name: newAcc.name }));

      setSessionUser({ id: newAcc.id, email: newAcc.email, name: newAcc.name });
    } else {
      const acc = accounts[cleanEmail];
      if (!acc || acc.pass !== password) {
        setAuthMsg('Account not found or wrong password. Please Create Free Account first.');
        return;
      }
          localStorage.setItem('velostudy_saved_user', JSON.stringify({ id: acc.id, email: acc.email, name: acc.name }));

      setSessionUser({ id: acc.id, email: acc.email, name: acc.name });
    }
  };



      if (!sessionUser) {
    return (
      <div className="calm-stars min-h-screen px-4 py-6 text-slate-100 md:px-10 md:py-8">
        <div className="mx-auto max-w-6xl space-y-8">
          <header className="glass-card flex items-center justify-between rounded-2xl px-5 py-3.5">
            <div className="flex items-center gap-2.5">
              <div className="neon-btn flex h-9 w-9 items-center justify-center rounded-xl font-black text-white">V</div>
              <div>
                <span className="text-base font-extrabold tracking-tight text-white">VeloStudy</span>
                <span className="ml-2 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">● 248 Live</span>
              </div>
            </div>
            <div className="flex gap-1 rounded-full bg-white/5 p-1 text-[11px] font-bold">
              {(['en', 'si', 'ta'] as Lang[]).map((l) => (
                <button key={l} onClick={() => setLang(l)} className={`rounded-full px-3 py-1 transition ${lang === l ? 'bg-indigo-500 text-white shadow' : 'text-slate-400 hover:text-white'}`}>
                  {l === 'en' ? 'EN' : l === 'si' ? 'සිංහල' : 'தமிழ்'}
                </button>
              ))}
            </div>
          </header>

          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="space-y-6 text-center lg:col-span-7 lg:text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-semibold text-indigo-200">
                <span>🇱🇰 Sri Lanka & 🌍 Global Study Sanctuary</span>
              </div>
              <h1 className="font-serif-display text-5xl leading-[1.06] tracking-tight text-white sm:text-6xl lg:text-7xl">
                Study alone,{' '}
                <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text italic text-transparent">
                  together.
                </span>
              </h1>
              <p className="mx-auto max-w-xl text-xs leading-relaxed text-slate-300 sm:text-sm lg:mx-0">
                A midnight study sanctuary for Sri Lankan A/L, O/L, Campus & Global students. Live desk cams, non-stop ambient focus audio, and verified PNG study reports.
              </p>

              <div className="glass-card rounded-3xl p-5 text-left">
                <div className="mb-3 flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-300">Live Sanctuary Preview</span>
                  <span className="font-semibold text-emerald-400">● 248 Studying Now</span>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                  <div className="rounded-2xl border border-indigo-500/20 bg-[#050814]/80 p-3 text-center sm:col-span-1">
                    <p className="font-mono text-2xl font-extrabold text-white">50:00</p>
                    <p className="mt-1 text-[10px] text-indigo-300">Deep Focus</p>
                  </div>
                  <div className="rounded-2xl border border-amber-400/25 bg-[#050814]/70 p-3 text-center">
                    <p className="text-base">👨🏽‍💻 <span className="text-xs font-bold text-white">Kavindu 👑</span></p>
                    <p className="mt-1 text-[10px] text-slate-400">A/L Accounting</p>
                  </div>
                  <div className="rounded-2xl border border-amber-400/25 bg-[#050814]/70 p-3 text-center">
                    <p className="text-base">👩🏽‍🔬 <span className="text-xs font-bold text-white">Nethmi 👑</span></p>
                    <p className="mt-1 text-[10px] text-slate-400">A/L Biology</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-[#050814]/70 p-3 text-center">
                    <p className="text-base">🎓 <span className="text-xs font-bold text-white">Sahan</span></p>
                    <p className="mt-1 text-[10px] text-slate-400">SLIIT Coding</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="glass-card rounded-2xl p-3.5">
                  <p className="text-xl">🎥</p>
                  <p className="mt-1 text-xs font-bold text-white">Desk Cams</p>
                  <p className="mt-0.5 text-[10px] text-slate-400">Front & Back Flip</p>
                </div>
                <div className="glass-card rounded-2xl p-3.5">
                  <p className="text-xl">📊</p>
                  <p className="mt-1 text-xs font-bold text-white">PNG Reports</p>
                  <p className="mt-0.5 text-[10px] text-slate-400">Verified Hours</p>
                </div>
                <div className="glass-card rounded-2xl p-3.5">
                  <p className="text-xl">🎓</p>
                  <p className="mt-1 text-xs font-bold text-white">Batch Hub</p>
                  <p className="mt-0.5 text-[10px] text-slate-400">Top 30 Ranking</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <form onSubmit={handleAuth} className="glass-card space-y-4 rounded-3xl p-6 sm:p-7">
                <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[#050814]/80 p-1.5 text-xs font-bold">
                  <button type="button" onClick={() => setAuthMode('signup')} className={`rounded-xl py-2.5 transition ${authMode === 'signup' ? 'bg-indigo-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}>
                    Create Free Account
                  </button>
                  <button type="button" onClick={() => setAuthMode('login')} className={`rounded-xl py-2.5 transition ${authMode === 'login' ? 'bg-indigo-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}>
                    Sign In
                  </button>
                </div>

                {authMode === 'signup' && (
                  <input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your Name / Study Nickname" className="w-full rounded-xl border border-white/10 bg-[#050814]/80 px-4 py-3.5 text-xs text-white placeholder-slate-500 focus:border-indigo-400 focus:outline-none" required />
                )}
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" className="w-full rounded-xl border border-white/10 bg-[#050814]/80 px-4 py-3.5 text-xs text-white placeholder-slate-500 focus:border-indigo-400 focus:outline-none" required />
                <div className="relative">
                  <input type={showPass ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (min 6 chars)" className="w-full rounded-xl border border-white/10 bg-[#050814]/80 px-4 py-3.5 pr-11 text-xs text-white placeholder-slate-500 focus:border-indigo-400 focus:outline-none" required />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3.5 top-3.5 text-slate-400 hover:text-white">
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {authMsg && <p className="rounded-xl bg-amber-500/10 px-3 py-2 text-center text-xs font-medium text-amber-300">{authMsg}</p>}
                <button type="submit" className="neon-btn w-full rounded-2xl py-3.5 text-sm font-extrabold text-white transition hover:opacity-95">
                  Enter Study Sanctuary →
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }

  

  
  const isAdmin = sessionUser.email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();
    const todayMins = logs.filter((l) => l.period === 'day').reduce((a, b) => a + b.minutes, 0);
  const weekMins = logs.reduce((a, b) => a + b.minutes, 0) + todayMins;

  const filteredRooms = rooms.filter(
    (r) => (r.category === country || r.category === 'private' || r.category === 'teacher') &&
      (r.title.toLowerCase().includes(search.toLowerCase()) || r.subtitle.toLowerCase().includes(search.toLowerCase()))
  );

  const handleExitRoom = (mins: number, subject: string) => {
    setActiveRoom(null);
    setXp((x) => x + mins * 4);
    setLogs([{ id: String(Date.now()), subject, minutes: mins, timeRange: 'Just now', period: 'day' }, ...logs]);
  };

  return (
    <div className="min-h-screen bg-[#070B16] calm-stars pb-24 text-slate-100">
      {activeRoom && (
        <StudyRoom
          room={activeRoom}
          user={{ id: sessionUser.id, name: sessionUser.name, email: sessionUser.email, avatar: photoUrl || avatar, isPro: isPro || isAdmin, streak, titleBadge }}
          onExit={handleExitRoom}
          onOpenPro={() => setShowProModal(true)}
        />
      )}
      {showProModal && <ProUpgradeModal onClose={() => setShowProModal(false)} onActivateDemo={() => { setIsPro(true); setShowProModal(false); }} />}
      {showReportModal && <StudyReportModal user={{ name: sessionUser.name, avatar, streak, isPro: isPro || isAdmin, rank: 14 }} logs={logs} onClose={() => setShowReportModal(false)} onOpenPro={() => { setShowReportModal(false); setShowProModal(true); }} />}
      {showTeacherModal && <TeacherBatchModal onClose={() => setShowTeacherModal(false)} />}

      {/* Top Buggyverse-Style Header */}
      <header className="sticky top-0 z-30 border-b border-white/5 bg-[#080D1C]/90 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500 text-xs font-black">V</span>
            <span className="text-sm font-extrabold">VeloStudy</span>
            {(isPro || isAdmin) && <span className="rounded-full bg-amber-400 px-1.5 py-0.5 text-[9px] font-black text-slate-950">👑 PRO</span>}
          </div>
          <div className="flex items-center gap-2 text-xs">
                        <button onClick={() => setShowStreakModal(true)} className="rounded-full bg-orange-500/15 px-2.5 py-1 font-bold text-orange-300 hover:bg-orange-500/25">🔥 {streak}</button>
            <button onClick={() => setShowStreakModal(true)} className="rounded-full bg-sky-500/15 px-2.5 py-1 font-bold text-sky-300 hover:bg-sky-500/25">💎 {freezes}</button>

            <button onClick={() => setShowNotifs(!showNotifs)} className="relative rounded-full bg-white/5 p-1.5 text-slate-300">
              <Bell className="h-4 w-4" />
              <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-rose-500" />
            </button>
          </div>
        </div>
        {showNotifs && (
          <div className="mx-auto mt-2 max-w-7xl rounded-2xl border border-indigo-500/30 bg-[#0D1429] p-3 text-xs">
            <p className="font-bold text-indigo-300">🔔 Strict Study Guardian ({lang.toUpperCase()})</p>
            <p className="mt-1 text-slate-200">{t.alarm5Min}</p>
          </div>
        )}
      </header>

            <main className="mx-auto max-w-7xl px-4 pt-6 space-y-5">
        {showStreakModal && (
          <div className="rounded-3xl border border-orange-500/30 bg-[#0D1429] p-4 text-xs shadow-xl">
            <div className="flex items-center justify-between">
              <p className="font-extrabold text-orange-300">🔥 {streak}-Day Study Streak & 💎 {freezes} Streak Freeze</p>
              <button onClick={() => setShowStreakModal(false)} className="rounded-full bg-white/10 p-1"><X className="h-3.5 w-3.5" /></button>
            </div>
            <p className="mt-1.5 text-slate-300">Study at least 25 minutes daily to keep your flame alive! Use a 💎 Streak Freeze if you miss a day.</p>
            <div className="mt-3 flex gap-2">
              <button onClick={() => { if (xp >= 200) { setXp(xp - 200); setFreezes(freezes + 1); } }} className="rounded-xl bg-sky-500/20 px-3 py-1.5 font-bold text-sky-300">💎 Buy Freeze (200 XP)</button>
              <button onClick={() => { setShowStreakModal(false); setShowProModal(true); }} className="rounded-xl bg-amber-400/20 px-3 py-1.5 font-bold text-amber-300">👑 Get 5 Freezes with Pro</button>
            </div>
          </div>
        )}

        {tab === 'home' && (
          <>
            <div className="flex items-center justify-between">
              <div className="flex gap-1 rounded-full bg-white/5 p-1 text-[11px]">
                            {(['en', 'si', 'ta'] as Lang[]).map((l) => (

                  <button key={l} onClick={() => setLang(l)} className={`rounded-full px-2.5 py-0.5 font-semibold ${lang === l ? 'bg-indigo-500 text-white' : 'text-slate-400'}`}>
                    {l === 'si' ? 'සිංහල' : l === 'ta' ? 'தமிழ்' : 'EN'}
                  </button>
                ))}
              </div>
              <button onClick={() => setShowTeacherModal(true)} className="flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold text-emerald-300">
                <GraduationCap className="h-3.5 w-3.5" /> {t.teacherHub}
              </button>
            </div>
                      <div className="glass-card relative overflow-hidden rounded-3xl p-5">
            <div className="flex items-center justify-between">
              <div>
                <span className="rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-300">
                  Midnight Sanctuary
                </span>
                <h2 className="font-serif-display mt-1.5 text-3xl text-white">
                  Ready to <span className="italic text-purple-300">lock in?</span>
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">Jump straight into a solo or live desk-cam session.</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/30 to-pink-500/30 text-2xl">
                🪐
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button
                onClick={() => setActiveRoom({ id: 'solo-25', name: 'Solo 25m Sprint', subtitle: 'Pomodoro Focus', category: 'country', members: 1, isPrivate: false })}
                className="neon-btn rounded-2xl py-3 text-xs font-extrabold text-white transition hover:opacity-95"
              >
                ⚡ Start 25m Focus
              </button>
              <button
                onClick={() => setTab('rooms')}
                className="rounded-2xl border border-white/15 bg-white/5 py-3 text-xs font-bold text-white transition hover:bg-white/10"
              >
                🎥 Join Live Rooms
              </button>
            </div>
          </div>


                      <div className="rounded-3xl border border-white/10 glass-card p-5 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-slate-400">
                  {chartRange === 'week' ? 'This week' : chartRange === 'month' ? 'This month' : 'This year'}
                </p>
                <p className="text-[11px] text-slate-500">Total focus time</p>
                <div className="mt-1 flex items-center gap-3">
                  <span className="font-mono text-3xl font-extrabold tracking-tight text-white">
                    {chartRange === 'week'
                      ? `${String(Math.floor(weekMins / 60)).padStart(2, '0')}:${String(weekMins % 60).padStart(2, '0')}`
                      : chartRange === 'month'
                      ? '42:15'
                      : '318:40'}
                  </span>
                  <div className="flex rounded-xl bg-white/5 p-1 text-[11px] font-semibold">
                    {(['week', 'month', 'year'] as const).map((r) => (
                      <button
                        key={r}
                        onClick={() => setChartRange(r)}
                        className={`rounded-lg px-2.5 py-1 capitalize transition ${
                          chartRange === r ? 'bg-white/15 text-white shadow' : 'text-slate-400'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <button onClick={() => setShowReportModal(true)} className="rounded-xl bg-indigo-500/20 px-2.5 py-1 text-[11px] font-bold text-indigo-300">
                📄 Report
              </button>
            </div>

            <div className="relative mt-4 h-40 w-full">
              <svg viewBox="0 0 350 130" className="h-full w-full overflow-visible">
                <defs>
                  <linearGradient id="waveStroke" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="50%" stopColor="#c084fc" />
                    <stop offset="100%" stopColor="#f472b6" />
                  </linearGradient>
                  <linearGradient id="waveFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#a855f7" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#a855f7" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d={
                    chartRange === 'week'
                      ? 'M 10,115 C 60,115 95,112 125,75 C 150,42 162,15 175,15 C 188,15 202,55 225,112 C 255,115 300,115 335,110 L 335,125 L 10,125 Z'
                      : chartRange === 'month'
                      ? 'M 10,105 C 70,80 110,95 165,45 C 215,15 265,65 335,35 L 335,125 L 10,125 Z'
                      : 'M 10,110 C 80,95 140,60 205,50 C 260,40 300,20 335,18 L 335,125 L 10,125 Z'
                  }
                  fill="url(#waveFill)"
                />
                <path
                  d={
                    chartRange === 'week'
                      ? 'M 10,115 C 60,115 95,112 125,75 C 150,42 162,15 175,15 C 188,15 202,55 225,112 C 255,115 300,115 335,110'
                      : chartRange === 'month'
                      ? 'M 10,105 C 70,80 110,95 165,45 C 215,15 265,65 335,35'
                      : 'M 10,110 C 80,95 140,60 205,50 C 260,40 300,20 335,18'
                  }
                  fill="none"
                  stroke="url(#waveStroke)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <circle cx="335" cy={chartRange === 'week' ? 110 : chartRange === 'month' ? 35 : 18} r="6" fill="#ffffff" />
                <circle cx="335" cy={chartRange === 'week' ? 110 : chartRange === 'month' ? 35 : 18} r="11" fill="#f472b6" fillOpacity="0.3" />
              </svg>
              <span className="absolute right-0 top-20 rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-bold text-white">
                {todayMins}m
              </span>
            </div>

            <div className="mt-1 grid grid-cols-7 text-center text-[11px] font-semibold text-slate-400">
              {['Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed'].map((d, i) => (
                <span key={d} className={i === 6 ? 'rounded-lg bg-white/10 py-0.5 text-white' : 'py-0.5'}>
                  {d}
                </span>
              ))}
            </div>
          </div>
          <div className="rounded-3xl border border-white/10 glass-card p-4">
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Recent Achievements</h3>
              <button onClick={() => setTab('you')} className="text-xs font-semibold text-slate-400 hover:text-white">
                View all ›
              </button>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-white/5 bg-[#131B34] p-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/15 text-xl">⚔️</div>
              <div>
                <p className="text-xs font-bold text-amber-300">Academic Weapon</p>
                <p className="text-[11px] text-slate-400">4+ hours of focused study in a single day.</p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 glass-card p-4">
            <button onClick={() => setShowTitles(!showTitles)} className="flex w-full items-center justify-between text-left">
              <div>
                <h3 className="text-sm font-bold text-white">Progression & Titles</h3>
                <p className="text-[11px] text-slate-400">{titleBadge} • Level {Math.max(1, Math.floor(xp / 100))}</p>
              </div>
              <span className="rounded-lg bg-white/5 px-2 py-1 text-xs text-slate-300">{showTitles ? '⌃' : '⌄'}</span>
            </button>
            {showTitles && (
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <div className="rounded-2xl border border-white/5 bg-[#131B34] p-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">LEVEL</p>
                  <p className="mt-1 text-xl font-black text-white">{Math.max(1, Math.floor(xp / 100))}</p>
                </div>
                <div className="rounded-2xl border border-white/5 bg-[#131B34] p-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">VELO COINS</p>
                  <p className="mt-1 text-xl font-black text-amber-400">🪙 {xp}</p>
                </div>
              </div>
            )}
          </div>


            <div className="rounded-2xl border border-white/10 glass-card p-4">
              <h3 className="text-xs font-bold text-slate-300">👥 Study Friends</h3>
              <div className="mt-2.5 flex gap-3 overflow-x-auto text-center text-[11px]">
                {[{ n: 'Kavindu_AL', a: '🧑‍💻', s: 'Studying' }, { n: 'Nethmi_Bio', a: '👩‍🔬', s: '50m Timer' }, { n: 'Sahan_ICT', a: '👨‍🎓', s: 'Online' }].map((f) => (
                  <div key={f.n} className="shrink-0 rounded-2xl bg-white/5 px-4 py-2.5">
                    <div className="text-2xl">{f.a}</div>
                    <p className="mt-1 font-bold text-white">{f.n}</p>
                    <p className="text-[10px] text-emerald-400">● {f.s}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-300">🔥 Recommended Study Rooms</h3>
                <button onClick={() => setTab('rooms')} className="text-xs text-indigo-400">See all →</button>
              </div>
              {rooms.slice(0, 3).map((r) => (
                <div key={r.id} onClick={() => setActiveRoom(r)} className="flex cursor-pointer items-center justify-between rounded-2xl border border-white/10 bg-[#0C1224] p-3.5 hover:border-indigo-500/40">
                  <div>
                    <p className="text-sm font-bold text-white">{r.title}</p>
                    <p className="text-xs text-slate-400">{r.subtitle}</p>
                  </div>
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-300">● {r.activeCount}</span>
                </div>
              ))}
            </div>
           
          </>
        )}

        {tab === 'rooms' && (
           
         <div className="space-y-4">

          
              <div className="glass-card rounded-3xl p-4">
                <h2 className="font-serif-display text-3xl text-white">Study <span className="italic text-purple-300">Sanctuaries</span></h2>
                <p className="text-xs text-slate-400">Join live Sri Lankan A/L, O/L & Global focus rooms.</p>
              </div>

            <div className="flex items-center justify-between">
              <div className="flex gap-1.5 rounded-full bg-white/5 p-1 text-xs">
                <button onClick={() => setCountry('lk')} className={`rounded-full px-3.5 py-1.5 font-bold ${country === 'lk' ? 'bg-indigo-500 text-white' : 'text-slate-400'}`}>{t.sriLanka}</button>
                <button onClick={() => setCountry('global')} className={`rounded-full px-3.5 py-1.5 font-bold ${country === 'global' ? 'bg-indigo-500 text-white' : 'text-slate-400'}`}>{t.global}</button>
              </div>
              <button onClick={() => setShowTeacherModal(true)} className="rounded-full bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-300">🎓 Teacher Batch</button>
            </div>

            <div className="relative">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search A/L, O/L, Campus, Coding..." className="w-full rounded-2xl border border-white/10 bg-[#0C1224] py-2.5 pl-10 pr-4 text-xs text-white" />
            </div>

            <div className="rounded-2xl border border-white/10 glass-card p-3.5 space-y-2">
              <p className="text-xs font-bold text-amber-300">🔐 Create Private PIN Room {(isPro || isAdmin) ? '' : '(Pro 👑)'}</p>
              <div className="flex gap-2">
                <input value={newRoomTitle} onChange={(e) => setNewRoomTitle(e.target.value)} placeholder="Room name..." className="flex-1 rounded-xl bg-[#070B16] px-3 py-2 text-xs" />
                <input value={newRoomPin} onChange={(e) => setNewRoomPin(e.target.value)} placeholder="PIN" className="w-16 rounded-xl bg-[#070B16] px-2.5 py-2 text-center text-xs" />
                <button
                  onClick={() => {
                    if (!isPro && !isAdmin) return setShowProModal(true);
                    if (!newRoomTitle.trim()) return;
                    const nr: RoomData = { id: `priv-${Date.now()}`, title: newRoomTitle, category: 'private', subtitle: 'Private PIN Study Group', activeCount: 1, pin: newRoomPin || '1234' };
                    setRooms([nr, ...rooms]);
                    setNewRoomTitle(''); setNewRoomPin('');
                    setActiveRoom(nr);
                  }}
                  className="rounded-xl bg-indigo-500 px-3.5 py-2 text-xs font-bold text-white"
                >
                  Create
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              {filteredRooms.map((r) => (
                <div key={r.id} className="flex items-center justify-between rounded-2xl border border-white/10 glass-card p-3.5">
                  <div onClick={() => setActiveRoom(r)} className="flex-1 cursor-pointer">
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-bold text-white">{r.title}</p>
                      {r.pin && <Lock className="h-3 w-3 text-amber-400" />}
                    </div>
                    <p className="text-xs text-slate-400">{r.subtitle}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => setStarred(starred.includes(r.id) ? starred.filter((x) => x !== r.id) : [...starred, r.id])} className="p-1.5 text-amber-300">
                      <Star className={`h-4 w-4 ${starred.includes(r.id) ? 'fill-amber-400' : ''}`} />
                    </button>
                    <button onClick={() => setActiveRoom(r)} className="rounded-full bg-indigo-500 px-3.5 py-1.5 text-xs font-bold text-white">Join</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'community' && (
                      <div className="space-y-3">

              <div className="glass-card rounded-3xl p-4">
                <h2 className="font-serif-display text-3xl text-white">Study <span className="italic text-purple-300">Feed</span></h2>
                <p className="text-xs text-slate-400">Share daily milestones with Sri Lankan & Global students.</p>
              </div>


          
            <div className="flex gap-2">
              <input value={postIn} onChange={(e) => setPostIn(e.target.value)} placeholder="Share your study milestone or review..." className="flex-1 rounded-2xl border border-white/10 bg-[#0C1224] px-3.5 py-2.5 text-xs text-white" />
              <button onClick={() => { if (postIn.trim()) { setPosts([{ id: String(Date.now()), author: `${sessionUser.name}${isPro ? ' 👑' : ''}`, text: postIn, likes: 1 }, ...posts]); setPostIn(''); } }} className="rounded-2xl bg-indigo-500 px-4 text-xs font-bold">Post</button>
            </div>
            {posts.map((p) => (
              <div key={p.id} className="rounded-2xl border border-white/10 glass-card p-4 text-xs">
                <p className="font-bold text-indigo-300">{p.author}</p>
                <p className="mt-1.5 text-slate-200">{p.text}</p>
                <button onClick={() => setPosts(posts.map((x) => x.id === p.id ? { ...x, likes: x.likes + 1 } : x))} className="mt-2.5 rounded-full bg-white/5 px-3 py-1 text-[11px] text-rose-300">❤️ {p.likes}</button>
              </div>
            ))}
          </div>
        )}
                  {tab === 'ranking' && (
            <div className="space-y-4">
              <div className="glass-card rounded-3xl p-5 text-center">
                <span className="rounded-full bg-amber-400/15 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-amber-300">
                  Monthly Leaderboard • 2026-12
                </span>
                <h2 className="font-serif-display mt-2 text-3xl text-white">
                  Top <span className="italic text-amber-300">Disciplined</span> Scholars
                </h2>

                <div className="my-3 flex justify-center gap-1.5 rounded-2xl bg-[#050814]/80 p-1 text-xs font-bold">
                  {(['lk', 'global', 'friends'] as const).map((f) => (
                    <button
                      key={f}
                      onClick={() => setRankFilter(f)}
                      className={`flex-1 rounded-xl py-2 transition ${
                        rankFilter === f ? 'bg-indigo-500 text-white shadow' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {f === 'lk' ? '🇱🇰 Sri Lanka' : f === 'global' ? '🌍 Global' : '👥 Friends'}
                    </button>
                  ))}
                </div>

                {(() => {
                  const podium =
                    rankFilter === 'lk'
                      ? [
                          { r: '#2', n: 'Nethmi_Bio', h: '399:45', m: '🥈' },
                          { r: '#1', n: 'Kavindu_AL', h: '433:04', m: '👑' },
                          { r: '#3', n: 'Sahan_IT', h: '387:34', m: '🥉' },
                        ]
                      : rankFilter === 'global'
                      ? [
                          { r: '#2', n: 'Yuki_Tokyo', h: '468:12', m: '🥈' },
                          { r: '#1', n: 'Minjun_KR', h: '512:40', m: '👑' },
                          { r: '#3', n: 'Aarav_IIT', h: '449:05', m: '🥉' },
                        ]
                      : [
                          { r: '#2', n: 'Nethmi Silva', h: '42:10', m: '🥈' },
                          { r: '#1', n: 'Kavindu Perera', h: '54:20', m: '👑' },
                          { r: '#3', n: sessionUser.name, h: `${String(Math.floor(weekMins / 60)).padStart(2, '0')}:${String(weekMins % 60).padStart(2, '0')}`, m: '🥉' },
                        ];
                  return (
                    <div className="mt-4 grid grid-cols-3 items-end gap-2">
                      <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                        <div className="text-2xl">{podium[0].m}</div>
                        <p className="mt-1 truncate text-xs font-bold text-white">{podium[0].n}</p>
                        <p className="font-mono text-[11px] text-slate-400">{podium[0].h}</p>
                      </div>
                      <div className="rounded-2xl border border-amber-400/40 bg-gradient-to-b from-amber-400/20 to-amber-500/5 p-4 shadow-lg">
                        <div className="text-3xl">{podium[1].m}</div>
                        <p className="mt-1 truncate text-xs font-extrabold text-amber-300">{podium[1].r} {podium[1].n}</p>
                        <p className="font-mono text-xs font-bold text-white">{podium[1].h}</p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                        <div className="text-2xl">{podium[2].m}</div>
                        <p className="mt-1 truncate text-xs font-bold text-white">{podium[2].n}</p>
                        <p className="font-mono text-[11px] text-slate-400">{podium[2].h}</p>
                      </div>
                    </div>
                  );
                })()}
              </div>

              <div className="glass-card space-y-2 rounded-3xl p-4 text-xs">
                {(rankFilter === 'lk'
                  ? [
                      { r: '#4', n: 'Tharushi_OL 👑', h: '342:10', s: 27, me: false },
                      { r: '#5', n: 'Dinesh_Med', h: '318:50', s: 19, me: false },
                      { r: '#14', n: `${sessionUser.name} (You)`, h: `${String(Math.floor(weekMins / 60)).padStart(2, '0')}:${String(weekMins % 60).padStart(2, '0')}`, s: streak, me: true },
                    ]
                  : rankFilter === 'global'
                  ? [
                      { r: '#4', n: 'Elena_UK 👑', h: '412:30', s: 41, me: false },
                      { r: '#5', n: 'Lucas_DE', h: '395:15', s: 33, me: false },
                      { r: '#128', n: `${sessionUser.name} (You)`, h: `${String(Math.floor(weekMins / 60)).padStart(2, '0')}:${String(weekMins % 60).padStart(2, '0')}`, s: streak, me: true },
                    ]
                  : [
                      { r: '#4', n: 'Sahan Jayawardena', h: '14:25', s: 9, me: false },
                    ]
                ).map((x) => (
                  <div
                    key={x.r}
                    className={`flex items-center justify-between rounded-2xl px-3.5 py-3 ${
                      x.me ? 'border border-indigo-400/40 bg-indigo-500/15' : 'bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono font-extrabold text-indigo-300">{x.r}</span>
                      <span className="font-bold text-white">{x.n}</span>
                    </div>
                    <span className="font-mono text-slate-300">{x.h} • 🔥{x.s}</span>
                  </div>
                ))}
              </div>
            </div>
          )}


        {tab === 'you' && (
          <div className="space-y-4">
            <div className="rounded-3xl border border-white/10 glass-card p-5">
              <div className="flex items-center gap-4">
                <label className="relative flex h-16 w-16 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-indigo-400 bg-indigo-950 text-3xl">
                  {photoUrl ? <img src={photoUrl} alt="Profile" className="h-full w-full object-cover" /> : avatar}
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) setPhotoUrl(URL.createObjectURL(f)); }} />
                  <span className="absolute bottom-0 right-0 rounded-full bg-indigo-500 p-1"><Camera className="h-3 w-3 text-white" /></span>
                </label>
                <div className="flex-1">
                  <h2 className="text-base font-extrabold text-white">{sessionUser.name} {(isPro || isAdmin) && '👑'}</h2>
                  <p className="text-xs text-indigo-300">🏅 {titleBadge} • Level {Math.floor(xp / 200)}</p>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500" style={{ width: `${(xp % 200) / 2}%` }} />
                  </div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                <button onClick={() => setShowReportModal(true)} className="rounded-2xl bg-indigo-500 py-2.5 font-bold text-white">📊 Download Study Report</button>
                <button onClick={() => setShowProModal(true)} className="rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 py-2.5 font-black text-slate-950">👑 {isPro ? 'Pro Active' : 'Upgrade Pro'}</button>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 glass-card p-4 text-xs">
              <p className="mb-2 font-bold text-slate-300">🎖️ Unlockable Titles (Tap to Equip)</p>
              <div className="flex flex-wrap gap-1.5">
                {['Academic Weapon', 'Midnight Oil Burner', 'Early Bird', 'Streak Sentinel', 'Centurion 100h', 'Camera Champ'].map((tl) => (
                  <button key={tl} onClick={() => setTitleBadge(tl)} className={`rounded-full px-3 py-1 font-semibold ${titleBadge === tl ? 'bg-indigo-500 text-white' : 'bg-white/5 text-slate-400'}`}>{tl}</button>
                ))}
              </div>
            </div>
                      <div className="glass-card rounded-3xl p-4 text-xs">
            <p className="font-serif-display text-2xl text-white">⭐ Member <span className="italic text-amber-300">Review</span></p>
            <p className="mt-0.5 text-[11px] text-slate-400">Share your VeloStudy experience on the public showcase.</p>
            <button
              onClick={() => (isPro || isAdmin ? setPosts([{ id: Date.now(), author: `${sessionUser.name} 👑`, text: '⭐ 5.0 Verified Pro Review: Best calm study platform for A/L & University focus!', likes: 1 }, ...posts]) : setShowProModal(true))}
              className="neon-btn mt-3 w-full rounded-2xl py-2.5 font-extrabold text-white"
            >
              {isPro || isAdmin ? '✨ Post Verified 5★ Review' : '🔒 Upgrade to Pro to Review'}
            </button>
          </div>


            <button onClick={() => supabase.auth.signOut()} className="flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-500/20 bg-rose-950/20 py-3 text-xs font-bold text-rose-300">
              <LogOut className="h-4 w-4" /> Sign Out
            </button>
          </div>
        )}
      </main>

      <button onClick={() => setShowAi(!showAi)} className="fixed bottom-20 right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-xl">
        <Bot className="h-6 w-6" />
      </button>
      {showAi && (
        <div className="fixed bottom-36 right-4 z-40 w-72 rounded-2xl border border-indigo-500/30 bg-[#0D1429] p-3.5 text-xs shadow-2xl">
          <p className="font-bold text-indigo-300">🤖 VeloStudy AI Mentor</p>
          <p className="mt-1.5 text-slate-300">{aiReply}</p>
          <div className="mt-2 flex gap-1.5">
            <input value={aiPrompt} onChange={(e) => setAiPrompt(e.target.value)} placeholder="Ask study tip..." className="flex-1 rounded-lg bg-[#070B16] px-2.5 py-1.5" />
            <button onClick={() => { if (aiPrompt.trim()) { setAiReply(`Focus on 50m active recall for "${aiPrompt}", then solve 5 past paper questions! 🔥`); setAiPrompt(''); } }} className="rounded-lg bg-indigo-500 px-2.5 font-bold">Ask</button>
          </div>
        </div>
      )}

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#080D1C]/95 px-2 py-2 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl justify-around text-[10px] font-semibold">
          {[
            { id: 'home', icon: Home, label: t.home },
            { id: 'rooms', icon: Compass, label: t.rooms },
            { id: 'community', icon: MessageCircle, label: t.messages },
            { id: 'ranking', icon: Trophy, label: t.ranking },
            { id: 'you', icon: User, label: t.you },
          ].map((item) => (
            <button key={item.id} onClick={() => setTab(item.id as typeof tab)} className={`flex flex-col items-center gap-1 px-3 py-1 ${tab === item.id ? 'text-indigo-400' : 'text-slate-400'}`}>
              <item.icon className="h-5 w-5" />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
