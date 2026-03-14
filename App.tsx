import React, { useContext, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  collection, 
  query, 
  orderBy, 
  where, 
  onSnapshot, 
  addDoc, 
  Timestamp,
  doc,
  updateDoc,
  deleteDoc,
  getDocs,
  limit
} from 'firebase/firestore';
import { signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { db, auth } from './firebase';
import { FirebaseContext } from './FirebaseProvider';
import { SalamiSubmission, PaymentMethod } from './types';
import { 
  MoonDecoration, 
  StarsDecoration, 
  LanternDecoration 
} from './components/Decorations';
import { SalamiCard } from './components/SalamiCard';
import { 
  Send, 
  Copy, 
  Check, 
  LayoutDashboard, 
  LogOut, 
  Trash2, 
  CheckCircle, 
  XCircle,
  Share2,
  Menu,
  X,
  Smartphone,
  CreditCard,
  User,
  MessageSquare,
  DollarSign,
  TrendingUp,
  Users,
  Clock,
  Moon,
  Sparkles
} from 'lucide-react';
import toast from 'react-hot-toast';
import confetti from 'canvas-confetti';

// --- Components ---

const Button = ({ 
  children, 
  onClick, 
  className = "", 
  variant = "primary",
  disabled = false,
  type = "button"
}: any) => {
  const variants = {
    primary: "bg-gradient-to-r from-sky-600 to-sky-500 text-sky-950 hover:shadow-[0_0_20px_rgba(14,165,233,0.4)]",
    secondary: "glass text-sky-100 hover:bg-white/20",
    danger: "bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30",
    success: "bg-sky-500/20 text-sky-400 border border-sky-500/30 hover:bg-sky-500/30"
  };

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`px-6 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50 ${variants[variant as keyof typeof variants]} ${className}`}
    >
      {children}
    </motion.button>
  );
};

