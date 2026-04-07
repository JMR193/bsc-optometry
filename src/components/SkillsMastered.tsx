import { motion } from 'motion/react';
import { Eye, Microscope, Activity, ShieldCheck, Search, Zap } from 'lucide-react';

const skills = [
  { name: 'Refraction', icon: Eye, description: 'Mastering the art of determining refractive errors.' },
  { name: 'Slit Lamp Exam', icon: Microscope, description: 'Detailed biomicroscopy of the ocular structures.' },
  { name: 'Ophthalmoscopy', icon: Search, description: 'Fundus evaluation and retinal health assessment.' },
  { name: 'Contact Lens', icon: Activity, description: 'Fitting and management of specialty lenses.' },
  { name: 'Binocular Vision', icon: Zap, description: 'Assessing eye coordination and muscle balance.' },
  { name: 'Public Health', icon: ShieldCheck, description: 'Community outreach and preventive eye care.' },
];

export default function SkillsMastered() {
  return (
    <section className="py-20 px-4">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-4xl font-bold text-white mb-16 text-center">Instruments & Skills Mastered</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {skills.map((skill, index) => (
            <motion.div
              key={index}
              whileHover={{ y: -10 }}
              className="p-6 rounded-3xl bg-slate-900/50 backdrop-blur-xl border border-slate-800 flex flex-col items-center text-center group hover:border-blue-500/50 transition-all"
            >
              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center mb-4 group-hover:bg-blue-500/20 transition-colors">
                <skill.icon className="w-6 h-6 text-blue-400" />
              </div>
              <h3 className="text-sm font-bold text-white mb-2">{skill.name}</h3>
              <p className="text-[10px] text-slate-500 leading-tight">{skill.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
