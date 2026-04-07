import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { db, auth, signInWithGoogle, logout } from '../firebase';
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp, deleteDoc, doc } from 'firebase/firestore';
import { Send, Trash2, LogIn, LogOut } from 'lucide-react';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: any;
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

interface Message {
  id: string;
  text: string;
  authorName: string;
  authorPhoto: string;
  authorUid: string;
  createdAt: any;
}

export default function Guestbook() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [user, setUser] = useState(auth.currentUser);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribeAuth = auth.onAuthStateChanged((user) => {
      setUser(user);
      setLoading(false);
    });

    const q = query(collection(db, 'messages'), orderBy('createdAt', 'desc'));
    const unsubscribeMessages = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Message[];
      setMessages(msgs);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'messages');
    });

    return () => {
      unsubscribeAuth();
      unsubscribeMessages();
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newMessage.trim()) return;

    try {
      await addDoc(collection(db, 'messages'), {
        text: newMessage,
        authorName: user.displayName || 'Anonymous',
        authorPhoto: user.photoURL || '',
        authorUid: user.uid,
        createdAt: serverTimestamp(),
      });
      setNewMessage('');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'messages');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'messages', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `messages/${id}`);
    }
  };

  if (loading) return <div className="text-center text-slate-500">Loading guestbook...</div>;

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-12 flex flex-col items-center gap-6">
        {!user ? (
          <button
            onClick={signInWithGoogle}
            className="flex items-center gap-3 px-8 py-4 bg-white text-slate-950 rounded-full font-bold shadow-xl hover:scale-105 transition-transform"
          >
            <LogIn className="w-5 h-5" />
            Sign in with Google to leave a message
          </button>
        ) : (
          <div className="w-full space-y-6">
            <div className="flex items-center justify-between bg-slate-900/50 p-4 rounded-2xl border border-slate-800">
              <div className="flex items-center gap-3">
                <img src={user.photoURL || ''} alt="" className="w-10 h-10 rounded-full" referrerPolicy="no-referrer" />
                <div>
                  <p className="text-white font-bold text-sm">{user.displayName}</p>
                  <p className="text-slate-500 text-xs">{user.email}</p>
                </div>
              </div>
              <button onClick={logout} className="p-2 text-slate-500 hover:text-red-400 transition-colors">
                <LogOut className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="relative">
              <textarea
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Write your farewell message..."
                className="w-full bg-slate-900/50 border border-slate-800 rounded-3xl p-6 pr-16 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 min-h-[120px] resize-none"
                maxLength={500}
              />
              <button
                type="submit"
                disabled={!newMessage.trim()}
                className="absolute bottom-4 right-4 p-3 bg-blue-500 text-white rounded-2xl hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                <Send className="w-5 h-5" />
              </button>
            </form>
          </div>
        )}
      </div>

      <div className="space-y-6">
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="p-6 rounded-3xl bg-slate-900/30 border border-slate-800/50 backdrop-blur-sm group"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <img src={msg.authorPhoto} alt="" className="w-8 h-8 rounded-full" referrerPolicy="no-referrer" />
                  <div>
                    <p className="text-white font-bold text-sm">{msg.authorName}</p>
                    <p className="text-slate-500 text-[10px] uppercase tracking-wider">
                      {msg.createdAt?.toDate().toLocaleDateString()}
                    </p>
                  </div>
                </div>
                {user?.uid === msg.authorUid && (
                  <button
                    onClick={() => handleDelete(msg.id)}
                    className="p-2 text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              <p className="text-slate-300 leading-relaxed">{msg.text}</p>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
