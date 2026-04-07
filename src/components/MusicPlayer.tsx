import { Music, Play, Pause, SkipForward, SkipBack } from 'lucide-react';
import { useState } from 'react';

export default function MusicPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <div className="fixed bottom-8 right-8 z-50">
      <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800 p-4 rounded-3xl shadow-2xl flex items-center gap-4 group">
        <div className={`w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center ${isPlaying ? 'animate-spin-slow' : ''}`}>
          <Music className="w-6 h-6 text-blue-400" />
        </div>
        <div className="hidden group-hover:flex items-center gap-4 pr-4 transition-all duration-300">
          <div className="flex flex-col">
            <span className="text-white text-sm font-bold truncate w-32">Farewell Anthem</span>
            <span className="text-slate-400 text-xs">Batch of 2026</span>
          </div>
          <div className="flex items-center gap-2">
            <button className="p-2 hover:bg-slate-800 rounded-full transition-colors">
              <SkipBack className="w-4 h-4 text-white" />
            </button>
            <button 
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-3 bg-blue-500 hover:bg-blue-600 rounded-full transition-colors shadow-lg shadow-blue-500/20"
            >
              {isPlaying ? <Pause className="w-4 h-4 text-white" /> : <Play className="w-4 h-4 text-white fill-current" />}
            </button>
            <button className="p-2 hover:bg-slate-800 rounded-full transition-colors">
              <SkipForward className="w-4 h-4 text-white" />
            </button>
          </div>
        </div>
      </div>
      
      {/* Hidden YouTube Embed for actual music if needed */}
      {/* <iframe 
        width="0" 
        height="0" 
        src={`https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=${isPlaying ? 1 : 0}`} 
        allow="autoplay"
      /> */}
    </div>
  );
}
