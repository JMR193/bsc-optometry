import { motion } from 'motion/react';
import { Eye, Microscope, Activity, ShieldCheck, Search, Zap, Clock, Heart, Star, Users } from 'lucide-react';
import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';

interface Skill {
  id: string;
  name: string;
  iconName: string;
  description: string;
  order: number;
}

const iconMap: Record<string, any> = {
  Eye,
  Microscope,
  Activity,
  ShieldCheck,
  Search,
  Zap,
  Clock,
  Heart,
  Star,
  Users
};

export default function SkillsMastered() {
  const [skills, setSkills] = useState<Skill[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'skills'), orderBy('order', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setSkills(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Skill)));
    }, (error) => {
      console.warn("[Firebase] skills snapshot listener:", error.message);
    });
    return () => unsubscribe();
  }, []);

  if (skills.length === 0) return null;

  return (
    <section className="py-20 px-4">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-4xl font-bold text-white mb-16 text-center tracking-tight">Instruments & Skills Mastered</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {skills.map((skill, index) => {
            const Icon = iconMap[skill.iconName] || Eye;
            return (
              <motion.div
                key={skill.id}
                whileHover={{ y: -10 }}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="p-6 rounded-3xl bg-slate-900/50 backdrop-blur-xl border border-slate-800 flex flex-col items-center text-center group hover:border-blue-500/50 transition-all"
              >
                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center mb-4 group-hover:bg-blue-500/20 transition-colors">
                  <Icon className="w-6 h-6 text-blue-400" />
                </div>
                <h3 className="text-sm font-bold text-white mb-2">{skill.name}</h3>
                <p className="text-[10px] text-slate-500 leading-tight">{skill.description}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
