import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { collection, onSnapshot, query, orderBy, doc, updateDoc, addDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { Edit2, Plus, Save, Trash2, X, Info, Send, MessageSquare } from 'lucide-react';

interface Mentor {
  id: string;
  name: string;
  subject: string;
  message: string;
  bio: string;
  image: string;
  order: number;
}

interface Tribute {
  id: string;
  mentorId: string;
  text: string;
  authorName: string;
  authorUid: string;
  createdAt: any;
}

const defaultTeachers = [
  { name: 'Vinod Sir', subject: 'Administration', message: 'Managing this batch has been a journey of its own. Your discipline and dedication have set a high bar.', bio: 'A pillar of support for the department, ensuring smooth operations and student welfare for over a decade.', image: 'https://picsum.photos/seed/vinod/400/400', order: 1 },
  { name: 'Bhuvana Madam', subject: 'Optometry', message: 'Vision is the most precious gift. I am proud to see you all ready to protect and enhance it.', bio: 'Expert in Clinical Optometry with a passion for teaching advanced diagnostic techniques.', image: 'https://picsum.photos/seed/bhuvana/400/400', order: 2 },
  { name: 'Alekhya Mam', subject: 'Pharmacy', message: 'Understanding the chemistry of healing is vital. You have shown great aptitude in your studies.', bio: 'Specialist in Ocular Pharmacology, bridging the gap between medicine and vision science.', image: 'https://picsum.photos/seed/alekhya/400/400', order: 3 },
  { name: 'Devi Mam', subject: 'Optometry', message: 'Clinical excellence comes with practice. Keep your focus sharp and your empathy sharper.', bio: 'Dedicated mentor focusing on Binocular Vision and Pediatric Optometry specialties.', image: 'https://picsum.photos/seed/devi/400/400', order: 4 },
  { name: 'Jaya Mam', subject: 'Microbiology', message: 'The smallest organisms can teach us the biggest lessons. Stay curious and keep exploring.', bio: 'Veteran educator in Microbiology, helping students understand the microscopic world of ocular health.', image: 'https://picsum.photos/seed/jaya/400/400', order: 5 },
  { name: 'Komali Mam', subject: 'Biostatistics', message: 'Data tells a story. I hope you use your analytical skills to improve patient outcomes everywhere.', bio: 'Analytical mind guiding students through the complexities of research and statistical analysis.', image: 'https://picsum.photos/seed/komali/400/400', order: 6 },
  { name: 'Manjula Mam', subject: 'OBG', message: 'Healthcare is holistic. Your understanding of maternal and child health will serve you well.', bio: 'Expert in maternal health, providing a broader perspective on systemic health and vision.', image: 'https://picsum.photos/seed/manjula/400/400', order: 7 },
  { name: 'Geethanjali Mam', subject: 'SPM', message: 'Social and Preventive Medicine is the backbone of public health. Lead with a community-first mindset.', bio: 'Leader in Social and Preventive Medicine, inspiring students to serve the underserved.', image: 'https://picsum.photos/seed/geethanjali/400/400', order: 8 },
];

export default function TeacherTributes() {
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [editingMentor, setEditingMentor] = useState<Mentor | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [selectedMentor, setSelectedMentor] = useState<Mentor | null>(null);
  const [tributes, setTributes] = useState<Tribute[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'mentors'), orderBy('order', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedMentors = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Mentor));
      setMentors(fetchedMentors);
    }, (error) => {
      console.warn("[Firebase] mentors snapshot listener:", error.message);
    });

    const authUnsubscribe = auth.onAuthStateChanged((user) => {
      setIsAdmin(user?.email === "jmrsai987@gmail.com");
    });

    return () => {
      unsubscribe();
      authUnsubscribe();
    };
  }, []);

  useEffect(() => {
    if (selectedMentor && !selectedMentor.id.startsWith('default-')) {
      const q = query(
        collection(db, 'mentors', selectedMentor.id, 'tributes'),
        orderBy('createdAt', 'desc')
      );
      const unsubscribe = onSnapshot(q, (snapshot) => {
        setTributes(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Tribute)));
      }, (error) => {
        console.warn("[Firebase] mentor tributes snapshot listener:", error.message);
      });
      return () => unsubscribe();
    } else {
      setTributes([]);
    }
  }, [selectedMentor]);

  const seedMentors = async () => {
    for (const t of defaultTeachers) {
      await addDoc(collection(db, 'mentors'), t);
    }
  };

  const handleSave = async (mentor: Partial<Mentor>) => {
    if (editingMentor) {
      await updateDoc(doc(db, 'mentors', editingMentor.id), mentor);
      setEditingMentor(null);
    } else if (isAdding) {
      await addDoc(collection(db, 'mentors'), { ...mentor, order: (mentors.length || defaultTeachers.length) + 1 });
      setIsAdding(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this mentor?")) {
      await deleteDoc(doc(db, 'mentors', id));
    }
  };

  const handleAddTribute = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!auth.currentUser || !selectedMentor || selectedMentor.id.startsWith('default-')) return;

    const formData = new FormData(e.currentTarget);
    const text = formData.get('tribute') as string;

    if (!text.trim()) return;

    try {
      await addDoc(collection(db, 'mentors', selectedMentor.id, 'tributes'), {
        mentorId: selectedMentor.id,
        text,
        authorName: auth.currentUser.displayName || 'Anonymous Student',
        authorUid: auth.currentUser.uid,
        createdAt: serverTimestamp(),
      });
      (e.target as HTMLFormElement).reset();
    } catch (error) {
      console.error("Error adding tribute:", error);
    }
  };

  const handleDeleteTribute = async (tributeId: string) => {
    if (selectedMentor && window.confirm("Delete this tribute?")) {
      await deleteDoc(doc(db, 'mentors', selectedMentor.id, 'tributes', tributeId));
    }
  };

  const displayMentors = mentors.length > 0 ? mentors : defaultTeachers.map((t, i) => ({ ...t, id: `default-${i}` } as Mentor));

  return (
    <section className="py-32 px-4 bg-slate-950 relative overflow-hidden">
      <div className="absolute inset-0 bg-blue-500/5 blur-[120px] rounded-full -translate-y-1/2" />
      
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-20">
          <h2 className="text-5xl font-black text-white tracking-tight">Our Guiding Lights</h2>
          <p className="text-slate-400 mt-4 max-w-2xl mx-auto">The mentors who shaped our vision and prepared us for the professional world.</p>
          
          {isAdmin && mentors.length === 0 && (
            <div className="mt-8 flex justify-center gap-4">
              <button onClick={seedMentors} className="px-6 py-2 bg-blue-600 text-white rounded-full font-bold shadow-lg shadow-blue-600/20 hover:bg-blue-500 transition-all">
                Save Default Mentors to Database
              </button>
            </div>
          )}
          
          {isAdmin && (
            <button onClick={() => setIsAdding(true)} className="mt-8 ml-4 px-6 py-2 bg-slate-800 text-white rounded-full font-bold inline-flex items-center gap-2 border border-slate-700 hover:bg-slate-700 transition-all">
              <Plus className="w-4 h-4" /> Add New Mentor
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {displayMentors.map((teacher, index) => (
            <motion.div
              key={teacher.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ y: -10 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="relative p-8 rounded-[3rem] bg-slate-900/40 border border-slate-800/50 backdrop-blur-xl flex flex-col items-center text-center group hover:border-blue-500/30 transition-all"
            >
              {isAdmin && !teacher.id.startsWith('default-') && (
                <div className="absolute top-6 right-6 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => setEditingMentor(teacher)} className="p-2 rounded-full bg-slate-800 text-blue-400 hover:bg-blue-500 hover:text-white transition-all">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(teacher.id)} className="p-2 rounded-full bg-slate-800 text-red-400 hover:bg-red-500 hover:text-white transition-all">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}

              <div className="relative mb-6">
                <div className="absolute inset-0 bg-blue-500 blur-2xl opacity-0 group-hover:opacity-20 transition-opacity rounded-full" />
                <img
                  src={teacher.image}
                  alt={teacher.name}
                  className="relative w-24 h-24 rounded-full border-4 border-slate-800 object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <h3 className="text-xl font-black text-white mb-1 tracking-tight">{teacher.name}</h3>
              <div className="px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 mb-4">
                <p className="text-blue-400 text-[10px] font-black uppercase tracking-widest">{teacher.subject}</p>
              </div>
              <p className="text-slate-400 text-sm italic leading-relaxed font-medium mb-6">
                "{teacher.message}"
              </p>
              
              <button 
                onClick={() => setSelectedMentor(teacher)}
                className="mt-auto inline-flex items-center gap-2 text-xs font-bold text-blue-400 hover:text-blue-300 transition-colors"
              >
                <Info className="w-4 h-4" /> View Bio
              </button>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Mentor Detail Modal */}
      <AnimatePresence>
        {selectedMentor && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedMentor(null)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-[3rem] p-8 md:p-12 shadow-2xl overflow-hidden"
            >
              <button 
                onClick={() => setSelectedMentor(null)}
                className="absolute top-8 right-8 p-2 rounded-full bg-slate-800 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex flex-col md:flex-row gap-8 items-center md:items-start">
                <img
                  src={selectedMentor.image}
                  alt={selectedMentor.name}
                  className="w-40 h-40 rounded-[2rem] object-cover border-4 border-slate-800 shadow-2xl"
                  referrerPolicy="no-referrer"
                />
                <div className="flex-1 space-y-4 text-center md:text-left">
                  <div>
                    <h3 className="text-3xl font-black text-white tracking-tight">{selectedMentor.name}</h3>
                    <p className="text-blue-400 font-bold uppercase tracking-widest text-sm">{selectedMentor.subject}</p>
                  </div>
                  <div className="p-6 rounded-3xl bg-slate-950/50 border border-slate-800/50">
                    <p className="text-slate-300 leading-relaxed">{selectedMentor.bio}</p>
                  </div>
                  <p className="text-slate-500 italic text-sm">"{selectedMentor.message}"</p>
                </div>
              </div>

              {/* Tributes Section */}
              <div className="mt-12 pt-12 border-t border-slate-800/50">
                <div className="flex items-center gap-3 mb-8">
                  <MessageSquare className="w-6 h-6 text-blue-400" />
                  <h4 className="text-2xl font-black text-white tracking-tight">Student Tributes</h4>
                </div>

                {/* Tribute Form */}
                {auth.currentUser ? (
                  <form onSubmit={handleAddTribute} className="mb-10">
                    <div className="relative">
                      <textarea
                        name="tribute"
                        placeholder="Leave a message for your mentor..."
                        className="w-full p-6 rounded-[2rem] bg-slate-950 border border-slate-800 text-white focus:border-blue-500/50 transition-all resize-none h-32"
                        required
                      />
                      <button
                        type="submit"
                        className="absolute bottom-4 right-4 p-4 bg-blue-600 text-white rounded-2xl hover:bg-blue-500 transition-all shadow-lg shadow-blue-600/20"
                      >
                        <Send className="w-5 h-5" />
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="p-6 rounded-3xl bg-blue-500/5 border border-blue-500/10 text-center mb-10">
                    <p className="text-blue-400 text-sm font-bold">Please sign in to leave a tribute message.</p>
                  </div>
                )}

                {/* Tributes List */}
                <div className="space-y-6 max-h-[400px] overflow-y-auto pr-4 custom-scrollbar">
                  {tributes.length > 0 ? (
                    tributes.map((tribute) => (
                      <motion.div
                        key={tribute.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="p-6 rounded-[2rem] bg-slate-950/50 border border-slate-800/50 group/tribute"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <p className="text-blue-400 text-xs font-black uppercase tracking-widest">{tribute.authorName}</p>
                          {(isAdmin || tribute.authorUid === auth.currentUser?.uid) && (
                            <button 
                              onClick={() => handleDeleteTribute(tribute.id)}
                              className="opacity-0 group-hover/tribute:opacity-100 p-2 text-slate-500 hover:text-red-400 transition-all"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                        <p className="text-slate-300 text-sm leading-relaxed">{tribute.text}</p>
                      </motion.div>
                    ))
                  ) : (
                    <div className="text-center py-10 opacity-50">
                      <p className="text-slate-500 italic">No tributes yet. Be the first to leave a message!</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Admin Edit/Add Modal */}
      <AnimatePresence>
        {(editingMentor || isAdding) && (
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
                {isAdding ? 'Add New Mentor' : 'Edit Mentor'}
              </h3>
              
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  handleSave({
                    name: formData.get('name') as string,
                    subject: formData.get('subject') as string,
                    message: formData.get('message') as string,
                    bio: formData.get('bio') as string,
                    image: formData.get('image') as string,
                  });
                }}
                className="space-y-4"
              >
                <input
                  name="name"
                  defaultValue={editingMentor?.name || ''}
                  placeholder="Name"
                  className="w-full p-4 rounded-2xl bg-slate-950 border border-slate-800 text-white"
                  required
                />
                <input
                  name="subject"
                  defaultValue={editingMentor?.subject || ''}
                  placeholder="Subject"
                  className="w-full p-4 rounded-2xl bg-slate-950 border border-slate-800 text-white"
                  required
                />
                <input
                  name="image"
                  defaultValue={editingMentor?.image || ''}
                  placeholder="Image URL"
                  className="w-full p-4 rounded-2xl bg-slate-950 border border-slate-800 text-white"
                  required
                />
                <textarea
                  name="message"
                  defaultValue={editingMentor?.message || ''}
                  placeholder="Short Message"
                  className="w-full p-4 rounded-2xl bg-slate-950 border border-slate-800 text-white h-24"
                  required
                />
                <textarea
                  name="bio"
                  defaultValue={editingMentor?.bio || ''}
                  placeholder="Detailed Bio"
                  className="w-full p-4 rounded-2xl bg-slate-950 border border-slate-800 text-white h-32"
                  required
                />
                
                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => { setEditingMentor(null); setIsAdding(false); }}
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
