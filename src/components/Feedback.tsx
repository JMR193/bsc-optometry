import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { db, auth } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { MessageSquare, Send, Star, CheckCircle2 } from 'lucide-react';

export default function Feedback() {
  const [feedback, setFeedback] = useState('');
  const [rating, setRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser || !feedback.trim() || submitting) return;

    setSubmitting(true);
    setError(null);

    try {
      await addDoc(collection(db, 'feedback'), {
        text: feedback.trim(),
        rating,
        authorName: auth.currentUser.displayName || 'Anonymous',
        authorUid: auth.currentUser.uid,
        createdAt: serverTimestamp(),
      });
      setSubmitted(true);
      setFeedback('');
    } catch (err) {
      console.error("Error submitting feedback:", err);
      setError("Failed to submit feedback. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="py-24 px-4 bg-slate-950 relative overflow-hidden">
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-slate-800 to-transparent" />
      
      <div className="max-w-2xl mx-auto relative z-10">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-purple-500/10 border border-purple-500/20 mb-6">
            <MessageSquare className="w-8 h-8 text-purple-400" />
          </div>
          <h2 className="text-4xl font-black text-white tracking-tight mb-4">Your Feedback</h2>
          <p className="text-slate-400">Help us improve the farewell experience for future batches.</p>
        </div>

        <div className="p-8 rounded-[2.5rem] bg-slate-900/40 border border-slate-800/50 backdrop-blur-xl shadow-2xl">
          <AnimatePresence mode="wait">
            {!submitted ? (
              <motion.form
                key="form"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                onSubmit={handleSubmit}
                className="space-y-6"
              >
                <div className="space-y-4">
                  <label className="block text-sm font-bold text-slate-400 uppercase tracking-widest">Rating</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className={`p-2 rounded-xl transition-all ${
                          rating >= star ? 'text-yellow-400' : 'text-slate-700 hover:text-slate-500'
                        }`}
                      >
                        <Star className={`w-8 h-8 ${rating >= star ? 'fill-yellow-400' : ''}`} />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="block text-sm font-bold text-slate-400 uppercase tracking-widest">Message</label>
                  <textarea
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder="Tell us what you think..."
                    className="w-full h-32 p-6 rounded-2xl bg-slate-950 border border-slate-800 text-white placeholder-slate-600 focus:outline-none focus:border-purple-500/50 transition-all resize-none"
                    required
                  />
                </div>

                {error && (
                  <p className="text-red-400 text-sm font-medium">{error}</p>
                )}

                <button
                  type="submit"
                  disabled={submitting || !auth.currentUser || !feedback.trim()}
                  className="w-full py-5 rounded-2xl bg-purple-600 text-white font-black text-lg shadow-2xl shadow-purple-600/20 hover:bg-purple-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      <span>Submit Feedback</span>
                    </>
                  )}
                </button>

                {!auth.currentUser && (
                  <p className="text-center text-slate-500 text-sm">Please sign in to submit feedback.</p>
                )}
              </motion.form>
            ) : (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-12 space-y-6"
              >
                <div className="inline-flex items-center justify-center p-4 rounded-full bg-green-500/10 border border-green-500/20">
                  <CheckCircle2 className="w-12 h-12 text-green-400" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-bold text-white">Thank You!</h3>
                  <p className="text-slate-400">Your feedback has been submitted successfully. We appreciate your input!</p>
                </div>
                <button
                  onClick={() => setSubmitted(false)}
                  className="text-purple-400 font-bold hover:text-purple-300 transition-colors"
                >
                  Submit another feedback
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
