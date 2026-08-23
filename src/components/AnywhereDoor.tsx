import { motion, AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { DoorOpen, Map, Users, Image, PlayCircle, History } from 'lucide-react';

const sections = [
  { id: 'hero', name: 'Home', icon: Map, color: 'bg-blue-500' },
  { id: 'friends', name: 'Characters', icon: Users, color: 'bg-pink-500' },
  { id: 'timeline', name: 'Journey', icon: History, color: 'bg-yellow-500' },
  { id: 'gallery', name: 'Memories', icon: Image, color: 'bg-purple-500' },
  { id: 'videos', name: 'Cinema', icon: PlayCircle, color: 'bg-red-500' },
];

export default function AnywhereDoor() {
  const [isOpen, setIsOpen] = useState(false);

  const scrollTo = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setIsOpen(false);
    }
  };

  return (
    <div className="fixed left-8 bottom-8 z-50">
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className="w-16 h-16 bg-pink-500 rounded-2xl shadow-2xl shadow-pink-500/30 flex items-center justify-center border-4 border-pink-400 relative overflow-hidden group"
      >
        <div className="absolute inset-0 bg-gradient-to-tr from-pink-600 to-pink-400 opacity-0 group-hover:opacity-100 transition-opacity" />
        <DoorOpen className="w-8 h-8 text-white relative z-10" />
        
        {/* Door Knob */}
        <div className="absolute right-3 top-1/2 -translate-y-1/2 w-2 h-2 bg-yellow-400 rounded-full shadow-sm" />
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-[-1]"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.8, x: -20, y: 20 }}
              animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, x: -20, y: 20 }}
              className="absolute bottom-20 left-0 bg-slate-900 border border-slate-800 p-4 rounded-[2.5rem] shadow-2xl min-w-[240px]"
            >
              <div className="mb-4 px-4 pt-2">
                <p className="text-pink-400 text-[10px] font-black uppercase tracking-[0.2em]">Secret Gadget</p>
                <h3 className="text-white text-xl font-black tracking-tight">Anywhere Door</h3>
              </div>
              
              <div className="space-y-2">
                {sections.map((section) => (
                  <button
                    key={section.id}
                    onClick={() => scrollTo(section.id)}
                    className="w-full flex items-center gap-4 p-3 rounded-2xl hover:bg-slate-800 transition-all duration-300 group/item"
                  >
                    <div className={`w-10 h-10 ${section.color} rounded-xl flex items-center justify-center shadow-lg shadow-black/20 group-hover/item:scale-110 transition-transform`}>
                      <section.icon className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-slate-300 font-bold group-hover/item:text-white transition-colors">
                      {section.name}
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
