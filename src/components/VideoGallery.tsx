import { motion } from 'motion/react';
import { Play } from 'lucide-react';
import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import VideoHolder from './VideoHolder';

interface VideoLink {
  title: string;
  url: string;
}

export default function VideoGallery() {
  const [videos, setVideos] = useState<VideoLink[]>([]);

  useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, 'appConfig', 'main'), (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        if (data.videoLinks && data.videoLinks.length > 0) {
          setVideos(data.videoLinks);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  const placeholders: VideoLink[] = [
    { title: 'Earth Symphony - Official Trailer', url: 'RMz5w6AEQDt' },
    { title: 'Picture World - Special Clip', url: 'wkQ4T7ipwNt' },
  ];

  const displayVideos = videos.length > 0 ? videos : placeholders;

  return (
    <section className="py-32 px-4 bg-slate-950 relative overflow-hidden" id="videos">
      {/* Whimsical Background Elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 blur-[100px] rounded-full -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/10 blur-[100px] rounded-full translate-y-1/2 -translate-x-1/2" />

      <div className="max-w-6xl mx-auto relative z-10">
        <div className="text-center mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 mb-6"
          >
            <Play className="w-4 h-4 text-blue-400 fill-current" />
            <span className="text-blue-400 text-xs font-bold uppercase tracking-widest">Cinema Experience</span>
          </motion.div>
          <h2 className="text-5xl font-black text-white tracking-tight mb-4">Video Highlights</h2>
          <p className="text-slate-400 max-w-2xl mx-auto">Relive the most magical moments of our journey through these cinematic captures.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {displayVideos.map((video, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.2 }}
            >
              <VideoHolder title={video.title} url={video.url} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
