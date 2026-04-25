import { useState, useEffect } from 'react';
import { LayoutDashboard, Users, ShieldAlert, Plus, Search, Sword, Wifi, WifiOff, Loader2, X, LogIn, LogOut, ArrowUpDown, Filter, Group, Info, Calculator } from 'lucide-react';
import { Champion, Upgrade, Element, Role, Team, Rarity, DailyWin, UserProfile } from './types';
import { ChampionCard } from './components/ChampionCard';
import { ChampionModal } from './components/ChampionModal';
import { UpgradeList } from './components/UpgradeList';
import { TeamManager } from './components/TeamManager';
import { DailyWins } from './components/DailyWins';
import { PreMissionChecklist } from './components/PreMissionChecklist';
import { StatAnalyzer } from './components/StatAnalyzer';
import { motion, AnimatePresence } from 'motion/react';
import { db, auth } from './firebase';
import { 
  collection, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  where, 
  orderBy,
  getDocFromServer,
  setDoc,
  getDoc
} from 'firebase/firestore';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut, User as FirebaseUser } from 'firebase/auth';
import { Moon, Sun, Heart } from 'lucide-react';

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
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
  }
}

export default function App() {
  const [champions, setChampions] = useState<Champion[]>([]);
  const [upgrades, setUpgrades] = useState<Upgrade[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [dailyWins, setDailyWins] = useState<DailyWin[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingChampion, setEditingChampion] = useState<Champion | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedElement, setSelectedElement] = useState<Element | 'All'>('All');
  const [selectedRole, setSelectedRole] = useState<Role | 'All'>('All');
  const [selectedRarity, setSelectedRarity] = useState<Rarity | 'All'>('All');
  const [sortBy, setSortBy] = useState<'name' | 'totalSpeed' | 'accuracy' | 'resistance'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [activeTab, setActiveTab] = useState<'champions' | 'teams' | 'analyzer'>('champions');
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFirestoreError = (err: any, operationType: OperationType, path: string | null) => {
    const errInfo: FirestoreErrorInfo = {
      error: err instanceof Error ? err.message : String(err),
      authInfo: {
        userId: auth.currentUser?.uid,
        email: auth.currentUser?.email,
        emailVerified: auth.currentUser?.emailVerified,
        isAnonymous: auth.currentUser?.isAnonymous,
      },
      operationType,
      path
    };
    console.error('Firestore Error: ', JSON.stringify(errInfo));
    setError(`Database Error: ${errInfo.error}`);
  };

  // Auth setup
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setIsAuthReady(true);
      if (u) {
        setError(null);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleSignIn = async () => {
    setIsLoggingIn(true);
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (err: any) {
      console.error("Auth Error:", err);
      setError(`Auth Error: ${err.message || "Failed to sign in with Google."}`);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (err: any) {
      console.error("Sign Out Error:", err);
    }
  };

  // Test connection
  useEffect(() => {
    if (!isAuthReady) return;
    const testConnection = async () => {
      try {
        await getDocFromServer(doc(db, 'system', 'ping'));
      } catch (err: any) {
        if (err.message?.includes('the client is offline')) {
          setError("Database is offline. Please check your connection.");
        }
      }
    };
    testConnection();
  }, [isAuthReady]);

  // Sync Champions
  useEffect(() => {
    if (!user) return;
    const path = 'champions';
    const q = query(collection(db, path), where('userId', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Champion));
      setChampions(docs);
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, path);
    });
    return () => unsubscribe();
  }, [user]);

  // Sync Upgrades
  useEffect(() => {
    if (!user) return;
    const path = 'upgrades';
    const q = query(
      collection(db, path), 
      where('userId', '==', user.uid),
      orderBy('order', 'asc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Upgrade));
      setUpgrades(docs);
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, path);
    });
    return () => unsubscribe();
  }, [user]);

  // Sync Teams
  useEffect(() => {
    if (!user) return;
    const path = 'teams';
    const q = query(collection(db, path), where('userId', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Team));
      setTeams(docs);
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, path);
    });
    return () => unsubscribe();
  }, [user]);

  // Sync Daily Wins
  useEffect(() => {
    if (!user) return;
    const path = 'dailyWins';
    const q = query(
      collection(db, path), 
      where('userId', '==', user.uid),
      orderBy('timestamp', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as DailyWin));
      setDailyWins(docs);
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, path);
    });
    return () => unsubscribe();
  }, [user]);

  // Sync User Profile
  useEffect(() => {
    if (!user) {
      setUserProfile(null);
      return;
    }
    const path = `users/${user.uid}`;
    const unsubscribe = onSnapshot(doc(db, 'users', user.uid), (snapshot) => {
      if (snapshot.exists()) {
        setUserProfile(snapshot.data() as UserProfile);
      } else {
        // Initialize profile if it doesn't exist
        const initialProfile: UserProfile = {
          email: user.email || '',
          role: 'user',
          recoveryMode: false
        };
        setDoc(doc(db, 'users', user.uid), initialProfile);
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, path);
    });
    return () => unsubscribe();
  }, [user]);

  const toggleRecoveryMode = async () => {
    if (!user || !userProfile) return;
    const path = `users/${user.uid}`;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        recoveryMode: !userProfile.recoveryMode
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const saveChampion = async (champion: Champion) => {
    if (!user) {
      setError("Not connected. Please wait...");
      return;
    }
    const path = 'champions';
    try {
      // Use setDoc with the provided ID to support both add and update
      await setDoc(doc(db, path, champion.id), {
        ...champion,
        userId: user.uid
      }, { merge: true });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  };

  const deleteChampion = async (id: string) => {
    const path = `champions/${id}`;
    try {
      await deleteDoc(doc(db, 'champions', id));
      const relatedUpgrades = upgrades.filter(u => u.championId === id);
      for (const u of relatedUpgrades) {
        await deleteDoc(doc(db, 'upgrades', u.id));
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const handleEditChampion = (champion: Champion) => {
    setEditingChampion(champion);
    setIsModalOpen(true);
  };

  const handleAddChampion = () => {
    setEditingChampion(null);
    setIsModalOpen(true);
  };

  const addUpgrade = async (upgrade: Omit<Upgrade, 'id'>) => {
    if (!user) return;
    const path = 'upgrades';
    try {
      await addDoc(collection(db, path), {
        ...upgrade,
        userId: user.uid
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const toggleUpgrade = async (id: string) => {
    const upgrade = upgrades.find(u => u.id === id);
    if (!upgrade) return;
    const path = `upgrades/${id}`;
    try {
      await updateDoc(doc(db, 'upgrades', id), {
        completed: !upgrade.completed
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const deleteUpgrade = async (id: string) => {
    const path = `upgrades/${id}`;
    try {
      await deleteDoc(doc(db, 'upgrades', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const reorderUpgrades = async (newUpgrades: Upgrade[]) => {
    setUpgrades(newUpgrades);
    try {
      for (const upgrade of newUpgrades) {
        await updateDoc(doc(db, 'upgrades', upgrade.id), {
          order: upgrade.order
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'upgrades/reorder');
    }
  };

  const saveTeam = async (team: Team) => {
    if (!user) return;
    const path = 'teams';
    try {
      await setDoc(doc(db, path, team.id), {
        ...team,
        userId: user.uid
      }, { merge: true });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  };

  const deleteTeam = async (id: string) => {
    const path = `teams/${id}`;
    try {
      await deleteDoc(doc(db, 'teams', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const addDailyWin = async (text: string) => {
    if (!user) return;
    const path = 'dailyWins';
    try {
      const id = Math.random().toString(36).substring(2, 15);
      await setDoc(doc(db, path, id), {
        id,
        text,
        timestamp: new Date().toISOString(),
        userId: user.uid
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const deleteDailyWin = async (id: string) => {
    const path = `dailyWins/${id}`;
    try {
      await deleteDoc(doc(db, 'dailyWins', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const filteredChampions = champions.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesElement = selectedElement === 'All' || c.element === selectedElement;
    const matchesRole = selectedRole === 'All' || c.role === selectedRole;
    const matchesRarity = selectedRarity === 'All' || c.rarity === selectedRarity;
    return matchesSearch && matchesElement && matchesRole && matchesRarity;
  }).sort((a, b) => {
    let valA: any = a[sortBy] || 0;
    let valB: any = b[sortBy] || 0;
    
    if (sortBy === 'name') {
      valA = a.name.toLowerCase();
      valB = b.name.toLowerCase();
    }

    if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
    if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const elements: (Element | 'All')[] = ['All', 'Magic', 'Void', 'Spirit', 'Force'];
  const roles: (Role | 'All')[] = ['All', 'Attack', 'Defense', 'Support', 'HP'];
  const rarities: (Rarity | 'All')[] = ['All', 'Rare', 'Epic', 'Legendary'];

  if (!isAuthReady) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 bg-[radial-gradient(circle_at_50%_50%,rgba(30,30,40,1)_0%,rgba(10,10,15,1)_100%)]">
        <div className="text-center space-y-4">
          <Loader2 size={48} className="animate-spin text-primary mx-auto" />
          <p className="text-muted-foreground font-bold uppercase tracking-widest text-xs">Initializing Armory...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-6 bg-[radial-gradient(circle_at_50%_50%,rgba(30,30,40,1)_0%,rgba(10,10,15,1)_100%)]">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-card/50 backdrop-blur-xl border border-white/10 p-10 rounded-[2.5rem] shadow-2xl text-center"
        >
          <div className="w-20 h-20 bg-primary/20 rounded-3xl flex items-center justify-center mx-auto mb-8 border border-primary/30">
            <Sword size={40} className="text-primary" />
          </div>
          <h1 className="text-4xl font-black uppercase tracking-tighter mb-4 italic">Raid Armory</h1>
          <p className="text-muted-foreground mb-10 text-lg leading-relaxed">
            Connect your account to access your champion vault and upgrade tracker.
          </p>
          
          <button
            onClick={handleSignIn}
            disabled={isLoggingIn}
            className="w-full bg-primary text-primary-foreground font-black uppercase tracking-widest py-5 rounded-2xl hover:opacity-90 transition-all flex items-center justify-center gap-3 shadow-[0_0_30px_rgba(var(--primary),0.3)] hover:shadow-[0_0_50px_rgba(var(--primary),0.5)] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoggingIn ? <Loader2 size={20} className="animate-spin" /> : <LogIn size={20} />}
            {isLoggingIn ? "Connecting..." : "Connect with Google"}
          </button>

          <p className="mt-6 text-[10px] text-muted-foreground uppercase tracking-widest font-bold">
            Note: Ensure popups are allowed for this site.
          </p>

          {error && (
            <div className="mt-6 p-4 bg-destructive/10 border border-destructive/20 rounded-xl text-destructive text-sm font-medium flex items-center gap-2 justify-center">
              <ShieldAlert size={16} />
              {error}
            </div>
          )}
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Error Toast */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 20 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] bg-destructive text-destructive-foreground px-6 py-4 rounded-2xl shadow-2xl flex flex-col items-center gap-3 font-bold max-w-[90vw] text-center"
          >
            <div className="flex items-center gap-3">
              <ShieldAlert size={24} />
              <span className="text-sm">{error}</span>
              <button 
                onClick={() => setError(null)}
                className="ml-2 text-white/50 hover:text-white"
              >
                <X size={16} />
              </button>
            </div>
            {error.includes('Auth Error') && (
              <button
                onClick={handleSignIn}
                className="bg-white text-destructive px-4 py-1.5 rounded-full text-xs uppercase tracking-widest hover:bg-white/90 transition-colors"
              >
                Sign In with Google
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sidebar / Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-primary p-1.5 rounded-lg">
              <Sword size={24} className="text-primary-foreground" />
            </div>
            <h1 className="text-xl font-black tracking-tighter uppercase italic">Digital Armory</h1>
          </div>
          
          <div className="flex items-center gap-4 md:gap-6 text-[10px] md:text-sm font-bold uppercase tracking-wider">
            <button 
              onClick={() => setActiveTab('champions')}
              className={`flex flex-col md:flex-row items-center gap-1 md:gap-2 transition-colors ${activeTab === 'champions' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <LayoutDashboard size={18} />
              <span className="hidden xs:inline">Champions</span>
            </button>
            <button 
              onClick={() => setActiveTab('teams')}
              className={`flex flex-col md:flex-row items-center gap-1 md:gap-2 transition-colors ${activeTab === 'teams' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <Users size={18} />
              <span className="hidden xs:inline">Team Presets</span>
            </button>
            <button 
              onClick={() => setActiveTab('analyzer')}
              className={`flex flex-col md:flex-row items-center gap-1 md:gap-2 transition-colors ${activeTab === 'analyzer' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <Calculator size={18} />
              <span className="hidden xs:inline">Stat Analyzer</span>
            </button>
            <div className="hidden md:flex items-center gap-2 text-muted-foreground">
              {isAuthReady ? (
                <span className="flex items-center gap-1 text-emerald-500">
                  <Wifi size={14} />
                  Connected
                </span>
              ) : (
                <span className="flex items-center gap-1 text-yellow-500">
                  <Loader2 size={14} className="animate-spin" />
                  Connecting...
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
              <input
                type="text"
                placeholder="Search champions..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="bg-secondary border border-border rounded-full py-1.5 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 w-48 lg:w-64"
              />
            </div>
            <div className="flex items-center gap-3 ml-2 border-l border-border pl-4">
              {user?.photoURL && (
                <img 
                  src={user.photoURL} 
                  alt={user.displayName || 'User'} 
                  className="w-8 h-8 rounded-full border border-border"
                  referrerPolicy="no-referrer"
                />
              )}
              <div className="hidden lg:block">
                <p className="text-[10px] text-muted-foreground uppercase font-black leading-none">Commander</p>
                <p className="text-xs font-bold truncate max-w-[100px]">{user?.displayName || 'Unknown'}</p>
              </div>
              <button
                onClick={handleSignOut}
                className="p-2 text-muted-foreground hover:text-destructive transition-colors rounded-full hover:bg-destructive/10"
                title="Sign Out"
              >
                <LogOut size={18} />
              </button>
            </div>
            <button
              onClick={handleAddChampion}
              disabled={!isAuthReady}
              className="bg-primary text-primary-foreground p-2 rounded-full hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus size={20} />
            </button>

            {user && (
              <button
                onClick={toggleRecoveryMode}
                className={`p-2 rounded-full transition-all ${
                  userProfile?.recoveryMode 
                    ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' 
                    : 'bg-secondary text-muted-foreground hover:text-foreground'
                }`}
                title={userProfile?.recoveryMode ? 'Disable Recovery Mode' : 'Enable Recovery Mode'}
              >
                {userProfile?.recoveryMode ? <Heart size={20} className="fill-current" /> : <Heart size={20} />}
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Champions Grid or Teams */}
        <div className="lg:col-span-8 space-y-6">
          {activeTab === 'analyzer' ? (
            <StatAnalyzer />
          ) : activeTab === 'champions' ? (
            <>
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    <Sword size={24} className="text-primary" />
                    Champion Vault
                    <span className="text-xs font-mono bg-secondary px-2 py-0.5 rounded text-muted-foreground ml-2">
                      {champions.length}
                    </span>
                  </h2>

                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 bg-secondary/50 p-1 rounded-lg border border-border">
                      <button
                        onClick={() => {
                          if (sortBy === 'totalSpeed') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                          else setSortBy('totalSpeed');
                        }}
                        className={`px-2 py-1 rounded text-[10px] font-bold uppercase flex items-center gap-1 ${sortBy === 'totalSpeed' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                      >
                        Speed {sortBy === 'totalSpeed' && <ArrowUpDown size={10} />}
                      </button>
                      <button
                        onClick={() => {
                          if (sortBy === 'accuracy') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                          else setSortBy('accuracy');
                        }}
                        className={`px-2 py-1 rounded text-[10px] font-bold uppercase flex items-center gap-1 ${sortBy === 'accuracy' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                      >
                        Acc {sortBy === 'accuracy' && <ArrowUpDown size={10} />}
                      </button>
                      <button
                        onClick={() => {
                          if (sortBy === 'resistance') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                          else setSortBy('resistance');
                        }}
                        className={`px-2 py-1 rounded text-[10px] font-bold uppercase flex items-center gap-1 ${sortBy === 'resistance' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                      >
                        Res {sortBy === 'resistance' && <ArrowUpDown size={10} />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-muted-foreground uppercase ml-1">Element</label>
                    <select 
                      value={selectedElement}
                      onChange={e => setSelectedElement(e.target.value as any)}
                      className="w-full bg-secondary border border-border rounded-lg px-3 py-1.5 text-xs font-bold"
                    >
                      {elements.map(el => <option key={el} value={el}>{el}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-muted-foreground uppercase ml-1">Role</label>
                    <select 
                      value={selectedRole}
                      onChange={e => setSelectedRole(e.target.value as any)}
                      className="w-full bg-secondary border border-border rounded-lg px-3 py-1.5 text-xs font-bold"
                    >
                      {roles.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-muted-foreground uppercase ml-1">Rarity</label>
                    <select 
                      value={selectedRarity}
                      onChange={e => setSelectedRarity(e.target.value as any)}
                      className="w-full bg-secondary border border-border rounded-lg px-3 py-1.5 text-xs font-bold"
                    >
                      {rarities.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {!isAuthReady && champions.length === 0 ? (
                  <div className="col-span-full py-20 text-center">
                    <Loader2 size={40} className="animate-spin text-primary mx-auto mb-4" />
                    <p className="text-muted-foreground">Initializing Armory...</p>
                  </div>
                ) : (
                  <>
                    <AnimatePresence mode="popLayout">
                      {filteredChampions.map(champion => (
                        <ChampionCard
                          key={champion.id}
                          champion={champion}
                          onDelete={deleteChampion}
                          onEdit={handleEditChampion}
                        />
                      ))}
                    </AnimatePresence>
                    
                    {filteredChampions.length === 0 && (
                      <div className="col-span-full py-20 text-center border-2 border-dashed border-border rounded-2xl">
                        <p className="text-muted-foreground">
                          {searchQuery || selectedElement !== 'All' || selectedRole !== 'All' || selectedRarity !== 'All'
                            ? 'No champions match your filters.' 
                            : 'No champions found. Summon some!'}
                        </p>
                      </div>
                    )}
                  </>
                )}
              </div>
            </>
          ) : (
            <TeamManager 
              champions={champions}
              teams={teams}
              onSaveTeam={saveTeam}
              onDeleteTeam={deleteTeam}
            />
          )}
        </div>

        {/* Right Column: Upgrades & Stats */}
        <div className="lg:col-span-4 space-y-6">
          <PreMissionChecklist />

          <DailyWins
            wins={dailyWins}
            onAdd={addDailyWin}
            onDelete={deleteDailyWin}
          />

          {userProfile?.recoveryMode ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-8 text-center shadow-xl shadow-emerald-500/5"
            >
              <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart size={32} className="text-emerald-500 fill-emerald-500" />
              </div>
              <h3 className="text-2xl font-black text-emerald-500 uppercase tracking-tighter italic mb-2">
                Great Job, Jessica!
              </h3>
              <p className="text-sm text-emerald-500/70 font-bold uppercase tracking-widest">
                Recovery Mode Active
              </p>
            </motion.div>
          ) : (
            <UpgradeList
              upgrades={upgrades}
              champions={champions}
              onToggle={toggleUpgrade}
              onDelete={deleteUpgrade}
              onAdd={addUpgrade}
              onReorder={reorderUpgrades}
            />
          )}

          <div className="bg-card border border-border rounded-xl p-6 shadow-lg">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <ShieldAlert size={18} className="text-primary" />
              Armory Stats
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-secondary p-3 rounded-lg">
                <div className="text-xs text-muted-foreground uppercase font-bold">Legendary</div>
                <div className="text-2xl font-black text-orange-500">
                  {champions.filter(c => c.rarity === 'Legendary').length}
                </div>
              </div>
              <div className="bg-secondary p-3 rounded-lg">
                <div className="text-xs text-muted-foreground uppercase font-bold">Epic</div>
                <div className="text-2xl font-black text-purple-500">
                  {champions.filter(c => c.rarity === 'Epic').length}
                </div>
              </div>
              <div className="bg-secondary p-3 rounded-lg">
                <div className="text-xs text-muted-foreground uppercase font-bold">Max Rank</div>
                <div className="text-2xl font-black text-foreground">
                  {champions.filter(c => c.rank === 6).length}
                </div>
              </div>
              <div className="bg-secondary p-3 rounded-lg">
                <div className="text-xs text-muted-foreground uppercase font-bold">Pending</div>
                <div className="text-2xl font-black text-primary">
                  {upgrades.filter(u => !u.completed).length}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <ChampionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={saveChampion}
        initialData={editingChampion}
      />

      <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        <p>&copy; 2026 RAID Digital Armory • Built for Champions</p>
      </footer>
    </div>
  );
}
