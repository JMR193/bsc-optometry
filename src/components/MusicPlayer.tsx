import { Music, Play, Pause, SkipForward, SkipBack } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { db } from '../firebase';
import { doc, onSnapshot } from 'firebase/firestore';

interface MusicLink {
  title: string;
  url: string;
}

export default function MusicPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [playlist, setPlaylist] = useState<MusicLink[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, 'appConfig', 'main'), (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        if (data.musicLinks && data.musicLinks.length > 0) {
          setPlaylist(data.musicLinks);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  const placeholders: MusicLink[] = [
    { title: 'Doraemon Theme - Symphony', url: 'https://www.youtube.com/watch?v=gnSEMul4WOR' },
    { title: 'Earth Symphony - Main Theme', url: 'https://www.youtube.com/watch?v=RMz5w6AEQDt' },
  ];

  const displayPlaylist = playlist.length > 0 ? playlist : placeholders;
  const currentTrack = displayPlaylist[currentIndex];

  return (
    <div className="fixed bottom-8 right-8 z-50">
      <div className="bg-slate-950/80 backdrop-blur-2xl border border-slate-800/50 p-4 rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex items-center gap-4 group hover:border-blue-500/30 transition-all duration-500">
        <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20 ${isPlaying ? 'animate-pulse' : ''}`}>
          <Music className="w-7 h-7 text-white" />
        </div>
        
        <div className="hidden group-hover:flex items-center gap-6 pr-4 transition-all duration-500 animate-in fade-in slide-in-from-right-4">
          <div className="flex flex-col min-w-[120px]">
            <span className="text-white text-sm font-black tracking-tight truncate w-40">{currentTrack?.title || 'No Track'}</span>
            <span className="text-blue-400 text-[10px] font-bold uppercase tracking-widest mt-0.5">Batch Radio</span>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setCurrentIndex((prev) => (prev - 1 + displayPlaylist.length) % displayPlaylist.length)}
              className="p-2.5 hover:bg-slate-800 rounded-xl transition-all duration-300 text-slate-400 hover:text-white"
            >
              <SkipBack className="w-4 h-4 fill-current" />
            </button>
            <button 
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-4 bg-white hover:bg-blue-400 rounded-2xl transition-all duration-300 shadow-xl shadow-white/5 group/play"
            >
              {isPlaying ? 
                <Pause className="w-5 h-5 text-slate-950 fill-current" /> : 
                <Play className="w-5 h-5 text-slate-950 fill-current translate-x-0.5" />
              }
            </button>
            <button 
              onClick={() => setCurrentIndex((prev) => (prev + 1) % displayPlaylist.length)}
              className="p-2.5 hover:bg-slate-800 rounded-xl transition-all duration-300 text-slate-400 hover:text-white"
            >
              <SkipForward className="w-4 h-4 fill-current" />
            </button>
          </div>
        </div>
      </div>
      
      {/* Hidden YouTube Embed */}
      {isPlaying && currentTrack?.url && (
        <iframe 
          width="0" 
          height="0" 
          src={`https://www.youtube.com/embed/${currentTrack.url.includes('v=') ? currentTrack.url.split('v=')[1] : currentTrack.url.split('/').pop()}?autoplay=1`} 
          allow="autoplay"
          className="hidden"
        />
      )}
    </div>
  );
}
