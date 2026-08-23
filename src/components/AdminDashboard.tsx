import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Save, Music, Video, Image as ImageIcon, 
  Settings, Info, Palette, Plus, Trash2, 
  ExternalLink, CheckCircle2, AlertCircle, RefreshCw,
  GripVertical, User, GraduationCap as GradIcon,
  Github, Layout, BarChart3, Search, FileText,
  Eye, EyeOff, ArrowRight, Download, Zap
} from 'lucide-react';
import { db } from '../firebase';
import { doc, onSnapshot, setDoc, collection, query, orderBy, updateDoc, deleteDoc, getDocs, addDoc } from 'firebase/firestore';
import {
  DndContext, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface AppConfig {
  batchName: string;
  batchYear: string;
  announcement: string;
  theme: string;
  musicLinks: { id: string; title: string; url: string }[];
  videoLinks: { id: string; title: string; url: string }[];
  imageLinks: { id: string; title: string; url: string }[];
  sections: { id: string; label: string; enabled: boolean }[];
  githubRepo?: string;
}

interface Mentor {
  id: string;
  name: string;
  subject: string;
  image: string;
  order: number;
}

interface Student {
  id: string;
  name: string;
  specialty: string;
  order: number;
  image?: string;
}

const DEFAULT_CONFIG: AppConfig = {
  batchName: "B.Sc. OPTOMETRY",
  batchYear: "2022-2026",
  announcement: "Celebrating the journey of 20 visionaries who turned dreams into clarity.",
  theme: "default",
  musicLinks: [{ id: '1', title: "Farewell Anthem", url: "" }],
  videoLinks: [{ id: '1', title: "Batch Memories", url: "dQw4w9WgXcQ" }],
  imageLinks: [
    { id: '1', title: "Campus Sunset", url: "https://picsum.photos/seed/batch1/800/600" },
    { id: '2', title: "Group Photo", url: "https://picsum.photos/seed/batch2/800/600" }
  ],
  sections: [
    { id: 'journey', label: 'Journey Timeline', enabled: true },
    { id: 'batch', label: 'The 20 Visionaries', enabled: true },
    { id: 'skills', label: 'Skills Mastered', enabled: true },
    { id: 'mentors', label: 'Teacher Tributes', enabled: true },
    { id: 'videos', label: 'Video Memories', enabled: true },
    { id: 'gallery', label: 'Photo Gallery', enabled: true },
    { id: 'guestbook', label: 'Guestbook', enabled: true },
    { id: 'poll', label: 'Batch Polls', enabled: true }
  ]
};

function SortableItem({ id, children, isDragDisabled = false }: { id: string; children: React.ReactNode; isDragDisabled?: boolean }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id, disabled: isDragDisabled });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} className="flex gap-3 items-center">
      {!isDragDisabled && (
        <div {...attributes} {...listeners} className="cursor-grab p-2 text-slate-600 hover:text-slate-400">
          <GripVertical className="w-4 h-4" />
        </div>
      )}
      {children}
    </div>
  );
}

