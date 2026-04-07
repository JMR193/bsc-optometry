import { motion, AnimatePresence } from 'motion/react';
import { Users, X, Quote, Eye, Star } from 'lucide-react';
import { useState } from 'react';

const friends = [
  { name: 'Vasu', specialty: 'Contact Lens Specialist', quote: 'Vision is the art of seeing what is invisible to others.' },
  { name: 'Alisha', specialty: 'Pediatric Optometry', quote: 'Every child deserves to see the world in high definition.' },
  { name: 'Madhu', specialty: 'Clinical Refraction', quote: 'Precision in every measurement, clarity in every life.' },
  { name: 'vazeer', specialty: 'Ocular Diagnostics', quote: 'The eye is the window to the soul, and I am the window cleaner.' },
  { name: 'Datta', specialty: 'Low Vision Aids', quote: 'Helping others see the light, even in the smallest details.' },
  { name: 'Jessica', specialty: 'Binocular Vision', quote: 'Two eyes, one vision, infinite possibilities.' },
  { name: 'Yasaswini', specialty: 'Public Health Optometry', quote: 'Bringing vision to the masses, one camp at a time.' },
  { name: 'Sruthi', specialty: 'Geriatric Optometry', quote: 'Wisdom in age, clarity in sight.' },
  { name: 'Pravalika korsoa', specialty: 'Ocular Pharmacology', quote: 'Healing eyes with the science of medicine.' },
  { name: 'Lavanya', specialty: 'Sports Vision', quote: 'Sharpening the focus for the champions of tomorrow.' },
  { name: 'Sailaja', specialty: 'Corneal Topography', quote: 'Mapping the curves of the eye to find the perfect fit.' },
  { name: 'Sravani', specialty: 'Neuro-Optometry', quote: 'Connecting the brain and the eye for total harmony.' },
  { name: 'Navya', specialty: 'Environmental Optometry', quote: 'Protecting vision in every workplace and environment.' },
  { name: 'Abhinayasri', specialty: 'Ophthalmic Dispensing', quote: 'Style meets science in every pair of glasses.' },
  { name: 'Betsy', specialty: 'Vision Therapy', quote: 'Training the eyes to work as a perfect team.' },
  { name: 'Madhuri', specialty: 'Myopia Management', quote: 'Slowing down the blur, securing the future.' },
  { name: 'Dimple', specialty: 'Ocular Surface Disease', quote: 'Relief for the dry, comfort for the weary.' },
  { name: 'Harshitha', specialty: 'Retinal Imaging', quote: 'Capturing the beauty of the inner eye.' },
  { name: 'Jyoshna', specialty: 'Glaucoma Screening', quote: 'Early detection, lifelong protection.' },
  { name: 'Bhargavi', specialty: 'Occupational Optometry', quote: 'Safety first, vision always.' }
];

export default function FriendsList() {
  const [selectedFriend, setSelectedFriend] = useState<typeof friends[0] | null>(null);

  return (
    <section className="py-32 px-4 bg-slate-950 relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-slate-800 to-transparent" />
      
      <div className="max-w-6xl mx-auto relative z-10">
        <div className="text-center mb-20">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center justify-center p-3 rounded-2xl bg-blue-500/10 border border-blue-500/20 mb-6"
          >
            <Users className="w-8 h-8 text-blue-400" />
          </motion.div>
          <h2 className="text-5xl font-black text-white tracking-tight">The 20 Visionaries</h2>
          <p className="text-slate-400 mt-4 max-w-xl mx-auto">A batch of 20 students, united by vision and bound by friendship. Click on a name to see their profile.</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {friends.map((friend, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ 
                y: -8,
                transition: { duration: 0.2 }
              }}
              onClick={() => setSelectedFriend(friend)}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05 }}
              className="group relative p-6 rounded-[2rem] bg-slate-900/40 border border-slate-800/50 backdrop-blur-sm text-center transition-all hover:border-blue-500/30 hover:bg-slate-900/60 cursor-pointer"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity rounded-[2rem]" />
              <div className="relative z-10">
                <div className="w-12 h-12 rounded-full bg-slate-800 mx-auto mb-4 flex items-center justify-center text-blue-400 font-black text-lg group-hover:bg-blue-500 group-hover:text-white transition-all">
                  {friend.name[0].toUpperCase()}
                </div>
                <p className="text-slate-200 font-bold tracking-tight group-hover:text-white transition-colors">{friend.name}</p>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">Optometrist</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Student Modal */}
      <AnimatePresence>
        {selectedFriend && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedFriend(null)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-[3rem] p-8 md:p-12 shadow-2xl overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-6">
                <button 
                  onClick={() => setSelectedFriend(null)}
                  className="p-2 rounded-full bg-slate-800 text-slate-400 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex flex-col items-center text-center space-y-6">
                <div className="w-24 h-24 rounded-full bg-blue-500/10 border-4 border-slate-800 flex items-center justify-center text-4xl font-black text-blue-400">
                  {selectedFriend.name[0].toUpperCase()}
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-3xl font-black text-white tracking-tight">{selectedFriend.name}</h3>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20">
                    <Star className="w-3 h-3 text-blue-400" />
                    <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">{selectedFriend.specialty}</span>
                  </div>
                </div>

                <div className="relative p-6 rounded-3xl bg-slate-950/50 border border-slate-800/50 italic text-slate-400">
                  <Quote className="absolute -top-3 -left-3 w-8 h-8 text-blue-500/20" />
                  <p className="relative z-10 leading-relaxed">"{selectedFriend.quote}"</p>
                </div>

                <div className="grid grid-cols-3 gap-4 w-full pt-4">
                  <div className="p-4 rounded-2xl bg-slate-950/30 border border-slate-800/50">
                    <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Batch</p>
                    <p className="text-white font-bold">2026</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-950/30 border border-slate-800/50">
                    <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Status</p>
                    <p className="text-white font-bold">Intern</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-950/30 border border-slate-800/50">
                    <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Focus</p>
                    <Eye className="w-5 h-5 text-blue-400 mx-auto mt-1" />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
