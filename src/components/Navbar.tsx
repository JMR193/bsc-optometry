import { motion, useScroll, useSpring } from 'motion/react';
import { useState, useEffect } from 'react';
import { GraduationCap, Menu, X, LogIn, LogOut, ShieldCheck, LayoutDashboard } from 'lucide-react';
import { auth, signInWithGoogle, logout } from '../firebase';
import { User } from 'firebase/auth';

const navItems = [
  { name: 'Journey', href: '#journey' },
  { name: 'Batch', href: '#batch' },
  { name: 'Skills', href: '#skills' },
  { name: 'Mentors', href: '#mentors' },
  { name: 'Videos', href: '#videos' },
  { name: 'Gallery', href: '#gallery' },
  { name: 'Guestbook', href: '#guestbook' },
  { name: 'Poll', href: '#poll' },
  { name: 'Feedback', href: '#feedback' },
];

export default function Navbar({ onOpenAdmin }: { onOpenAdmin: () => void }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    
    const unsubscribe = auth.onAuthStateChanged((u) => {
      setUser(u);
      setIsAdmin(u?.email === "jmrsai987@gmail.com");
    });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      unsubscribe();
    };
  }, []);

  return (
    <>
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-blue-500 origin-left z-[100]"
        style={{ scaleX }}
      />
      
      <nav className={`fixed top-0 left-0 right-0 z-[90] transition-all duration-300 ${
        isScrolled ? 'py-4 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800' : 'py-6 bg-transparent'
      }`}>
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-8 h-8 text-blue-400" />
            <span className="font-black text-xl tracking-tighter text-white">OPTOMETRY '26</span>
            {isAdmin && (
              <div className="ml-2 px-2 py-0.5 rounded-md bg-blue-500/10 border border-blue-500/20 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-blue-400" />
                <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Admin</span>
              </div>
            )}
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            <div className="flex items-center gap-6">
              {navItems.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  className="text-sm font-medium text-slate-400 hover:text-white transition-colors"
                >
                  {item.name}
                </a>
              ))}
            </div>

            <div className="h-4 w-px bg-slate-800" />

            {isAdmin && (
              <button
                onClick={onOpenAdmin}
                className="p-2 rounded-full bg-blue-500/10 text-blue-400 hover:bg-blue-500 hover:text-white transition-all"
                title="Admin Dashboard"
              >
                <LayoutDashboard className="w-4 h-4" />
              </button>
            )}

            {user ? (
              <div className="flex items-center gap-4">
                <img 
                  src={user.photoURL || ''} 
                  alt={user.displayName || ''} 
                  className="w-8 h-8 rounded-full border border-slate-800"
                  referrerPolicy="no-referrer"
                />
                <button
                  onClick={logout}
                  className="p-2 rounded-full bg-slate-900 text-slate-400 hover:text-white transition-all"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={signInWithGoogle}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-blue-600 text-white text-sm font-bold hover:bg-blue-500 transition-all"
              >
                <LogIn className="w-4 h-4" />
                <span>Login</span>
              </button>
            )}
          </div>

          {/* Mobile Toggle */}
          <button 
            className="md:hidden text-white"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute top-full left-0 right-0 bg-slate-950 border-b border-slate-800 p-6 md:hidden"
          >
            <div className="flex flex-col gap-4">
              {navItems.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-lg font-medium text-slate-400 hover:text-white"
                >
                  {item.name}
                </a>
              ))}
              <div className="pt-4 border-t border-slate-800">
                {user ? (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img src={user.photoURL || ''} className="w-10 h-10 rounded-full" referrerPolicy="no-referrer" />
                      <span className="text-white font-bold">{user.displayName}</span>
                    </div>
                    <button onClick={logout} className="text-slate-400"><LogOut /></button>
                  </div>
                ) : (
                  <button
                    onClick={signInWithGoogle}
                    className="w-full py-4 rounded-2xl bg-blue-600 text-white font-bold flex items-center justify-center gap-2"
                  >
                    <LogIn /> Login with Google
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </nav>
    </>
  );
}
