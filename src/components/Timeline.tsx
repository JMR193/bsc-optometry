import { motion } from 'motion/react';
import { Clock, Microscope, ClipboardList, Eye, GraduationCap, Calendar, Heart, Star, Users } from 'lucide-react';
import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';

interface Memory {
  id: string;
  year: string;
  title: string;
  description: string;
  iconName: string;
  color: string;
  order: number;
}

const iconMap: Record<string, any> = {
  Microscope,
  ClipboardList,
  Eye,
  GraduationCap,
  Calendar,
  Heart,
  Star,
  Users,
  Clock
};

export default function Timeline() {
  const [memories, setMemories] = useState<Memory[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'timeline'), orderBy('order', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMemories(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Memory)));
    }, (error) => {
      console.warn("[Firebase] timeline snapshot listener:", error.message);
    });
    return () => unsubscribe();
  }, []);

  if (memories.length === 0) return null;

  return (
    <section className="py-32 px-4 max-w-6xl mx-auto relative overflow-hidden" id="journey">
      {/* Time Machine Background Effect */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div
          animate={{ 
            scale: [1, 1.2, 1],
            rotate: [0, 5, 0],
            opacity: [0.05, 0.1, 0.05]
          }}
          transition={{ duration: 15, repeat: Infinity }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] bg-blue-500/10 rounded-full blur-[150px]"
        />
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,transparent_0%,rgba(2,6,23,0.8)_100%)]" />
      </div>

      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-blue-500/20 to-transparent" />
      
      <div className="text-center mb-24 relative z-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          className="inline-flex items-center justify-center p-6 rounded-[2.5rem] bg-slate-900 border border-slate-800 mb-8 shadow-2xl relative group"
        >
          <div className="absolute inset-0 bg-blue-500/20 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
          <Clock className="w-12 h-12 text-blue-400 relative z-10 animate-pulse" />
        </motion.div>
        <h2 className="text-6xl font-black text-white tracking-tight">Our Storybook Journey</h2>
        <p className="text-slate-400 mt-4 max-w-xl mx-auto text-lg">Every chapter was a brushstroke in the masterpiece of our collective memory.</p>
      </div>

      <div className="relative">
        <div className="absolute left-1/2 transform -translate-x-1/2 h-full w-1 border-l-2 border-dashed border-slate-800" />
        
        <div className="space-y-32">
          {memories.map((memory, index) => {
            const Icon = iconMap[memory.iconName] || Clock;
            return (
              <motion.div
                key={memory.id}
                initial={{ opacity: 0, x: index % 2 === 0 ? 50 : -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className={`flex items-center justify-between w-full ${
                  index % 2 === 0 ? 'flex-row-reverse' : ''
                }`}
              >
                <div className="w-[45%]" />
                
                <div className="z-10 flex items-center justify-center w-20 h-20 rounded-[2rem] bg-slate-900 border-4 border-slate-800 shadow-[0_0_30px_rgba(0,0,0,0.5)] relative group">
                  <div className={`absolute inset-0 ${memory.color} opacity-20 blur-xl rounded-full group-hover:opacity-40 transition-opacity`} />
                  <Icon className="w-10 h-10 text-white relative z-10" />
                </div>

                <div className={`w-[45%] p-10 rounded-[3rem] bg-slate-900/40 backdrop-blur-2xl border border-slate-800/50 shadow-2xl relative group hover:border-blue-500/30 transition-all ${
                  index % 2 === 0 ? 'text-right' : 'text-left'
                }`}>
                  <div className={`absolute -top-4 ${index % 2 === 0 ? 'right-10' : 'left-10'} px-6 py-2 rounded-full text-xs font-black text-white shadow-lg ${memory.color} uppercase tracking-widest`}>
                    {memory.year}
                  </div>
                  <h3 className="text-3xl font-black text-white mb-4 tracking-tight group-hover:text-blue-400 transition-colors">{memory.title}</h3>
                  <p className="text-slate-400 leading-relaxed text-lg font-medium">{memory.description}</p>
                  
                  <div className="absolute -bottom-2 -right-2 w-8 h-8 border-b-2 border-r-2 border-slate-700 rounded-br-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="absolute -top-2 -left-2 w-8 h-8 border-t-2 border-l-2 border-slate-700 rounded-tl-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
