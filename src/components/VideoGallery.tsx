import { motion } from 'motion/react';
import { Play } from 'lucide-react';

const videos = [
  {
    id: 'dQw4w9WgXcQ', // Replace with actual batch video IDs
    title: 'Batch Memories 2022-2026',
    thumbnail: 'https://picsum.photos/seed/vid1/800/450',
  },
  {
    id: 'dQw4w9WgXcQ',
    title: 'Farewell Celebration Highlights',
    thumbnail: 'https://picsum.photos/seed/vid2/800/450',
  },
];

export default function VideoGallery() {
  return (
    <section className="py-20 px-4 bg-slate-900/30">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-4xl font-bold text-white mb-16 text-center">Video Highlights</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {videos.map((video, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="space-y-4"
            >
              <div className="relative aspect-video rounded-3xl overflow-hidden group border border-slate-800 shadow-2xl">
                <iframe
                  className="absolute inset-0 w-full h-full"
                  src={`https://www.youtube.com/embed/${video.id}`}
                  title={video.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
                {/* Overlay to prevent accidental clicks while scrolling, removed for actual playability */}
                {/* <div className="absolute inset-0 bg-slate-950/40 group-hover:bg-transparent transition-colors duration-300 flex items-center justify-center pointer-events-none">
                  <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Play className="w-8 h-8 text-white fill-current" />
                  </div>
                </div> */}
              </div>
              <h3 className="text-xl font-bold text-white px-2">{video.title}</h3>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
