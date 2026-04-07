import { motion } from 'motion/react';
import { Calendar, Heart, Star, Users, Eye, Microscope, ClipboardList, GraduationCap } from 'lucide-react';

const memories = [
  {
    year: 'Year 1',
    title: 'Foundations & First Bonds',
    description: 'The journey began with mastering Ocular Anatomy and Physiology. Beyond the labs with Jaya Mam and Alekhya Mam, this was the year of "First Sight"—where 20 strangers started forming bonds over shared notes and canteen breaks. We learned the physics of light while discovering the warmth of new friendships.',
    icon: Microscope,
    color: 'bg-blue-500',
  },
  {
    year: 'Year 2',
    title: 'Clinical Depth & Shared Struggles',
    description: 'Diving into Ocular Diseases and Pharmacology. As the subjects got tougher, our unity grew stronger. Late-night study sessions for Komali Mam\'s Biostatistics and practicing refraction on each other became our daily routine. We weren\'t just students anymore; we were a family supporting each other through every exam.',
    icon: ClipboardList,
    color: 'bg-purple-500',
  },
  {
    year: 'Year 3',
    title: 'The Road to Internship',
    description: 'The final stretch before the hospital postings. Mastering Contact Lenses and Binocular Vision with Bhuvana and Devi Mam. This year was about professional maturity and the realization that our time together was precious. We prepared for our internships not just as individuals, but as a cohesive team of 20 visionaries ready to face the clinical world.',
    icon: Eye,
    color: 'bg-teal-500',
  },
];

export default function Timeline() {
  return (
    <section className="py-20 px-4 max-w-4xl mx-auto">
      <h2 className="text-4xl font-bold text-white mb-16 text-center">Our Journey</h2>
      <div className="relative">
        {/* Vertical Line */}
        <div className="absolute left-1/2 transform -translate-x-1/2 h-full w-0.5 bg-slate-800" />
        
        <div className="space-y-24">
          {memories.map((memory, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.2 }}
              className={`flex items-center justify-between w-full ${
                index % 2 === 0 ? 'flex-row-reverse' : ''
              }`}
            >
              <div className="w-5/12" />
              <div className="z-10 flex items-center justify-center w-12 h-12 rounded-full bg-slate-900 border-4 border-slate-800">
                <memory.icon className="w-6 h-6 text-white" />
              </div>
              <div className={`w-5/12 p-6 rounded-2xl bg-slate-900/50 backdrop-blur-xl border border-slate-800 shadow-xl ${
                index % 2 === 0 ? 'text-right' : 'text-left'
              }`}>
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold text-white mb-2 ${memory.color}`}>
                  {memory.year}
                </span>
                <h3 className="text-xl font-bold text-white mb-2">{memory.title}</h3>
                <p className="text-slate-400 leading-relaxed">{memory.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
