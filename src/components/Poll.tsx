import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { db, auth } from '../firebase';
import { 
  collection, 
  onSnapshot, 
  doc, 
  updateDoc, 
  setDoc, 
  getDoc,
  addDoc,
  query,
  orderBy,
  limit,
  serverTimestamp,
  Timestamp 
} from 'firebase/firestore';
import { BarChart3, CheckCircle2, Vote, Plus, X, Trash2, Clock } from 'lucide-react';

interface PollOption {
  id: string;
  text: string;
  votes: number;
}

interface PollData {
  id: string;
  question: string;
  options: PollOption[];
  expiresAt?: Timestamp;
}

export default function Poll() {
  const [poll, setPoll] = useState<PollData | null>(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);

  // Admin Form State
  const [newQuestion, setNewQuestion] = useState('');
  const [newOptions, setNewOptions] = useState(['', '']);
  const [duration, setDuration] = useState('24'); // hours

  useEffect(() => {
    // Listen to the latest poll
    const q = query(collection(db, 'polls'), orderBy('createdAt', 'desc'), limit(1));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const docData = snapshot.docs[0];
        setPoll({ id: docData.id, ...docData.data() } as PollData);
      } else {
        setPoll(null);
      }
      setLoading(false);
    }, (error) => {
      console.warn("[Firebase] polls snapshot listener:", error.message);
      setLoading(false);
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
    if (poll && auth.currentUser) {
      const voteRef = doc(db, 'polls', poll.id, 'votes', auth.currentUser.uid);
      getDoc(voteRef).then((docSnap) => {
        if (docSnap.exists()) {
          setHasVoted(true);
        } else {
          setHasVoted(false);
        }
      });
    }
  }, [poll, auth.currentUser]);

  const handleVote = async (optionId: string) => {
    if (!poll || !auth.currentUser || hasVoted || voting) return;

    // Check expiration
    if (poll.expiresAt && poll.expiresAt.toMillis() < Date.now()) {
      alert("This poll has ended.");
      return;
    }

    setVoting(true);
    try {
      const pollRef = doc(db, 'polls', poll.id);
      const voteRef = doc(db, 'polls', poll.id, 'votes', auth.currentUser.uid);

      const newOptions = poll.options.map(opt => {
        if (opt.id === optionId) {
          return { ...opt, votes: opt.votes + 1 };
        }
        return opt;
      });

      await updateDoc(pollRef, { options: newOptions });
      await setDoc(voteRef, { 
        optionId, 
        votedAt: serverTimestamp(),
        userId: auth.currentUser.uid 
      });
      
      setHasVoted(true);
    } catch (error) {
      console.error("Error voting:", error);
    } finally {
      setVoting(false);
    }
  };

  const createPoll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin || !newQuestion.trim() || newOptions.some(o => !o.trim())) return;

    try {
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + parseInt(duration));

      await addDoc(collection(db, 'polls'), {
        question: newQuestion.trim(),
        options: newOptions.map((text, i) => ({ id: String(i + 1), text: text.trim(), votes: 0 })),
        createdAt: serverTimestamp(),
        expiresAt: Timestamp.fromDate(expiresAt)
      });

      setShowAdminModal(false);
      setNewQuestion('');
      setNewOptions(['', '']);
    } catch (error) {
      console.error("Error creating poll:", error);
    }
  };

  const addOptionField = () => {
    if (newOptions.length < 6) {
      setNewOptions([...newOptions, '']);
    }
  };

  const removeOptionField = (index: number) => {
    if (newOptions.length > 2) {
      setNewOptions(newOptions.filter((_, i) => i !== index));
    }
  };

  if (loading) return <div className="h-40 flex items-center justify-center text-slate-500">Loading poll...</div>;

  const totalVotes = poll?.options.reduce((acc, opt) => acc + opt.votes, 0) || 0;
  const isExpired = poll?.expiresAt && poll.expiresAt.toMillis() < Date.now();

  return (
    <section className="py-24 px-4 bg-slate-950 relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-slate-800 to-transparent" />
      
      <div className="max-w-2xl mx-auto relative z-10">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-blue-500/10 border border-blue-500/20 mb-6">
            <Vote className="w-8 h-8 text-blue-400" />
          </div>
          <h2 className="text-4xl font-black text-white tracking-tight mb-4">Batch Poll</h2>
          <p className="text-slate-400">Cast your vote and see what the batch thinks!</p>
          
          {isAdmin && (
            <button
              onClick={() => setShowAdminModal(true)}
              className="mt-6 px-6 py-2 rounded-full bg-blue-600 text-white font-bold inline-flex items-center gap-2 hover:bg-blue-500 transition-all"
            >
              <Plus className="w-4 h-4" /> Create New Poll
            </button>
          )}
        </div>

        {poll ? (
          <div className="p-8 rounded-[2.5rem] bg-slate-900/40 border border-slate-800/50 backdrop-blur-xl shadow-2xl">
            <div className="flex justify-between items-start mb-8">
              <h3 className="text-2xl font-bold text-white flex-1">{poll.question}</h3>
              {poll.expiresAt && (
                <div className={`flex items-center gap-2 text-xs font-bold px-3 py-1 rounded-full border ${isExpired ? 'bg-red-500/10 border-red-500/20 text-red-400' : 'bg-blue-500/10 border-blue-500/20 text-blue-400'}`}>
                  <Clock className="w-3 h-3" />
                  {isExpired ? 'Ended' : `Ends ${poll.expiresAt.toDate().toLocaleString()}`}
                </div>
              )}
            </div>
            
            <div className="space-y-4">
              {poll.options.map((option) => {
                const percentage = totalVotes > 0 ? Math.round((option.votes / totalVotes) * 100) : 0;
                const canVote = !hasVoted && !voting && auth.currentUser && !isExpired;
                
                return (
                  <div key={option.id} className="relative">
                    <button
                      disabled={!canVote}
                      onClick={() => handleVote(option.id)}
                      className={`w-full relative p-5 rounded-2xl border transition-all text-left overflow-hidden group ${
                        hasVoted || isExpired
                          ? 'border-slate-800 bg-slate-950/30 cursor-default' 
                          : 'border-slate-800 hover:border-blue-500/50 hover:bg-blue-500/5'
                      }`}
                    >
                      {/* Progress Bar Background */}
                      {(hasVoted || isExpired) && (
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${percentage}%` }}
                          className="absolute inset-y-0 left-0 bg-blue-500/10 z-0"
                        />
                      )}

                      <div className="relative z-10 flex justify-between items-center">
                        <span className={`font-bold ${hasVoted || isExpired ? 'text-slate-300' : 'text-slate-400 group-hover:text-white'}`}>
                          {option.text}
                        </span>
                        {(hasVoted || isExpired) && (
                          <span className="text-blue-400 font-black text-sm">
                            {percentage}% ({option.votes})
                          </span>
                        )}
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>

            {!auth.currentUser && (
              <p className="text-center text-slate-500 text-sm mt-6">Please sign in to vote.</p>
            )}

            {hasVoted && !isExpired && (
              <div className="mt-8 flex items-center justify-center gap-2 text-blue-400 font-bold text-sm">
                <CheckCircle2 className="w-4 h-4" />
                <span>You have already voted</span>
              </div>
            )}

            <div className="mt-8 flex items-center justify-center gap-2 text-slate-500 text-xs uppercase tracking-widest font-bold">
              <BarChart3 className="w-3 h-3" />
              <span>{totalVotes} Total Votes</span>
            </div>
          </div>
        ) : (
          <div className="p-12 rounded-[2.5rem] bg-slate-900/40 border border-slate-800/50 backdrop-blur-xl text-center">
            <p className="text-slate-500 italic">No active polls at the moment.</p>
          </div>
        )}
      </div>

      {/* Admin Create Poll Modal */}
      <AnimatePresence>
        {showAdminModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAdminModal(false)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-[3rem] p-8 shadow-2xl"
            >
              <button 
                onClick={() => setShowAdminModal(false)}
                className="absolute top-8 right-8 p-2 rounded-full bg-slate-800 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-2xl font-black text-white mb-8">Create New Poll</h3>
              
              <form onSubmit={createPoll} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Question</label>
                  <input
                    value={newQuestion}
                    onChange={(e) => setNewQuestion(e.target.value)}
                    placeholder="What do you want to ask?"
                    className="w-full p-4 rounded-2xl bg-slate-950 border border-slate-800 text-white placeholder-slate-700 focus:border-blue-500/50 outline-none transition-all"
                    required
                  />
                </div>

                <div className="space-y-4">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Options</label>
                  {newOptions.map((opt, i) => (
                    <div key={i} className="flex gap-2">
                      <input
                        value={opt}
                        onChange={(e) => {
                          const updated = [...newOptions];
                          updated[i] = e.target.value;
                          setNewOptions(updated);
                        }}
                        placeholder={`Option ${i + 1}`}
                        className="flex-1 p-4 rounded-2xl bg-slate-950 border border-slate-800 text-white placeholder-slate-700 focus:border-blue-500/50 outline-none transition-all"
                        required
                      />
                      {newOptions.length > 2 && (
                        <button
                          type="button"
                          onClick={() => removeOptionField(i)}
                          className="p-4 rounded-2xl bg-slate-800 text-red-400 hover:bg-red-500 hover:text-white transition-all"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  ))}
                  {newOptions.length < 6 && (
                    <button
                      type="button"
                      onClick={addOptionField}
                      className="w-full py-3 rounded-2xl border border-dashed border-slate-700 text-slate-500 hover:border-blue-500/50 hover:text-blue-400 transition-all text-sm font-bold"
                    >
                      + Add Option
                    </button>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Duration (Hours)</label>
                  <select
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full p-4 rounded-2xl bg-slate-950 border border-slate-800 text-white outline-none transition-all"
                  >
                    <option value="1">1 Hour</option>
                    <option value="6">6 Hours</option>
                    <option value="12">12 Hours</option>
                    <option value="24">24 Hours</option>
                    <option value="48">48 Hours</option>
                    <option value="168">1 Week</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full py-5 rounded-2xl bg-blue-600 text-white font-black text-lg shadow-2xl shadow-blue-600/20 hover:bg-blue-500 transition-all"
                >
                  Launch Poll
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
