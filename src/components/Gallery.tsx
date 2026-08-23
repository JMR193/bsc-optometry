import { motion } from 'motion/react';
import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { doc, onSnapshot } from 'firebase/firestore';

interface ImageLink {
  title: string;
  url: string;
}

export default function Gallery() {
  const [photos, setPhotos] = useState<ImageLink[]>([]);

  useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, 'appConfig', 'main'), (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        if (data.imageLinks) {
          setPhotos(data.imageLinks);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  const placeholders: ImageLink[] = [
    { title: 'Placeholder 1', url: 'https://picsum.photos/seed/farewell1/800/600' },
    { title: 'Placeholder 2', url: 'https://picsum.photos/seed/farewell2/800/600' },
    { title: 'Placeholder 3', url: 'https://picsum.photos/seed/farewell3/800/600' },
  ];

  const displayPhotos = photos.length > 0 ? photos : placeholders;

  return (
    <section className="py-32 px-4 bg-slate-950 relative overflow-hidden" id="gallery">
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-slate-800 to-transparent" />
      
      <div className="max-w-6xl mx-auto relative z-10">
        <div className="text-center mb-20">
          <h2 className="text-5xl font-black text-white tracking-tight">Captured Moments</h2>
          <p className="text-slate-400 mt-4">A visual journey through the lenses of our batch.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {displayPhotos.map((photo, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              whileHover={{ 
                y: -10,
                scale: 1.05,
                rotateY: 5,
                rotateX: -5
              }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="relative aspect-[4/3] rounded-[2.5rem] overflow-hidden group border border-slate-800/50 shadow-2xl"
            >
              <img
                src={photo.url}
                alt={photo.title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500 flex flex-col justify-end p-8">
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  whileHover={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <p className="text-white text-xl font-black tracking-tight mb-1">{photo.title}</p>
                  <p className="text-blue-400 text-xs font-bold uppercase tracking-widest">Memory #{index + 1}</p>
                </motion.div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