const SectionHeading = ({ title, subtitle }: { title: string, subtitle?: string }) => (
  <div className="text-center mb-16">
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      className="inline-block px-4 py-1.5 rounded-full glass border-sky-500/20 mb-4"
    >
      <span className="text-[10px] uppercase tracking-[0.3em] text-sky-400 font-black">Eid Mubarak</span>
    </motion.div>
    <motion.h2 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="text-5xl md:text-7xl font-bold text-gradient mb-6 tracking-tighter"
    >
      {title}
    </motion.h2>
    {subtitle && (
      <motion.p 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.1 }}
        className="text-sky-200/60 max-w-2xl mx-auto text-lg font-light"
      >
        {subtitle}
      </motion.p>
    )}
    <div className="w-32 h-1 bg-white/5 mx-auto mt-10 rounded-full overflow-hidden relative">
      <motion.div 
        animate={{ x: [-128, 128] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="w-1/2 h-full bg-gradient-to-r from-transparent via-sky-500 to-transparent"
      />
    </div>
  </div>
);

// --- Main App ---

export default function App() {
  const { user, settings, loading } = useContext(FirebaseContext);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [submissions, setSubmissions] = useState<SalamiSubmission[]>([]);
  const [allSubmissions, setAllSubmissions] = useState<SalamiSubmission[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    senderName: '',
    amount: '',
    paymentMethod: 'bkash' as PaymentMethod,
    transactionId: '',
    message: ''
  });

  const [imageLoaded, setImageLoaded] = useState(false);

  useEffect(() => {
    if (user) {
      // Check if user is admin
      const checkAdmin = async () => {
        try {
          const adminDoc = await getDocs(query(collection(db, 'admins'), where('email', '==', user.email)));
          if (!adminDoc.empty || user.email === "akonsiam45@gmail.com") {
            setIsAdmin(true);
          }
        } catch (error) {
          console.error("Admin check failed:", error);
          if (user.email === "akonsiam45@gmail.com") {
            setIsAdmin(true);
          }
        }
      };
      checkAdmin();
    } else {
      setIsAdmin(false);
      setShowAdmin(false);
    }
  }, [user]);

  useEffect(() => {
    // Approved submissions for public wall
    const q = query(
      collection(db, 'submissions'), 
      where('status', '==', 'approved'),
      orderBy('createdAt', 'desc'),
      limit(20)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setSubmissions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SalamiSubmission)));
    });

    // All submissions for admin
    let unsubscribeAdmin = () => {};
    if (isAdmin) {
      const qAdmin = query(collection(db, 'submissions'), orderBy('createdAt', 'desc'));
      unsubscribeAdmin = onSnapshot(qAdmin, (snapshot) => {
        setAllSubmissions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SalamiSubmission)));
      });
    }

    return () => {
      unsubscribe();
      unsubscribeAdmin();
    };
  }, [isAdmin]);

  const handleCopy = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    toast.success(`${type} number copied!`);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.senderName || !formData.amount || !formData.transactionId) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'submissions'), {
        ...formData,
        amount: Number(formData.amount),
        status: 'pending',
        createdAt: Timestamp.now()
      });
      
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#0ea5e9', '#38bdf8', '#ffffff']
      });

      toast.success("Salami submitted! Waiting for approval.");
      setFormData({
        senderName: '',
        amount: '',
        paymentMethod: 'bkash',
        transactionId: '',
        message: ''
      });
    } catch (error) {
      console.error(error);
      toast.error("Failed to submit. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusUpdate = async (id: string, status: 'approved' | 'rejected') => {
    try {
      await updateDoc(doc(db, 'submissions', id), { status });
      toast.success(`Submission ${status}`);
    } catch (error) {
      toast.error("Action failed");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this?")) return;
    try {
      await deleteDoc(doc(db, 'submissions', id));
      toast.success("Submission deleted");
    } catch (error) {
      toast.error("Delete failed");
    }
  };

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch (error) {
      toast.error("Login failed");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-sky-950">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-sky-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <StarsDecoration />
      
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center glass rounded-2xl px-6 py-3">
          <div className="flex items-center gap-2">
            <Moon className="text-sky-400 fill-sky-400" size={24} />
            <span className="font-serif text-xl font-bold text-sky-100">Eid Salami</span>
          </div>
          
          <div className="flex items-center gap-4">
            {isAdmin && (
              <button 
                onClick={() => setShowAdmin(!showAdmin)}
                className="p-2 hover:bg-white/10 rounded-full transition-colors text-sky-300"
              >
                {showAdmin ? <X size={24} /> : <LayoutDashboard size={24} />}
              </button>
            )}
            {!user ? (
              <button onClick={handleLogin} className="text-sm font-bold text-sky-300 hover:text-sky-400 transition-colors">
                Admin Login
              </button>
            ) : (
              <button onClick={() => signOut(auth)} className="p-2 hover:bg-white/10 rounded-full transition-colors text-red-400">
                <LogOut size={20} />
              </button>
            )}
          </div>
        </div>
      </nav>

      <AnimatePresence mode="wait">
        {showAdmin ? (
          <motion.main
            key="admin"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="pt-32 pb-20 px-6 max-w-7xl mx-auto"
          >
            <div className="flex justify-between items-end mb-12">
              <div>
                <h1 className="text-4xl font-bold text-gradient">Admin Dashboard</h1>
                <p className="text-sky-300">Manage your Eid Salami submissions</p>
              </div>
              <div className="flex gap-4">
                <div className="glass px-6 py-3 rounded-2xl text-center">
                  <p className="text-xs text-sky-400 uppercase tracking-widest font-bold">Total Salami</p>
                  <p className="text-2xl font-bold text-sky-300">
                    ৳{allSubmissions.filter(s => s.status === 'approved').reduce((acc, s) => acc + s.amount, 0)}
                  </p>
                </div>
                <div className="glass px-6 py-3 rounded-2xl text-center">
                  <p className="text-xs text-sky-400 uppercase tracking-widest font-bold">Pending</p>
                  <p className="text-2xl font-bold text-sky-300">
                    {allSubmissions.filter(s => s.status === 'pending').length}
                  </p>
                </div>
              </div>
            </div>

            <div className="glass rounded-3xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-white/5 border-b border-white/10">
                      <th className="p-6 font-bold text-sky-300">Sender</th>
                      <th className="p-6 font-bold text-sky-300">Amount</th>
                      <th className="p-6 font-bold text-sky-300">Method</th>
                      <th className="p-6 font-bold text-sky-300">Transaction ID</th>
                      <th className="p-6 font-bold text-sky-300">Status</th>
                      <th className="p-6 font-bold text-sky-300 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allSubmissions.map((s) => (
                      <tr key={s.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                        <td className="p-6">
                          <p className="font-bold">{s.senderName}</p>
                          <p className="text-xs text-sky-400">{s.message}</p>
                        </td>
                        <td className="p-6 font-bold text-sky-200">৳{s.amount}</td>
                        <td className="p-6">
                          <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${s.paymentMethod === 'bkash' ? 'bg-pink-500/20 text-pink-400' : 'bg-orange-500/20 text-orange-400'}`}>
                            {s.paymentMethod}
                          </span>
                        </td>
                        <td className="p-6 font-mono text-sm text-sky-300">{s.transactionId}</td>
                        <td className="p-6">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                            s.status === 'approved' ? 'bg-sky-500/20 text-sky-400' :
                            s.status === 'rejected' ? 'bg-red-500/20 text-red-400' :
                            'bg-sky-500/20 text-sky-400'
                          }`}>
                            {s.status}
                          </span>
                        </td>
                        <td className="p-6 text-right">
                          <div className="flex justify-end gap-2">
                            {s.status === 'pending' && (
                              <>
                                <button onClick={() => handleStatusUpdate(s.id!, 'approved')} className="p-2 hover:bg-sky-500/20 text-sky-400 rounded-lg transition-colors">
                                  <CheckCircle size={20} />
                                </button>
                                <button onClick={() => handleStatusUpdate(s.id!, 'rejected')} className="p-2 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors">
                                  <XCircle size={20} />
                                </button>
                              </>
                            )}
                            <button onClick={() => handleDelete(s.id!)} className="p-2 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors">
                              <Trash2 size={20} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.main>
        ) : (
          <motion.main
            key="public"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Hero Section */}
            <section className="relative min-h-screen flex flex-col items-center justify-center pt-20 px-6">
              <MoonDecoration />
              <LanternDecoration className="absolute top-20 left-10 hidden md:block" />
              <LanternDecoration className="absolute top-40 left-32 hidden md:block" />
              
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="text-center z-10"
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className="relative w-40 h-40 md:w-56 md:h-56 mx-auto mb-10"
                >
                  {/* Rotating Border Animation */}
                  <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-sky-500 via-sky-300 to-sky-500 animate-rotate-slow opacity-70 blur-sm" />
                  <div className="absolute inset-1 rounded-full bg-sky-950 z-0" />
                  
                  <div className="relative w-full h-full rounded-full p-1.5 overflow-hidden z-10 border border-white/10 bg-sky-900/50">
                    {!imageLoaded && (
                      <div className="absolute inset-0 shimmer rounded-full" />
                    )}
                    <img 
                      src={settings?.profilePhotoUrl} 
                      alt="Moseur Rohman Roche" 
                      onLoad={() => setImageLoaded(true)}
                      className={`w-full h-full object-cover rounded-full shadow-2xl transition-all duration-1000 hover:scale-110 ${imageLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
                      referrerPolicy="no-referrer"
                      loading="eager"
                    />
                  </div>
                  
                  {/* Decorative Elements around image */}
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    className="absolute -inset-4 border-2 border-dashed border-sky-500/20 rounded-full pointer-events-none"
                  />
                </motion.div>

                <h1 className="text-6xl md:text-8xl font-bold text-gradient mb-6 tracking-tight">
                  {settings?.heroTitle}
                </h1>
                <p className="text-xl md:text-2xl text-sky-200/80 mb-12 max-w-2xl mx-auto leading-relaxed font-light">
                  {settings?.heroSubtitle}
                </p>
                
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button onClick={() => document.getElementById('payment')?.scrollIntoView({ behavior: 'smooth' })}>
                    <Send size={20} /> Send Salami
                  </Button>
                  <Button variant="secondary" onClick={() => document.getElementById('wall')?.scrollIntoView({ behavior: 'smooth' })}>
                    <Users size={20} /> Salami Wall
                  </Button>
                </div>
              </motion.div>

              <motion.div 
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute bottom-10 left-1/2 -translate-x-1/2 text-sky-400/50"
              >
                <div className="w-6 h-10 border-2 border-current rounded-full flex justify-center p-1">
                  <div className="w-1 h-2 bg-current rounded-full" />
                </div>
              </motion.div>
            </section>

            {/* About Section */}
            <section id="about" className="py-24 px-6 relative">
              <div className="max-w-4xl mx-auto">
                <SectionHeading 
                  title="A Message from Moseur" 
                  subtitle="Eid is all about sharing happiness and love."
                />
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  className="glass p-8 md:p-12 rounded-[2rem] text-center"
                >
                  <p className="text-xl md:text-2xl text-sky-50 leading-loose italic">
                    "{settings?.aboutText}"
                  </p>
                  <div className="mt-8 flex justify-center gap-4">
                    <button className="p-3 glass rounded-full text-sky-400 hover:text-sky-300 transition-colors">
                      <Share2 size={24} />
                    </button>
                    <div className="h-12 w-px bg-white/10" />
                    <p className="flex items-center gap-2 text-sky-300 font-bold">
                      Moseur Rohman Roche
                    </p>
                  </div>
                </motion.div>
              </div>
            </section>

            {/* Payment Section */}
            <section id="payment" className="py-24 px-6 bg-white/5 relative">
              <div className="max-w-7xl mx-auto">
                <SectionHeading 
                  title="Send Your Salami" 
                  subtitle="Choose your preferred mobile payment method below."
                />
                
                <div className="grid md:grid-cols-2 gap-6 mb-16">
                  {/* bKash Card */}
                  <motion.div 
                    whileHover={{ y: -5 }}
                    className="glass-card p-8 rounded-[2.5rem] border-pink-500/10 relative overflow-hidden group"
                  >
                    <div className="absolute top-0 right-0 w-40 h-40 bg-pink-500/5 rounded-bl-full -mr-10 -mt-10 blur-3xl group-hover:bg-pink-500/10 transition-colors" />
                    <div className="flex items-center gap-5 mb-8 relative z-10">
                      <div className="w-16 h-16 bg-gradient-to-br from-pink-500 to-pink-600 rounded-2xl flex items-center justify-center shadow-xl shadow-pink-500/20">
                        <Smartphone className="text-white" size={32} />
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-pink-400 tracking-tight">bKash</h3>
                        <p className="text-sky-400/60 text-xs font-bold uppercase tracking-widest">Personal Number</p>
                      </div>
                    </div>
                    <div className="bg-black/40 p-6 rounded-2xl flex justify-between items-center border border-white/5 group-hover:border-pink-500/30 transition-colors relative z-10">
                      <span className="text-2xl md:text-3xl font-mono font-bold text-sky-100 tracking-tighter">
                        {settings?.bkashNumber}
                      </span>
                      <button 
                        onClick={() => handleCopy(settings?.bkashNumber || '', 'bKash')}
                        className="p-3 hover:bg-pink-500/20 rounded-xl transition-all text-sky-400 hover:text-pink-400"
                      >
                        {copied === 'bKash' ? <Check size={24} /> : <Copy size={24} />}
                      </button>
                    </div>
                  </motion.div>

                  {/* Nagad Card */}
                  <motion.div 
                    whileHover={{ y: -5 }}
                    className="glass-card p-8 rounded-[2.5rem] border-orange-500/10 relative overflow-hidden group"
                  >
                    <div className="absolute top-0 right-0 w-40 h-40 bg-orange-500/5 rounded-bl-full -mr-10 -mt-10 blur-3xl group-hover:bg-orange-500/10 transition-colors" />
                    <div className="flex items-center gap-5 mb-8 relative z-10">
                      <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center shadow-xl shadow-orange-500/20">
                        <CreditCard className="text-white" size={32} />
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-orange-400 tracking-tight">Nagad</h3>
                        <p className="text-sky-400/60 text-xs font-bold uppercase tracking-widest">Personal Number</p>
                      </div>
                    </div>
                    <div className="bg-black/40 p-6 rounded-2xl flex justify-between items-center border border-white/5 group-hover:border-orange-500/30 transition-colors relative z-10">
                      <span className="text-2xl md:text-3xl font-mono font-bold text-sky-100 tracking-tighter">
                        {settings?.nagadNumber}
                      </span>
                      <button 
                        onClick={() => handleCopy(settings?.nagadNumber || '', 'Nagad')}
                        className="p-3 hover:bg-orange-500/20 rounded-xl transition-all text-sky-400 hover:text-orange-400"
                      >
                        {copied === 'Nagad' ? <Check size={24} /> : <Copy size={24} />}
                      </button>
                    </div>
                  </motion.div>
                </div>

                {/* Submission Form */}
                <div className="max-w-2xl mx-auto">
                  <motion.form 
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    onSubmit={handleSubmit}
                    className="glass p-8 md:p-10 rounded-[2.5rem] relative"
                  >
                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 glass px-6 py-2 rounded-full border-sky-500/30">
                      <span className="text-sky-300 font-bold uppercase tracking-widest text-sm">Transaction Details</span>
                    </div>

                    <div className="space-y-6 mt-4">
                      <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <label className="text-sm font-bold text-sky-300 flex items-center gap-2">
                            <User size={16} /> Your Name *
                          </label>
                          <input 
                            required
                            type="text"
                            placeholder="e.g. Abir Hasan"
                            value={formData.senderName}
                            onChange={e => setFormData({...formData, senderName: e.target.value})}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-sky-500 transition-colors"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-bold text-sky-300 flex items-center gap-2">
                            <DollarSign size={16} /> Amount *
                          </label>
                          <input 
                            required
                            type="number"
                            placeholder="e.g. 500"
                            value={formData.amount}
                            onChange={e => setFormData({...formData, amount: e.target.value})}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-sky-500 transition-colors"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-bold text-sky-300">Payment Method *</label>
                        <div className="grid grid-cols-2 gap-4">
                          <button 
                            type="button"
                            onClick={() => setFormData({...formData, paymentMethod: 'bkash'})}
                            className={`py-3 rounded-xl font-bold border-2 transition-all ${formData.paymentMethod === 'bkash' ? 'border-pink-500 bg-pink-500/10 text-pink-400' : 'border-white/10 bg-white/5 text-sky-400'}`}
                          >
                            bKash
                          </button>
                          <button 
                            type="button"
                            onClick={() => setFormData({...formData, paymentMethod: 'nagad'})}
                            className={`py-3 rounded-xl font-bold border-2 transition-all ${formData.paymentMethod === 'nagad' ? 'border-orange-500 bg-orange-500/10 text-orange-400' : 'border-white/10 bg-white/5 text-sky-400'}`}
                          >
                            Nagad
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-bold text-sky-300 flex items-center gap-2">
                          <TrendingUp size={16} /> Transaction ID *
                        </label>
                        <input 
                          required
                          type="text"
                          placeholder="e.g. 8K9L2M5N"
                          value={formData.transactionId}
                          onChange={e => setFormData({...formData, transactionId: e.target.value})}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-sky-500 transition-colors font-mono"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-bold text-sky-300 flex items-center gap-2">
                          <MessageSquare size={16} /> Short Message
                        </label>
                        <textarea 
                          placeholder="Write a sweet Eid message..."
                          value={formData.message}
                          onChange={e => setFormData({...formData, message: e.target.value})}
                          rows={3}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-sky-500 transition-colors resize-none"
                        />
                      </div>

                      <Button 
                        type="submit" 
                        className="w-full py-4 text-lg"
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? "Submitting..." : "Submit Salami"}
                      </Button>
                    </div>
                  </motion.form>
                </div>
              </div>
            </section>

            {/* Salami Wall */}
            <section id="wall" className="py-24 px-6 relative">
              <div className="max-w-7xl mx-auto">
                <SectionHeading 
                  title="Salami Wall" 
                  subtitle="A live feed of the generous people who shared their joy."
                />
                
                {submissions.length === 0 ? (
                  <div className="text-center py-20 glass rounded-[2rem]">
                    <Clock size={48} className="mx-auto text-sky-500/30 mb-4" />
                    <p className="text-sky-300">No submissions yet. Be the first one!</p>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {submissions.map((s) => (
                      <SalamiCard key={s.id} submission={s} />
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* Footer */}
            <footer className="py-12 px-6 text-center border-t border-white/5">
              <div className="flex items-center justify-center gap-2 mb-4">
                <Moon className="text-sky-400 fill-sky-400" size={20} />
                <span className="font-serif text-lg font-bold text-sky-100">Eid Salami</span>
              </div>
              <p className="text-sky-400 text-sm">
                &copy; 2026 Moseur Rohman Roche. All rights reserved.
              </p>
              <p className="text-sky-500 text-[10px] mt-2 uppercase tracking-widest">
                Designed with Love for Eid
              </p>
            </footer>
          </motion.main>
        )}
      </AnimatePresence>
    </div>
  );
}
