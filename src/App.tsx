/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import ThreeScene from './components/ThreeScene';
import Timeline from './components/Timeline';
import Gallery from './components/Gallery';
import TeacherTributes from './components/TeacherTributes';
import MusicPlayer from './components/MusicPlayer';
import AnywhereDoor from './components/AnywhereDoor';
import Guestbook from './components/Guestbook';
import ErrorBoundary from './components/ErrorBoundary';
import VideoGallery from './components/VideoGallery';
import SkillsMastered from './components/SkillsMastered';
import FriendsList from './components/FriendsList';
import Poll from './components/Poll';
import Feedback from './components/Feedback';
import Navbar from './components/Navbar';
import AdminDashboard from './components/AdminDashboard';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, GraduationCap, Sparkles, Plus, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { db, auth } from './firebase';
import firebaseConfigData from '../firebase-applet-config.json';
import { doc, getDocFromServer, collection, addDoc, serverTimestamp, getDocs, query, limit, onSnapshot } from 'firebase/firestore';

interface AppConfig {
  batchName: string;
  batchYear: string;
  announcement: string;
  theme: string;
  sections: { id: string; label: string; enabled: boolean }[];
}

const DEFAULT_CONFIG: AppConfig = {
  batchName: "B.Sc. OPTOMETRY",
  batchYear: "2022-2026",
  announcement: "Celebrating the journey of 20 visionaries who turned dreams into clarity.",
  theme: "default",
  sections: [
    { id: 'timeline', label: 'Journey Timeline', enabled: true },
    { id: 'gallery', label: 'Photo Gallery', enabled: true },
    { id: 'videos', label: 'Video Memories', enabled: true },
    { id: 'mentors', label: 'Teacher Tributes', enabled: true },
    { id: 'batch', label: 'The 20 Visionaries', enabled: true },
    { id: 'guestbook', label: 'Guestbook', enabled: true },
    { id: 'poll', label: 'Batch Polls', enabled: true }
  ]
};

async function testConnection() {
  // Give the network a moment to stabilize
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  try {
    // Test connection to Firestore
    await getDocFromServer(doc(db, 'test', 'connection'));
    console.log("[Firebase] Connection test successful.");
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration. The client is offline.");
    } else {
      console.log("[Firebase] Connection test result:", error);
    }
  }
}

function LoadingScreen() {
  return (
    <div className="fixed inset-0 z-[1000] bg-slate-950 flex flex-col items-center justify-center">
      <div className="relative w-32 h-32 mb-8">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 border-4 border-blue-500/20 rounded-[2.5rem]"
        />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          className="absolute inset-2 border-4 border-purple-500/30 rounded-[2rem]"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <GraduationCap className="w-12 h-12 text-white animate-pulse" />
        </div>
      </div>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, repeat: Infinity, repeatType: "reverse" }}
        className="text-blue-400 font-black uppercase tracking-[0.5em] text-[10px]"
      >
        Initializing Memories...
      </motion.p>
    </div>
  );
}