export default function AdminDashboard({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [config, setConfig] = useState<AppConfig>(DEFAULT_CONFIG);
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [timeline, setTimeline] = useState<any[]>([]);
  const [skills, setSkills] = useState<any[]>([]);
  const [stats, setStats] = useState({ tributes: 0, guestbook: 0, students: 0, mentors: 0 });
  const [activeTab, setActiveTab] = useState<'dashboard' | 'general' | 'media' | 'theme' | 'people' | 'layout' | 'github' | 'timeline' | 'skills'>('dashboard');
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<{ type: string, index: number | string, id?: string } | null>(null);
  const [editingMedia, setEditingMedia] = useState<{ type: 'musicLinks' | 'videoLinks' | 'imageLinks', index: number, item: { id: string, title: string, url: string } } | null>(null);
  const [isAddingMedia, setIsAddingMedia] = useState<'musicLinks' | 'videoLinks' | 'imageLinks' | null>(null);
  
  // GitHub Explorer State
  const [ghRepo, setGhRepo] = useState('');
  const [ghPath, setGhPath] = useState('');
  const [ghFiles, setGhFiles] = useState<{ name: string; download_url: string; type: string }[]>([]);
  const [isFetchingGh, setIsFetchingGh] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    const unsubscribeConfig = onSnapshot(doc(db, 'appConfig', 'main'), (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data() as AppConfig;
        const ensureIds = (list: any[]) => list?.map((item, idx) => ({ ...item, id: item.id || `item-${idx}` })) || [];
        setConfig({
          ...DEFAULT_CONFIG,
          ...data,
          musicLinks: ensureIds(data.musicLinks),
          videoLinks: ensureIds(data.videoLinks),
          imageLinks: ensureIds(data.imageLinks),
          sections: data.sections || DEFAULT_CONFIG.sections,
        });
        if (data.githubRepo) setGhRepo(data.githubRepo);
      }
    }, (error) => {
      console.warn("[Firebase] admin appConfig listener:", error.message);
    });

    const unsubscribeMentors = onSnapshot(query(collection(db, 'mentors'), orderBy('order', 'asc')), (snapshot) => {
      setMentors(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Mentor)));
    }, (error) => {
      console.warn("[Firebase] admin mentors listener:", error.message);
    });

    const unsubscribeStudents = onSnapshot(query(collection(db, 'students'), orderBy('order', 'asc')), (snapshot) => {
      setStudents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Student)));
    }, (error) => {
      console.warn("[Firebase] admin students listener:", error.message);
    });

    const unsubscribeTimeline = onSnapshot(query(collection(db, 'timeline'), orderBy('order', 'asc')), (snapshot) => {
      setTimeline(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => {
      console.warn("[Firebase] admin timeline listener:", error.message);
    });

    const unsubscribeSkills = onSnapshot(query(collection(db, 'skills'), orderBy('order', 'asc')), (snapshot) => {
      setSkills(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => {
      console.warn("[Firebase] admin skills listener:", error.message);
    });

    // Fetch Stats
    const fetchStats = async () => {
      try {
        const tributesSnap = await getDocs(collection(db, 'tributes'));
        const guestbookSnap = await getDocs(collection(db, 'guestbook'));
        const studentsSnap = await getDocs(collection(db, 'students'));
        const mentorsSnap = await getDocs(collection(db, 'mentors'));
        setStats({
          tributes: tributesSnap.size,
          guestbook: guestbookSnap.size,
          students: studentsSnap.size,
          mentors: mentorsSnap.size
        });
      } catch (err) {
        console.warn("[Firebase] fetchStats notice:", err);
      }
    };
    fetchStats();

    return () => {
      unsubscribeConfig();
      unsubscribeMentors();
      unsubscribeStudents();
      unsubscribeTimeline();
      unsubscribeSkills();
    };
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    setMessage(null);
    try {
      await setDoc(doc(db, 'appConfig', 'main'), { ...config, githubRepo: ghRepo });
      setMessage({ type: 'success', text: 'Configuration saved successfully!' });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error("Error saving config:", error);
      setMessage({ type: 'error', text: 'Failed to save configuration.' });
    } finally {
      setIsSaving(false);
    }
  };

  const fetchGhFiles = async () => {
    if (!ghRepo) return;
    setIsFetchingGh(true);
    try {
      const res = await fetch(`https://api.github.com/repos/${ghRepo}/contents/${ghPath}`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setGhFiles(data);
      } else {
        setMessage({ type: 'error', text: 'Invalid repo or path' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to fetch GitHub files' });
    } finally {
      setIsFetchingGh(false);
    }
  };

  const addFromGh = (file: { name: string; download_url: string }) => {
    const isImage = /\.(jpg|jpeg|png|gif|webp)$/i.test(file.name);
    const isMusic = /\.(mp3|wav|ogg)$/i.test(file.name);

    if (isImage) {
      setConfig({
        ...config,
        imageLinks: [...config.imageLinks, { id: crypto.randomUUID(), title: file.name, url: file.download_url }]
      });
      setMessage({ type: 'success', text: `Added ${file.name} to Gallery` });
    } else if (isMusic) {
      setConfig({
        ...config,
        musicLinks: [...config.musicLinks, { id: crypto.randomUUID(), title: file.name, url: file.download_url }]
      });
      setMessage({ type: 'success', text: `Added ${file.name} to Playlist` });
    } else {
      setMessage({ type: 'error', text: 'Unsupported file type' });
    }
    setTimeout(() => setMessage(null), 2000);
  };

  const addItem = (type: 'musicLinks' | 'videoLinks' | 'imageLinks') => {
    setConfig({
      ...config,
      [type]: [...config[type], { id: crypto.randomUUID(), title: '', url: '' }]
    });
  };

  const removeItem = (type: 'musicLinks' | 'videoLinks' | 'imageLinks', index: number) => {
    const newList = [...config[type]];
    newList.splice(index, 1);
    setConfig({ ...config, [type]: newList });
    setConfirmDelete(null);
  };

  const updateItem = (type: 'musicLinks' | 'videoLinks' | 'imageLinks', index: number, field: 'title' | 'url', value: string) => {
    const newList = [...config[type]];
    newList[index] = { ...newList[index], [field]: value };
    setConfig({ ...config, [type]: newList });
  };

  const handleDragEnd = (event: DragEndEvent, type: 'musicLinks' | 'videoLinks' | 'imageLinks' | 'sections') => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setConfig((prev) => {
        const list = prev[type as keyof AppConfig] as any[];
        const oldIndex = list.findIndex((item) => item.id === active.id);
        const newIndex = list.findIndex((item) => item.id === over.id);
        return {
          ...prev,
          [type]: arrayMove(list, oldIndex, newIndex),
        };
      });
    }
  };

  const updatePersonPhoto = async (collectionName: 'mentors' | 'students', id: string, photoUrl: string) => {
    try {
      await updateDoc(doc(db, collectionName, id), { image: photoUrl });
      setMessage({ type: 'success', text: 'Photo updated!' });
      setTimeout(() => setMessage(null), 2000);
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to update photo.' });
    }
  };

  const deletePerson = async (collectionName: 'mentors' | 'students' | 'timeline' | 'skills', id: string) => {
    try {
      await deleteDoc(doc(db, collectionName, id));
      setConfirmDelete(null);
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to delete.' });
    }
  };

  const seedInitialData = async (type: 'timeline' | 'skills') => {
    const data = type === 'timeline' ? [
      { year: 'Year 1', title: 'Foundations', description: 'The journey began...', iconName: 'Microscope', color: 'bg-blue-500', order: 1 },
      { year: 'Year 2', title: 'Clinical Depth', description: 'Diving deeper...', iconName: 'ClipboardList', color: 'bg-purple-500', order: 2 },
      { year: 'Year 3', title: 'Road to Internship', description: 'The final stretch...', iconName: 'Eye', color: 'bg-teal-500', order: 3 },
    ] : [
      { name: 'Refraction', iconName: 'Eye', description: 'Mastering refractive errors.', order: 1 },
      { name: 'Slit Lamp', iconName: 'Microscope', description: 'Biomicroscopy.', order: 2 },
    ];

    try {
      for (const item of data) {
        await addDoc(collection(db, type), item);
      }
      setMessage({ type: 'success', text: `${type} data seeded!` });
    } catch (error) {
      setMessage({ type: 'error', text: 'Seeding failed.' });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/90 backdrop-blur-xl"
      />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-5xl h-[85vh] bg-slate-900 border border-slate-800 rounded-[3rem] shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="p-8 border-b border-slate-800 flex items-center justify-between bg-slate-900/50 backdrop-blur-md">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-blue-500/10 border border-blue-500/20">
              <Settings className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-white tracking-tight">Admin Control Center</h2>
              <p className="text-slate-500 text-xs uppercase tracking-widest font-bold">Customize your digital farewell</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-3 rounded-full bg-slate-800 text-slate-400 hover:text-white transition-all"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* Sidebar */}
          <div className="w-64 border-r border-slate-800 p-6 space-y-2 bg-slate-900/30 overflow-y-auto">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'dashboard' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-400 hover:bg-slate-800'
              }`}
            >
              <BarChart3 className="w-4 h-4" /> Overview
            </button>
            <button
              onClick={() => setActiveTab('general')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'general' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-400 hover:bg-slate-800'
              }`}
            >
              <Info className="w-4 h-4" /> General Info
            </button>
            <button
              onClick={() => setActiveTab('media')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'media' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-400 hover:bg-slate-800'
              }`}
            >
              <Video className="w-4 h-4" /> Media Links
            </button>
            <button
              onClick={() => setActiveTab('github')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'github' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-400 hover:bg-slate-800'
              }`}
            >
              <Github className="w-4 h-4" /> GitHub Sync
            </button>
            <button
              onClick={() => setActiveTab('people')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'people' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-400 hover:bg-slate-800'
              }`}
            >
              <User className="w-4 h-4" /> Mentors & Students
            </button>
            <button
              onClick={() => setActiveTab('timeline')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'timeline' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-400 hover:bg-slate-800'
              }`}
            >
              <RefreshCw className="w-4 h-4" /> Timeline
            </button>
            <button
              onClick={() => setActiveTab('skills')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'skills' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-400 hover:bg-slate-800'
              }`}
            >
              <Zap className="w-4 h-4" /> Skills
            </button>
            <button
              onClick={() => setActiveTab('layout')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'layout' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-400 hover:bg-slate-800'
              }`}
            >
              <Layout className="w-4 h-4" /> Page Layout
            </button>
            <button
              onClick={() => setActiveTab('theme')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'theme' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-400 hover:bg-slate-800'
              }`}
            >
              <Palette className="w-4 h-4" /> Theme & Style
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-8 bg-slate-950/30">
            <AnimatePresence mode="wait">
              {activeTab === 'dashboard' && (
                <motion.div
                  key="dashboard"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-8"
                >
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                    {[
                      { label: 'Total Students', value: stats.students, icon: GradIcon, color: 'text-blue-400' },
                      { label: 'Total Mentors', value: stats.mentors, icon: User, color: 'text-purple-400' },
                      { label: 'Tributes Left', value: stats.tributes, icon: FileText, color: 'text-green-400' },
                      { label: 'Guestbook Entries', value: stats.guestbook, icon: CheckCircle2, color: 'text-orange-400' },
                    ].map((stat, i) => (
                      <div key={i} className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl">
                        <stat.icon className={`w-6 h-6 ${stat.color} mb-4`} />
                        <p className="text-3xl font-black text-white">{stat.value}</p>
                        <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">{stat.label}</p>
                      </div>
                    ))}
                  </div>

                  <div className="p-8 rounded-[3rem] bg-gradient-to-br from-blue-600/10 to-purple-600/10 border border-blue-500/20">
                    <h3 className="text-xl font-black text-white mb-4">Welcome back, Admin</h3>
                    <p className="text-slate-400 leading-relaxed">
                      This is your professional control center. From here, you can manage every aspect of the farewell website, 
                      from real-time content updates to advanced layout customization and GitHub asset synchronization.
                    </p>
                  </div>
                </motion.div>
              )}
              {activeTab === 'general' && (
                <motion.div
                  key="general"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Batch Name</label>
                      <input
                        type="text"
                        value={config.batchName}
                        onChange={(e) => setConfig({ ...config, batchName: e.target.value })}
                        className="w-full p-4 rounded-2xl bg-slate-900 border border-slate-800 text-white focus:border-blue-500 transition-all outline-none"
                        placeholder="e.g. B.Sc. OPTOMETRY"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Batch Year</label>
                      <input
                        type="text"
                        value={config.batchYear}
                        onChange={(e) => setConfig({ ...config, batchYear: e.target.value })}
                        className="w-full p-4 rounded-2xl bg-slate-900 border border-slate-800 text-white focus:border-blue-500 transition-all outline-none"
                        placeholder="e.g. 2022-2026"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Hero Announcement</label>
                    <textarea
                      value={config.announcement}
                      onChange={(e) => setConfig({ ...config, announcement: e.target.value })}
                      className="w-full p-4 rounded-2xl bg-slate-900 border border-slate-800 text-white focus:border-blue-500 transition-all outline-none h-32 resize-none"
                      placeholder="Enter a welcoming message..."
                    />
                  </div>
                </motion.div>
              )}

              {activeTab === 'media' && (
                <motion.div
                  key="media"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-12"
                >
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <h3 className="text-2xl font-black text-white tracking-tight">Media Library</h3>
                      <p className="text-slate-500 text-sm">Manage your photos, videos, and music playlist</p>
                    </div>
                    <div className="flex gap-3">
                      <button 
                        onClick={() => setIsAddingMedia('imageLinks')}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-500/10 text-green-400 hover:bg-green-500 hover:text-white transition-all text-sm font-bold"
                      >
                        <ImageIcon className="w-4 h-4" /> Upload Photo
                      </button>
                      <button 
                        onClick={() => setIsAddingMedia('videoLinks')}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-500/10 text-blue-400 hover:bg-blue-500 hover:text-white transition-all text-sm font-bold"
                      >
                        <Video className="w-4 h-4" /> Add Video
                      </button>
                      <button 
                        onClick={() => setIsAddingMedia('musicLinks')}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-500/10 text-purple-400 hover:bg-purple-500 hover:text-white transition-all text-sm font-bold"
                      >
                        <Music className="w-4 h-4" /> Add Music
                      </button>
                    </div>
                  </div>

                  {/* Music Links */}
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                      <Music className="w-4 h-4" /> Music Playlist ({config.musicLinks.length})
                    </h4>
                    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={(e) => handleDragEnd(e, 'musicLinks')}>
                      <SortableContext items={config.musicLinks.map(l => l.id)} strategy={verticalListSortingStrategy}>
                        <div className="grid grid-cols-1 gap-3">
                          {config.musicLinks.map((link, idx) => (
                            <SortableItem key={link.id} id={link.id}>
                              <div className="flex-1 p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center gap-4 group hover:border-purple-500/30 transition-all">
                                <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
                                  <Music className="w-5 h-5 text-purple-400" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-white font-bold truncate">{link.title || 'Untitled Track'}</p>
                                  <p className="text-slate-500 text-xs truncate">{link.url || 'No URL provided'}</p>
                                </div>
                                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
                                  <button 
                                    onClick={() => setEditingMedia({ type: 'musicLinks', index: idx, item: link })}
                                    className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
                                  >
                                    <Settings className="w-4 h-4" />
                                  </button>
                                  <button 
                                    onClick={() => setConfirmDelete({ type: 'musicLinks', index: idx })}
                                    className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            </SortableItem>
                          ))}
                        </div>
                      </SortableContext>
                    </DndContext>
                  </div>

                  {/* Video Links */}
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                      <Video className="w-4 h-4" /> Video Memories ({config.videoLinks.length})
                    </h4>
                    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={(e) => handleDragEnd(e, 'videoLinks')}>
                      <SortableContext items={config.videoLinks.map(l => l.id)} strategy={verticalListSortingStrategy}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {config.videoLinks.map((link, idx) => (
                            <SortableItem key={link.id} id={link.id}>
                              <div className="flex-1 p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center gap-4 group hover:border-blue-500/30 transition-all">
                                <div className="w-16 h-10 rounded-lg bg-slate-800 overflow-hidden relative">
                                  {link.url && (
                                    <img 
                                      src={`https://img.youtube.com/vi/${link.url}/mqdefault.jpg`} 
                                      alt="" 
                                      className="w-full h-full object-cover opacity-50"
                                      referrerPolicy="no-referrer"
                                    />
                                  )}
                                  <Video className="w-4 h-4 text-blue-400 absolute inset-0 m-auto" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-white font-bold truncate text-sm">{link.title || 'Untitled Video'}</p>
                                  <p className="text-slate-500 text-[10px] truncate">ID: {link.url}</p>
                                </div>
                                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
                                  <button 
                                    onClick={() => setEditingMedia({ type: 'videoLinks', index: idx, item: link })}
                                    className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
                                  >
                                    <Settings className="w-4 h-4" />
                                  </button>
                                  <button 
                                    onClick={() => setConfirmDelete({ type: 'videoLinks', index: idx })}
                                    className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            </SortableItem>
                          ))}
                        </div>
                      </SortableContext>
                    </DndContext>
                  </div>

                  {/* Image Links */}
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                      <ImageIcon className="w-4 h-4" /> Photo Gallery ({config.imageLinks.length})
                    </h4>
                    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={(e) => handleDragEnd(e, 'imageLinks')}>
                      <SortableContext items={config.imageLinks.map(l => l.id)} strategy={verticalListSortingStrategy}>
                        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                          {config.imageLinks.map((link, idx) => (
                            <SortableItem key={link.id} id={link.id}>
                              <div className="flex-1 p-3 rounded-2xl bg-slate-900 border border-slate-800 group hover:border-green-500/30 transition-all">
                                <div className="aspect-video rounded-xl bg-slate-800 overflow-hidden mb-3 relative">
                                  <img 
                                    src={link.url} 
                                    alt={link.title} 
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                    referrerPolicy="no-referrer"
                                  />
                                  <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                    <button 
                                      onClick={() => setEditingMedia({ type: 'imageLinks', index: idx, item: link })}
                                      className="p-2 rounded-lg bg-white/10 backdrop-blur-md text-white hover:bg-white/20"
                                    >
                                      <Settings className="w-4 h-4" />
                                    </button>
                                    <button 
                                      onClick={() => setConfirmDelete({ type: 'imageLinks', index: idx })}
                                      className="p-2 rounded-lg bg-red-500/20 backdrop-blur-md text-red-400 hover:bg-red-500 hover:text-white"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </div>
                                <p className="text-white font-bold text-xs truncate px-1">{link.title || 'Untitled Photo'}</p>
                              </div>
                            </SortableItem>
                          ))}
                        </div>
                      </SortableContext>
                    </DndContext>
                  </div>
                </motion.div>
              )}

              {activeTab === 'theme' && (
                <motion.div
                  key="theme"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="grid grid-cols-3 gap-4">
                    {['default', 'midnight', 'sunset', 'emerald', 'royal', 'minimal'].map((t) => (
                      <button
                        key={t}
                        onClick={() => setConfig({ ...config, theme: t })}
                        className={`p-6 rounded-[2rem] border-2 transition-all text-center capitalize font-black tracking-tight ${
                          config.theme === t 
                            ? 'bg-blue-500/10 border-blue-500 text-white' 
                            : 'bg-slate-900 border-slate-800 text-slate-500 hover:border-slate-700'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                  <div className="p-6 rounded-3xl bg-blue-500/5 border border-blue-500/10">
                    <p className="text-slate-400 text-sm leading-relaxed">
                      Themes adjust the global color palette, gradients, and font styles across the entire application. 
                      Changes are applied instantly to all visitors.
                    </p>
                  </div>
                </motion.div>
              )}

              {activeTab === 'github' && (
                <motion.div
                  key="github"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="p-8 rounded-[3rem] bg-slate-900 border border-slate-800 space-y-6">
                    <div className="flex items-center gap-4">
                      <div className="p-3 rounded-2xl bg-slate-800">
                        <Github className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h4 className="text-xl font-black text-white">GitHub Asset Sync</h4>
                        <p className="text-slate-500 text-xs">Import photos and music directly from your repository</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Repository (owner/repo)</label>
                        <input
                          type="text"
                          value={ghRepo}
                          onChange={(e) => setGhRepo(e.target.value)}
                          className="w-full p-4 rounded-2xl bg-slate-950 border border-slate-800 text-white"
                          placeholder="e.g. jmrsai987/farewell-assets"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Path (optional)</label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={ghPath}
                            onChange={(e) => setGhPath(e.target.value)}
                            className="flex-1 p-4 rounded-2xl bg-slate-950 border border-slate-800 text-white"
                            placeholder="e.g. images"
                          />
                          <button 
                            onClick={fetchGhFiles}
                            disabled={isFetchingGh}
                            className="px-6 rounded-2xl bg-blue-600 text-white font-bold hover:bg-blue-500 transition-all disabled:opacity-50"
                          >
                            {isFetchingGh ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {ghFiles.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {ghFiles.map((file, i) => {
                        const isImage = /\.(jpg|jpeg|png|gif|webp)$/i.test(file.name);
                        const isMusic = /\.(mp3|wav|ogg)$/i.test(file.name);
                        if (!isImage && !isMusic) return null;

                        return (
                          <div key={i} className="p-4 rounded-3xl bg-slate-900 border border-slate-800 flex items-center gap-4 group hover:border-blue-500/50 transition-all">
                            <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center">
                              {isImage ? <ImageIcon className="w-5 h-5 text-green-400" /> : <Music className="w-5 h-5 text-purple-400" />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-white font-bold text-sm truncate">{file.name}</p>
                              <p className="text-slate-500 text-[10px] uppercase font-bold">{isImage ? 'Image' : 'Audio'}</p>
                            </div>
                            <button 
                              onClick={() => addFromGh(file)}
                              className="p-2 rounded-lg bg-blue-500/10 text-blue-400 opacity-0 group-hover:opacity-100 transition-all hover:bg-blue-600 hover:text-white"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === 'timeline' && (
                <motion.div
                  key="timeline"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-2xl font-black text-white">Journey Timeline</h3>
                    <div className="flex gap-2">
                      {timeline.length === 0 && (
                        <button onClick={() => seedInitialData('timeline')} className="px-4 py-2 bg-slate-800 text-white rounded-xl text-xs font-bold">Seed Initial</button>
                      )}
                      <button 
                        onClick={() => {
                          addDoc(collection(db, 'timeline'), { year: 'New Year', title: 'New Event', description: '', iconName: 'Clock', color: 'bg-blue-500', order: timeline.length + 1 });
                        }}
                        className="p-2 rounded-xl bg-blue-600 text-white"
                      >
                        <Plus className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                  <div className="space-y-4">
                    {timeline.map((item) => (
                      <div key={item.id} className="p-6 rounded-3xl bg-slate-900 border border-slate-800 flex items-center gap-6 group">
                        <div className={`w-12 h-12 rounded-2xl ${item.color} flex items-center justify-center text-white`}>
                          <RefreshCw className="w-6 h-6" />
                        </div>
                        <div className="flex-1 space-y-2">
                          <div className="flex gap-4">
                            <input 
                              value={item.year} 
                              onChange={(e) => updateDoc(doc(db, 'timeline', item.id), { year: e.target.value })}
                              className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1 text-xs text-white w-24"
                            />
                            <input 
                              value={item.title} 
                              onChange={(e) => updateDoc(doc(db, 'timeline', item.id), { title: e.target.value })}
                              className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1 text-xs text-white flex-1"
                            />
                          </div>
                          <textarea 
                            value={item.description} 
                            onChange={(e) => updateDoc(doc(db, 'timeline', item.id), { description: e.target.value })}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-400 h-20 resize-none"
                          />
                        </div>
                        <button onClick={() => setConfirmDelete({ type: 'timeline', index: 0, id: item.id })} className="p-2 text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {activeTab === 'skills' && (
                <motion.div
                  key="skills"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-2xl font-black text-white">Skills & Instruments</h3>
                    <div className="flex gap-2">
                      {skills.length === 0 && (
                        <button onClick={() => seedInitialData('skills')} className="px-4 py-2 bg-slate-800 text-white rounded-xl text-xs font-bold">Seed Initial</button>
                      )}
                      <button 
                        onClick={() => {
                          addDoc(collection(db, 'skills'), { name: 'New Skill', description: '', iconName: 'Eye', order: skills.length + 1 });
                        }}
                        className="p-2 rounded-xl bg-blue-600 text-white"
                      >
                        <Plus className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {skills.map((skill) => (
                      <div key={skill.id} className="p-6 rounded-3xl bg-slate-900 border border-slate-800 flex items-center gap-4 group">
                        <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400">
                          <Zap className="w-5 h-5" />
                        </div>
                        <div className="flex-1 space-y-2">
                          <input 
                            value={skill.name} 
                            onChange={(e) => updateDoc(doc(db, 'skills', skill.id), { name: e.target.value })}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1 text-xs text-white"
                          />
                          <input 
                            value={skill.description} 
                            onChange={(e) => updateDoc(doc(db, 'skills', skill.id), { description: e.target.value })}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1 text-[10px] text-slate-500"
                          />
                        </div>
                        <button onClick={() => setConfirmDelete({ type: 'skills', index: 0, id: skill.id })} className="p-2 text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {activeTab === 'layout' && (
                <motion.div
                  key="layout"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="p-8 rounded-[3rem] bg-slate-900 border border-slate-800">
                    <h4 className="text-xl font-black text-white mb-6 flex items-center gap-3">
                      <Layout className="w-6 h-6 text-blue-400" /> Section Management
                    </h4>
                    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={(e) => handleDragEnd(e, 'sections')}>
                      <SortableContext items={config.sections.map(s => s.id)} strategy={verticalListSortingStrategy}>
                        <div className="space-y-3">
                          {config.sections.map((section, idx) => (
                            <SortableItem key={section.id} id={section.id}>
                              <div className="flex-1 p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                                <span className="text-white font-bold">{section.label}</span>
                                <button 
                                  onClick={() => {
                                    const newSections = [...config.sections];
                                    newSections[idx].enabled = !newSections[idx].enabled;
                                    setConfig({ ...config, sections: newSections });
                                  }}
                                  className={`p-2 rounded-lg transition-all ${
                                    section.enabled ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                                  }`}
                                >
                                  {section.enabled ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                                </button>
                              </div>
                            </SortableItem>
                          ))}
                        </div>
                      </SortableContext>
                    </DndContext>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Media Edit/Add Modal */}
        <AnimatePresence>
          {(editingMedia || isAddingMedia) && (
            <div className="fixed inset-0 z-[400] flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => { setEditingMedia(null); setIsAddingMedia(null); }}
                className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 shadow-2xl"
              >
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-xl font-black text-white">
                    {editingMedia ? 'Edit Media' : `Add ${isAddingMedia === 'musicLinks' ? 'Music' : isAddingMedia === 'videoLinks' ? 'Video' : 'Photo'}`}
                  </h3>
                  <button onClick={() => { setEditingMedia(null); setIsAddingMedia(null); }} className="p-2 text-slate-400 hover:text-white">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Title</label>
                    <input
                      type="text"
                      defaultValue={editingMedia ? editingMedia.item.title : ''}
                      id="media-title"
                      className="w-full p-4 rounded-2xl bg-slate-950 border border-slate-800 text-white outline-none focus:border-blue-500 transition-all"
                      placeholder="Enter title..."
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                      {isAddingMedia === 'videoLinks' || (editingMedia?.type === 'videoLinks') ? 'YouTube Video ID' : 'Source URL'}
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        defaultValue={editingMedia ? editingMedia.item.url : ''}
                        id="media-url"
                        className="w-full p-4 rounded-2xl bg-slate-950 border border-slate-800 text-white outline-none focus:border-blue-500 transition-all"
                        placeholder={isAddingMedia === 'videoLinks' || (editingMedia?.type === 'videoLinks') ? 'e.g. dQw4w9WgXcQ' : 'https://...'}
                      />
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600">
                        <Download className="w-4 h-4" />
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      const title = (document.getElementById('media-title') as HTMLInputElement).value;
                      const url = (document.getElementById('media-url') as HTMLInputElement).value;
                      
                      if (editingMedia) {
                        updateItem(editingMedia.type, editingMedia.index, 'title', title);
                        updateItem(editingMedia.type, editingMedia.index, 'url', url);
                        setEditingMedia(null);
                      } else if (isAddingMedia) {
                        if (title && url) {
                          setConfig({
                            ...config,
                            [isAddingMedia]: [...config[isAddingMedia], { id: crypto.randomUUID(), title, url }]
                          });
                          setIsAddingMedia(null);
                        }
                      }
                    }}
                    className="w-full py-4 rounded-2xl bg-blue-600 text-white font-black text-sm hover:bg-blue-500 transition-all shadow-xl shadow-blue-600/20"
                  >
                    {editingMedia ? 'Update Changes' : 'Confirm Upload'}
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Delete Confirmation Modal */}
        <AnimatePresence>
          {confirmDelete && (
            <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setConfirmDelete(null)}
                className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="relative w-full max-w-sm bg-slate-900 border border-slate-800 rounded-[2rem] p-8 shadow-2xl text-center"
              >
                <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-6">
                  <Trash2 className="w-8 h-8 text-red-500" />
                </div>
                <h3 className="text-xl font-black text-white mb-2">Are you sure?</h3>
                <p className="text-slate-400 text-sm mb-8">This action cannot be undone. This item will be permanently removed.</p>
                <div className="flex gap-4">
                  <button
                    onClick={() => setConfirmDelete(null)}
                    className="flex-1 py-3 rounded-xl bg-slate-800 text-white font-bold hover:bg-slate-700 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      if (confirmDelete.type === 'mentors' || confirmDelete.type === 'students') {
                        deletePerson(confirmDelete.type, confirmDelete.id!);
                      } else {
                        removeItem(confirmDelete.type as any, confirmDelete.index as number);
                      }
                    }}
                    className="flex-1 py-3 rounded-xl bg-red-600 text-white font-bold hover:bg-red-500 transition-all"
                  >
                    Delete
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Footer */}
        <div className="p-8 border-t border-slate-800 flex items-center justify-between bg-slate-900/50 backdrop-blur-md">
          <div className="flex items-center gap-4">
            <AnimatePresence>
              {message && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className={`flex items-center gap-2 text-sm font-bold ${
                    message.type === 'success' ? 'text-green-400' : 'text-red-400'
                  }`}
                >
                  {message.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                  {message.text}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="flex gap-4">
            <button
              onClick={onClose}
              className="px-8 py-4 rounded-2xl bg-slate-800 text-white font-bold hover:bg-slate-700 transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="px-8 py-4 rounded-2xl bg-blue-600 text-white font-bold flex items-center gap-2 hover:bg-blue-500 transition-all shadow-xl shadow-blue-600/20 disabled:opacity-50"
            >
              {isSaving ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
              Save Changes
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
