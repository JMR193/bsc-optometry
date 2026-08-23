import { motion } from 'motion/react';
import { Play, Maximize2, Volume2 } from 'lucide-react';

interface VideoHolderProps {
  title: string;
  url: string;
}

export default function VideoHolder({ title, url }: VideoHolderProps) {
  return (
    <div className="relative group">
      {/* Futuristic Frame */}
      <div className="absolute -inset-4 bg-gradient-to-tr from-blue-500/20 to-purple-500/20 rounded-[3rem] blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
      
      <div className="relative bg-slate-900 border border-slate-800 rounded-[2.5rem] overflow-hidden shadow-2xl">
        {/* Top Bar */}
        <div className="bg-slate-950/50 px-6 py-3 flex items-center justify-between border-b border-slate-800">
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500/50" />
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50" />
            <div className="w-2.5 h-2.5 rounded-full bg-green-500/50" />
          </div>
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">22nd Century Display</span>
          <div className="flex gap-3">
            <Volume2 className="w-3 h-3 text-slate-500" />
            <Maximize2 className="w-3 h-3 text-slate-500" />
          </div>
        </div>

        {/* Video Content */}
        <div className="aspect-video relative">
          <iframe
            className="absolute inset-0 w-full h-full"
            src={`https://www.youtube.com/embed/${url}`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
          
          {/* Decorative Scanlines */}
          <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.03),rgba(0,255,0,0.01),rgba(0,0,255,0.03))] bg-[length:100%_2px,3px_100%] z-10 opacity-20" />
        </div>

        {/* Bottom Info */}
        <div className="p-6 bg-gradient-to-b from-slate-900 to-slate-950">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-black text-white tracking-tight group-hover:text-blue-400 transition-colors">{title}</h3>
              <p className="text-slate-500 text-xs mt-1 font-bold uppercase tracking-widest">Memory Stream v2.0</p>
            </div>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="w-12 h-12 rounded-2xl bg-blue-500 flex items-center justify-center shadow-lg shadow-blue-500/20"
            >
              <Play className="w-5 h-5 text-white fill-current" />
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}
