/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import ThreeScene from './components/ThreeScene';
import Timeline from './components/Timeline';
import Gallery from './components/Gallery';
import TeacherTributes from './components/TeacherTributes';
import MusicPlayer from './components/MusicPlayer';
import Guestbook from './components/Guestbook';
import ErrorBoundary from './components/ErrorBoundary';
import VideoGallery from './components/VideoGallery';
import SkillsMastered from './components/SkillsMastered';
import FriendsList from './components/FriendsList';
import Poll from './components/Poll';
import Feedback from './components/Feedback';
import Navbar from './components/Navbar';
import { motion, useScroll, useTransform, AnimatePresence } from 'motion/react';
import { ChevronDown, GraduationCap, Sparkles, Plus, ShieldCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { db, auth } from './firebase';
import { doc, getDocFromServer, collection, addDoc, serverTimestamp, getDocs, query, limit } from 'firebase/firestore';

async function testConnection() {
  try {
    // Test connection to Firestore
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration. The client is offline.");
    }
  }
}

export default function App() {
  const containerRef = useRef(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isConfigured, setIsConfigured] = useState(true);
  
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  useEffect(() => {
    // Check if Firebase is configured
    const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
    if (!apiKey || apiKey.includes('PLACEHOLDER')) {
      setIsConfigured(false);
    }

    testConnection();
    
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 500);
    };

    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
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

  return (
    <div ref={containerRef} className="min-h-screen bg-slate-950 text-slate-200 selection:bg-blue-500/30 overflow-x-hidden">
      <Navbar />
      
      {!isConfigured && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[200] w-full max-w-xl px-4">
          <div className="bg-amber-500/10 border border-amber-500/20 backdrop-blur-xl p-4 rounded-2xl flex items-start gap-4 shadow-2xl">
            <div className="p-2 rounded-lg bg-amber-500/20 text-amber-500">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-amber-500 font-bold text-sm">Configuration Required</h4>
              <p className="text-amber-500/80 text-xs mt-1 leading-relaxed">
                Firebase keys are missing. Please add <code className="bg-amber-500/20 px-1 rounded">VITE_FIREBASE_API_KEY</code> and other required variables to the <strong>Secrets</strong> panel in AI Studio settings to enable Guestbook, Polls, and Admin features.
              </p>
            </div>
          </div>
        </div>
      )}

      <ThreeScene />
      
      {/* Hero Section */}
      <section className="h-screen flex flex-col items-center justify-center relative px-4 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-slate-950/20 to-slate-950 pointer-events-none" />
        
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="relative z-10 space-y-8"
        >
          <motion.div 
            animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
            transition={{ duration: 6, repeat: Infinity }}
            className="flex justify-center"
          >
            <div className="p-6 rounded-[2.5rem] bg-blue-500/10 border border-blue-500/20 backdrop-blur-md shadow-2xl shadow-blue-500/5">
              <GraduationCap className="w-20 h-20 text-blue-400" />
            </div>
          </motion.div>

          <div className="space-y-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-widest"
            >
              <Sparkles className="w-3 h-3" />
              The Grand Farewell
            </motion.div>
            <h1 className="text-7xl md:text-9xl font-black tracking-tighter text-white drop-shadow-2xl">
              B.Sc. OPTOMETRY <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">2022-2026</span>
            </h1>
            <p className="text-xl md:text-2xl text-slate-400 max-w-2xl mx-auto font-medium leading-relaxed">
              Celebrating the journey of 20 visionaries who turned dreams into clarity.
              A digital tribute to our shared legacy.
            </p>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <motion.a
              href="#journey"
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              className="px-10 py-5 bg-white text-slate-950 rounded-full font-black text-lg shadow-2xl shadow-white/10 hover:shadow-white/20 transition-all"
            >
              Explore Memories
            </motion.a>
            <motion.a
              href="#guestbook"
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              className="px-10 py-5 bg-slate-900 text-white border border-slate-800 rounded-full font-black text-lg hover:bg-slate-800 transition-all"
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
        <div id="journey" className="scroll-mt-24">
          <Timeline />
        </div>
        
        <div id="batch" className="scroll-mt-24">
          <FriendsList />
        </div>

        <div id="skills" className="scroll-mt-24">
          <SkillsMastered />
        </div>

        <div id="mentors" className="scroll-mt-24">
          <TeacherTributes />
        </div>

        <div id="videos" className="scroll-mt-24">
          <VideoGallery />
        </div>

        <div id="gallery" className="scroll-mt-24">
          <Gallery />
        </div>
        
        <section id="guestbook" className="py-32 px-4 bg-slate-950 relative overflow-hidden scroll-mt-24">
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

        <div id="poll" className="scroll-mt-24">
          <Poll />
        </div>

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

      {/* Scroll to Top */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="fixed bottom-8 left-8 z-50 p-4 rounded-full bg-blue-500 text-white shadow-2xl shadow-blue-500/20 hover:bg-blue-600 transition-colors"
          >
            <ChevronDown className="w-6 h-6 rotate-180" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
