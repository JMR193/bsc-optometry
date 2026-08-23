import { motion, AnimatePresence } from 'motion/react';
import { Users, X, Quote, Eye, Star, GraduationCap, Edit2, Plus, Save, Trash2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { collection, onSnapshot, query, orderBy, doc, updateDoc, addDoc, deleteDoc } from 'firebase/firestore';

interface Student {
  id: string;
  name: string;
  specialty: string;
  quote: string;
  order: number;
}

const defaultFriends = [
  { name: 'Vasu', specialty: 'Contact Lens Specialist', quote: 'Vision is the art of seeing what is invisible to others.', order: 1 },
  { name: 'Alisha', specialty: 'Pediatric Optometry', quote: 'Every child deserves to see the world in high definition.', order: 2 },
  { name: 'Madhu', specialty: 'Clinical Refraction', quote: 'Precision in every measurement, clarity in every life.', order: 3 },
  { name: 'vazeer', specialty: 'Ocular Diagnostics', quote: 'The eye is the window to the soul, and I am the window cleaner.', order: 4 },
  { name: 'Datta', specialty: 'Low Vision Aids', quote: 'Helping others see the light, even in the smallest details.', order: 5 },
  { name: 'Jessica', specialty: 'Binocular Vision', quote: 'Two eyes, one vision, infinite possibilities.', order: 6 },
  { name: 'Yasaswini', specialty: 'Public Health Optometry', quote: 'Bringing vision to the masses, one camp at a time.', order: 7 },
  { name: 'Sruthi', specialty: 'Geriatric Optometry', quote: 'Wisdom in age, clarity in sight.', order: 8 },
  { name: 'Pravalika korsoa', specialty: 'Ocular Pharmacology', quote: 'Healing eyes with the science of medicine.', order: 9 },
  { name: 'Lavanya', specialty: 'Sports Vision', quote: 'Sharpening the focus for the champions of tomorrow.', order: 10 },
  { name: 'Sailaja', specialty: 'Corneal Topography', quote: 'Mapping the curves of the eye to find the perfect fit.', order: 11 },
  { name: 'Sravani', specialty: 'Neuro-Optometry', quote: 'Connecting the brain and the eye for total harmony.', order: 12 },
  { name: 'Navya', specialty: 'Environmental Optometry', quote: 'Protecting vision in every workplace and environment.', order: 13 },
  { name: 'Abhinayasri', specialty: 'Ophthalmic Dispensing', quote: 'Style meets science in every pair of glasses.', order: 14 },
  { name: 'Betsy', specialty: 'Vision Therapy', quote: 'Training the eyes to work as a perfect team.', order: 15 },
  { name: 'Madhuri', specialty: 'Myopia Management', quote: 'Slowing down the blur, securing the future.', order: 16 },
  { name: 'Dimple', specialty: 'Ocular Surface Disease', quote: 'Relief for the dry, comfort for the weary.', order: 17 },
  { name: 'Harshitha', specialty: 'Retinal Imaging', quote: 'Capturing the beauty of the inner eye.', order: 18 },
  { name: 'Jyoshna', specialty: 'Glaucoma Screening', quote: 'Early detection, lifelong protection.', order: 19 },
  { name: 'Bhargavi', specialty: 'Occupational Optometry', quote: 'Safety first, vision always.', order: 20 }
];

export default function FriendsList() {
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedFriend, setSelectedFriend] = useState<Student | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'students'), orderBy('order', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedStudents = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Student));
      setStudents(fetchedStudents);
    }, (error) => {
      console.warn("[Firebase] students snapshot listener:", error.message);
    });

    const authUnsubscribe = auth.onAuthStateChanged((user) => {
      setIsAdmin(user?.email === "jmrsai987@gmail.com");
    });

    return () => {
      unsubscribe();
      authUnsubscribe();
    };
  }, []);

  const seedStudents = async () => {
    for (const s of defaultFriends) {
      await addDoc(collection(db, 'students'), s);
    }
  };

  const handleSave = async (student: Partial<Student>) => {
    if (editingStudent) {
      await updateDoc(doc(db, 'students', editingStudent.id), student);
      setEditingStudent(null);
    } else if (isAdding) {
      await addDoc(collection(db, 'students'), { ...student, order: (students.length || defaultFriends.length) + 1 });
      setIsAdding(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this student?")) {
      await deleteDoc(doc(db, 'students', id));
    }
  };

  const displayStudents = students.length > 0 ? students : defaultFriends.map((s, i) => ({ ...s, id: `default-${i}` } as Student));

  return (
    <section className="py-32 px-4 bg-slate-950 relative overflow-hidden" id="batch">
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
          <p className="text-slate-400 mt-4 max-w-xl mx-auto">A symphony of 20 unique perspectives, united by a shared vision. Meet the cast of our journey.</p>
          
          {isAdmin && students.length === 0 && (
            <button onClick={seedStudents} className="mt-8 px-6 py-2 bg-blue-600 text-white rounded-full font-bold shadow-lg shadow-blue-600/20 hover:bg-blue-500 transition-all">
              Save Default Students to Database
            </button>
          )}
          
          {isAdmin && (
            <button onClick={() => setIsAdding(true)} className="mt-8 ml-4 px-6 py-2 bg-slate-800 text-white rounded-full font-bold inline-flex items-center gap-2 border border-slate-700 hover:bg-slate-700 transition-all">
              <Plus className="w-4 h-4" /> Add New Student
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {displayStudents.map((friend, index) => (
            <motion.div
              key={friend.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ 
                y: -12,
                scale: 1.05,
                rotateY: 10,
                rotateX: -5,
                transition: { duration: 0.2 }
              }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05 }}
              className="group relative p-8 rounded-[3rem] bg-slate-900/40 border border-slate-800/50 backdrop-blur-sm text-center transition-all hover:border-blue-500/50 hover:bg-slate-900/80 cursor-pointer shadow-2xl"
            >
              {isAdmin && !friend.id.startsWith('default-') && (
                <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                  <button onClick={(e) => { e.stopPropagation(); setEditingStudent(friend); }} className="p-2 rounded-full bg-slate-800 text-blue-400 hover:bg-blue-500 hover:text-white transition-all">
                    <Edit2 className="w-3 h-3" />
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); handleDelete(friend.id); }} className="p-2 rounded-full bg-slate-800 text-red-400 hover:bg-red-500 hover:text-white transition-all">
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              )}

              <div onClick={() => setSelectedFriend(friend)} className="relative z-10">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity rounded-[3rem]" />
                <div className="w-16 h-16 rounded-3xl bg-slate-800 mx-auto mb-6 flex items-center justify-center text-blue-400 font-black text-2xl group-hover:bg-blue-500 group-hover:text-white group-hover:rotate-6 transition-all shadow-xl">
                  {friend.name[0].toUpperCase()}
                </div>
                <p className="text-white font-black text-lg tracking-tight mb-1">{friend.name}</p>
                <div className="text-[9px] text-blue-400 font-black uppercase tracking-[0.2em] opacity-60 group-hover:opacity-100 transition-opacity">
                  {friend.specialty.split(' ')[0]}
                </div>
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
              className="absolute inset-0 bg-slate-950/90 backdrop-blur-xl"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 40 }}
              className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-[4rem] overflow-hidden shadow-[0_0_100px_rgba(59,130,246,0.1)]"
            >
              <div className="absolute top-0 right-0 p-8 z-20">
                <button 
                  onClick={() => setSelectedFriend(null)}
                  className="p-3 rounded-full bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="grid md:grid-cols-5 h-full">
                <div className="md:col-span-2 bg-gradient-to-br from-blue-600 to-purple-700 p-12 flex flex-col items-center justify-center text-center relative overflow-hidden">
                  <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20" />
                  <motion.div 
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="w-32 h-32 rounded-[2.5rem] bg-white/20 backdrop-blur-md border-4 border-white/30 flex items-center justify-center text-6xl font-black text-white shadow-2xl relative z-10"
                  >
                    {selectedFriend.name[0].toUpperCase()}
                  </motion.div>
                  <div className="mt-8 relative z-10">
                    <h3 className="text-3xl font-black text-white mb-2">{selectedFriend.name}</h3>
                    <p className="text-white/60 text-xs font-bold uppercase tracking-widest">Visionary Class</p>
                  </div>
                </div>

                <div className="md:col-span-3 p-12 flex flex-col justify-center space-y-8 bg-slate-900">
                  <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20">
                      <Star className="w-4 h-4 text-blue-400" />
                      <span className="text-xs font-black text-blue-400 uppercase tracking-widest">{selectedFriend.specialty}</span>
                    </div>
                    <div className="relative p-8 rounded-[2rem] bg-slate-950/50 border border-slate-800/50 italic text-slate-300 text-lg leading-relaxed">
                      <Quote className="absolute -top-4 -left-4 w-10 h-10 text-blue-500/10" />
                      "{selectedFriend.quote}"
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-6 rounded-3xl bg-slate-950/30 border border-slate-800/50 group hover:border-blue-500/30 transition-colors">
                      <p className="text-[10px] text-slate-500 uppercase font-bold mb-2 tracking-widest">Primary Focus</p>
                      <div className="flex items-center gap-3">
                        <Eye className="w-5 h-5 text-blue-400" />
                        <p className="text-white font-bold">Clinical Excellence</p>
                      </div>
                    </div>
                    <div className="p-6 rounded-3xl bg-slate-950/30 border border-slate-800/50 group hover:border-purple-500/30 transition-colors">
                      <p className="text-[10px] text-slate-500 uppercase font-bold mb-2 tracking-widest">Batch Status</p>
                      <div className="flex items-center gap-3">
                        <GraduationCap className="w-5 h-5 text-purple-400" />
                        <p className="text-white font-bold">Class of 2026</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Admin Edit/Add Modal */}
      <AnimatePresence>
        {(editingStudent || isAdding) && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-[3rem] p-8 shadow-2xl"
            >
              <h3 className="text-2xl font-black text-white mb-6">
                {isAdding ? 'Add New Student' : 'Edit Student'}
              </h3>
              
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  handleSave({
                    name: formData.get('name') as string,
                    specialty: formData.get('specialty') as string,
                    quote: formData.get('quote') as string,
                  });
                }}
                className="space-y-4"
              >
                <input
                  name="name"
                  defaultValue={editingStudent?.name || ''}
                  placeholder="Name"
                  className="w-full p-4 rounded-2xl bg-slate-950 border border-slate-800 text-white"
                  required
                />
                <input
                  name="specialty"
                  defaultValue={editingStudent?.specialty || ''}
                  placeholder="Specialty"
                  className="w-full p-4 rounded-2xl bg-slate-950 border border-slate-800 text-white"
                  required
                />
                <textarea
                  name="quote"
                  defaultValue={editingStudent?.quote || ''}
                  placeholder="Quote"
                  className="w-full p-4 rounded-2xl bg-slate-950 border border-slate-800 text-white h-32"
                  required
                />
                
                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => { setEditingStudent(null); setIsAdding(false); }}
                    className="flex-1 py-4 rounded-2xl bg-slate-800 text-white font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-4 rounded-2xl bg-blue-600 text-white font-bold flex items-center justify-center gap-2"
                  >
                    <Save className="w-4 h-4" /> Save
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