export default function App() {
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isConfigured, setIsConfigured] = useState(true);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [config, setConfig] = useState<AppConfig>(DEFAULT_CONFIG);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    testConnection();
    
    // Simulate initial load
    const timer = setTimeout(() => setIsLoading(false), 2500);

    // Check if Firebase is configured
    const apiKey = import.meta.env.VITE_FIREBASE_API_KEY || firebaseConfigData.apiKey;
    if (!apiKey || apiKey === "" || apiKey.includes('PLACEHOLDER')) {
      setIsConfigured(false);
    }

    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 500);
    };

    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('scroll', handleScroll);
    window.addEventListener('mousemove', handleMouseMove);

    // Listen to App Config
    const unsubscribeConfig = onSnapshot(doc(db, 'appConfig', 'main'), (snapshot) => {
      if (snapshot.exists()) {
        setConfig(snapshot.data() as AppConfig);
      }
    }, (error) => {
      console.warn("[Firebase] appConfig snapshot listener:", error.message);
    });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
      unsubscribeConfig();
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user && user.email === "jmrsai987@gmail.com") {
        setIsAdmin(true);
      } else {
        setIsAdmin(false);
      }
    });
    return () => unsubscribe();
  }, []);

  if (isLoading) return <LoadingScreen />;

  return (
    <div className={`min-h-screen bg-slate-950 text-slate-200 selection:bg-blue-500/30 overflow-x-hidden theme-${config.theme}`}>
      <Navbar onOpenAdmin={() => setIsAdminOpen(true)} />
      
      <AdminDashboard isOpen={isAdminOpen} onClose={() => setIsAdminOpen(false)} />

      {!isConfigured && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[200] w-full max-w-xl px-4">
          <div className="bg-amber-500/10 border border-amber-500/20 backdrop-blur-xl p-4 rounded-2xl flex items-start gap-4 shadow-2xl">
            <div className="p-2 rounded-lg bg-amber-500/20 text-amber-500">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-amber-500 font-bold text-sm">Firebase Configuration Required</h4>
              <p className="text-amber-500/80 text-xs mt-1 leading-relaxed">
                Firebase credentials are not detected. Add your Firebase keys (<code className="bg-amber-500/20 px-1 rounded">VITE_FIREBASE_API_KEY</code>, etc.) to your <code className="bg-amber-500/20 px-1 rounded">.env</code> file to enable Guestbook, Polls, and Admin synchronization.
              </p>
            </div>
          </div>
        </div>
      )}

      <ThreeScene />
      
      {/* Lens Focus Effect */}
      <motion.div 
        className="fixed inset-0 z-0 pointer-events-none hidden md:block"
        animate={{
          background: `radial-gradient(600px circle at ${mousePos.x}px ${mousePos.y}px, transparent 0%, rgba(15, 23, 42, 0.4) 50%, rgba(15, 23, 42, 0.8) 100%)`
        }}
      />

      {/* Hero Section */}
      <section className="h-screen flex flex-col items-center justify-center relative px-4 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-slate-950/20 to-slate-950 pointer-events-none" />
        
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="relative z-10 space-y-12"
        >
          <motion.div 
            animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
            transition={{ duration: 6, repeat: Infinity }}
            className="flex justify-center"
          >
            <div className="p-8 rounded-[3rem] bg-white/5 border border-white/10 backdrop-blur-xl shadow-[0_0_50px_rgba(255,255,255,0.05)] relative group">
              <div className="absolute inset-0 bg-blue-500/20 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
              <GraduationCap className="w-24 h-24 text-white relative z-10" />
            </div>
          </motion.div>

          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              className="inline-flex items-center gap-3 px-6 py-2 rounded-full bg-white/5 border border-white/10 text-white text-[10px] font-black uppercase tracking-[0.4em] backdrop-blur-md"
            >
              <Sparkles className="w-3 h-3 text-blue-400" />
              The Grand Farewell
            </motion.div>
            <h1 className="text-8xl md:text-[12rem] font-black tracking-tighter text-white leading-[0.8] drop-shadow-[0_0_30px_rgba(255,255,255,0.1)]">
              {config.batchName.split(' ')[0]} <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-white to-purple-500 animate-gradient-x">
                {config.batchYear}
              </span>
            </h1>
            <p className="text-xl md:text-3xl text-slate-300 max-w-3xl mx-auto font-medium leading-relaxed opacity-80">
              {config.announcement}
            </p>
          </div>

          <div className="pt-12 flex flex-col sm:flex-row items-center justify-center gap-6">
            <motion.a
              href="#journey"
              whileHover={{ scale: 1.05, y: -4 }}
              whileTap={{ scale: 0.95 }}
              className="px-12 py-6 bg-white text-slate-950 rounded-full font-black text-xl shadow-[0_20px_40px_rgba(255,255,255,0.1)] hover:shadow-[0_20px_60px_rgba(255,255,255,0.2)] transition-all"
            >
              Explore Memories
            </motion.a>
            <motion.a
              href="#guestbook"
              whileHover={{ scale: 1.05, y: -4 }}
              whileTap={{ scale: 0.95 }}
              className="px-12 py-6 bg-slate-900/50 backdrop-blur-xl text-white border border-white/10 rounded-full font-black text-xl hover:bg-slate-800 transition-all"
            >
              Leave a Message
            </motion.a>
          </div>
        </motion.div>

        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-12 left-1/2 -translate-x-1/2 text-slate-500 flex flex-col items-center gap-2"
        >
          <span className="text-[10px] uppercase tracking-[0.3em] font-bold">Scroll Down</span>
          <ChevronDown className="w-6 h-6" />
        </motion.div>
      </section>

      <main className="relative z-10">
        {config.sections.map((section) => {
          if (!section.enabled) return null;

          switch (section.id) {
            case 'journey':
              return (
                <div key="journey" id="journey" className="scroll-mt-24">
                  <Timeline />
                </div>
              );
            case 'batch':
              return (
                <div key="batch" id="batch" className="scroll-mt-24">
                  <FriendsList />
                </div>
              );
            case 'skills':
              return (
                <div key="skills" id="skills" className="scroll-mt-24">
                  <SkillsMastered />
                </div>
              );
            case 'mentors':
              return (
                <div key="mentors" id="mentors" className="scroll-mt-24">
                  <TeacherTributes />
                </div>
              );
            case 'videos':
              return (
                <div key="videos" id="videos" className="scroll-mt-24">
                  <VideoGallery />
                </div>
              );
            case 'gallery':
              return (
                <div key="gallery" id="gallery" className="scroll-mt-24">
                  <Gallery />
                </div>
              );
            case 'guestbook':
              return (
                <section key="guestbook" id="guestbook" className="py-32 px-4 bg-slate-950 relative overflow-hidden scroll-mt-24">
                  <div className="absolute inset-0 bg-blue-500/5 blur-[120px] rounded-full translate-y-1/2" />
                  <div className="max-w-3xl mx-auto text-center mb-20 relative z-10">
                    <h2 className="text-5xl font-black text-white mb-6 tracking-tight">The Guestbook</h2>
                    <p className="text-slate-400 text-lg">Share your final thoughts, wishes, or favorite memories with the batch of 2026.</p>
                  </div>
                  <div className="relative z-10">
                    <ErrorBoundary>
                      <Guestbook />
                    </ErrorBoundary>
                  </div>
                </section>
              );
            case 'poll':
              return (
                <div key="poll" id="poll" className="scroll-mt-24">
                  <Poll />
                </div>
              );
            default:
              return null;
          }
        })}

        <div id="feedback" className="scroll-mt-24">
          <Feedback />
        </div>
      </main>

      <footer className="py-12 px-4 border-t border-slate-900 bg-slate-950 relative z-10">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center font-bold text-white">
              J
            </div>
            <div>
              <p className="text-white font-bold">JMRSai Technologies</p>
              <p className="text-slate-500 text-xs uppercase tracking-widest">Digital Experiences</p>
            </div>
          </div>
          <p className="text-slate-500 text-sm">
            © 2026 JMRSai Technologies. All rights reserved.
          </p>
          <div className="flex gap-6">
            <a href="#" className="text-slate-400 hover:text-white transition-colors">Instagram</a>
            <a href="#" className="text-slate-400 hover:text-white transition-colors">LinkedIn</a>
            <a href="#" className="text-slate-400 hover:text-white transition-colors">Twitter</a>
          </div>
        </div>
      </footer>

      <MusicPlayer />
      <AnywhereDoor />

      {/* 3D Cursor Follower */}
      <motion.div
        className="fixed top-0 left-0 w-8 h-8 pointer-events-none z-[9999] mix-blend-difference hidden md:block"
        animate={{
          x: mousePos.x - 16,
          y: mousePos.y - 16,
          scale: 1
        }}
        transition={{ type: "spring", damping: 20, stiffness: 250, mass: 0.5 }}
      >
        <div className="w-full h-full bg-white rounded-full opacity-50" />
      </motion.div>
      <motion.div
        className="fixed top-0 left-0 w-2 h-2 pointer-events-none z-[9999] bg-white rounded-full hidden md:block"
        animate={{
          x: mousePos.x - 4,
          y: mousePos.y - 4,
        }}
        transition={{ type: "spring", damping: 30, stiffness: 500, mass: 0.2 }}
      />

      {/* Scroll to Top */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="fixed bottom-28 left-8 z-50 p-4 rounded-2xl bg-yellow-400 text-slate-900 shadow-2xl shadow-yellow-400/20 hover:bg-yellow-500 transition-all duration-300 group"
          >
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-8 h-1 bg-slate-800 rounded-full animate-spin-slow opacity-0 group-hover:opacity-100 transition-opacity" />
            <ChevronDown className="w-6 h-6 rotate-180" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
