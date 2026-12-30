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
