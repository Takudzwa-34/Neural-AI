
import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  Terminal, 
  User, 
  Sparkles, 
  Lightbulb, 
  History,
  Info,
  ChevronRight,
  RefreshCcw,
  Mic,
  MicOff,
  Video,
  VideoOff,
  Sun,
  Moon,
  Map as MapIcon,
  CheckCircle2,
  Circle,
  LayoutDashboard,
  BookOpen,
  Settings,
  LogOut,
  Trophy,
  Activity,
  Zap,
  Lock,
  Database,
  ShieldCheck,
  Users,
  Server,
  Star
} from 'lucide-react';
import Editor from './components/Editor';
import ModelDashboard from './components/ModelDashboard';
import CameraFeed from './components/CameraFeed';
import VisualRoadmap from './components/VisualRoadmap';
import { PYTHON_CONCEPTS, INITIAL_LEARNER_MODEL, MOCK_STUDENTS } from './constants';
import { Concept, TutorState, TutorResponse, LearnerModel, StudentProfile, UserRole, Difficulty } from './types';
import { getTutorFeedback } from './services/geminiService';

type View = 'login' | 'dashboard' | 'learning-hub' | 'roadmap' | 'account' | 'admin-panel';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('login');
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [user, setUser] = useState<StudentProfile | null>(null);
  const [dbStudents, setDbStudents] = useState<StudentProfile[]>([]);
  
  const toggleDarkMode = () => setIsDarkMode(prev => !prev);

  // Initialize DB
  useEffect(() => {
    const saved = localStorage.getItem('ada_database_v1');
    if (saved) {
      setDbStudents(JSON.parse(saved));
    } else {
      setDbStudents(MOCK_STUDENTS);
      localStorage.setItem('ada_database_v1', JSON.stringify(MOCK_STUDENTS));
    }
  }, []);

  const saveToDb = (updatedStudents: StudentProfile[]) => {
    setDbStudents(updatedStudents);
    localStorage.setItem('ada_database_v1', JSON.stringify(updatedStudents));
  };

  // Learning Hub State
  const [conceptIdx, setConceptIdx] = useState(0);
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [code, setCode] = useState(PYTHON_CONCEPTS[0].challenges.easy.initialCode);
  const [tutorState, setTutorState] = useState<TutorState>({
    currentConcept: PYTHON_CONCEPTS[0],
    currentDifficulty: 'easy',
    history: [{ role: 'tutor', content: "Database Administrator initialized. Behavioral sensors online. How can I assist your learning today?" }],
    learnerModel: INITIAL_LEARNER_MODEL,
    isProcessing: false
  });
  
  const [cameraActive, setCameraActive] = useState(true);
  const [micActive, setMicActive] = useState(false);
  const [lastSubmissionTime, setLastSubmissionTime] = useState(Date.now());
  const [currentStrategy, setCurrentStrategy] = useState<string | null>(null);
  const [lastReasoning, setLastReasoning] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [tutorState.history, currentView]);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const handleLogin = (role: UserRole) => {
    if (role === 'admin') {
      setUser({
        id: 'admin_1',
        name: 'Human Administrator',
        email: 'admin@neural.hub',
        role: 'admin',
        learnerModel: INITIAL_LEARNER_MODEL,
        progress: {},
        lastActive: new Date().toISOString()
      });
      setCurrentView('admin-panel');
    } else {
      const student = dbStudents[0];
      setUser(student);
      setTutorState(prev => ({ ...prev, learnerModel: student.learnerModel }));
      setCurrentView('dashboard');
    }
  };

  const handleSubmit = async () => {
    if (tutorState.isProcessing || !user) return;
    setTutorState(prev => ({ ...prev, isProcessing: true }));
    
    const timeTaken = (Date.now() - lastSubmissionTime) / 1000;
    const signals = {
      visual: timeTaken > 60 ? "Student paused for a long time (hesitation detected)." : "Natural progress.",
      audio: micActive ? "Background audio streams analyzed for stress patterns." : "Mic disabled - behavioral audio skipped."
    };

    let imageData = "";
    if (cameraActive && (window as any).captureCameraFrame) {
      (window as any).captureCameraFrame();
      const canvas = document.querySelector('canvas');
      if (canvas) imageData = canvas.toDataURL('image/jpeg');
    }

    const response = await getTutorFeedback(
      code,
      tutorState.currentConcept.title,
      signals,
      tutorState.learnerModel,
      imageData
    );

    // Update DB
    if (user.role === 'student') {
      const updated = dbStudents.map(s => 
        s.id === user.id 
          ? { ...s, learnerModel: response.updated_learner_model, lastActive: new Date().toISOString() } 
          : s
      );
      saveToDb(updated);
    }

    setTutorState(prev => ({
      ...prev,
      history: [
        ...prev.history,
        { role: 'user', content: `Submitted code for ${prev.currentConcept.title} (${difficulty})` },
        { role: 'tutor', content: response.tutor_message }
      ],
      learnerModel: response.updated_learner_model,
      isProcessing: false
    }));

    setCurrentStrategy(response.strategy_chosen);
    setLastReasoning(response.reasoning);
    setLastSubmissionTime(Date.now());
  };

  const changeConcept = (idx: number) => {
    setConceptIdx(idx);
    const concept = PYTHON_CONCEPTS[idx];
    setCode(concept.challenges[difficulty].initialCode);
    setTutorState(prev => ({
      ...prev,
      currentConcept: concept,
      history: [...prev.history, { role: 'tutor', content: `Privileged access granted for node: ${concept.title}. Starting ${difficulty} level.` }]
    }));
    setCurrentView('learning-hub');
  };

  const changeDifficulty = (newDiff: Difficulty) => {
    setDifficulty(newDiff);
    const concept = PYTHON_CONCEPTS[conceptIdx];
    setCode(concept.challenges[newDiff].initialCode);
    setTutorState(prev => ({
      ...prev,
      currentDifficulty: newDiff,
      history: [...prev.history, { role: 'tutor', content: `Difficulty shift: Reconfiguring environment for ${newDiff.toUpperCase()} challenge.` }]
    }));
  };

  // --- VIEW COMPONENTS ---

  const LoginView = () => (
    <div className="flex h-screen items-center justify-center bg-slate-950 p-6 overflow-hidden relative">
      <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
        <div className="grid grid-cols-12 h-full">
          {Array.from({length: 144}).map((_, i) => (
            <div key={i} className="border-[0.5px] border-indigo-500/20" />
          ))}
        </div>
      </div>

      <div className="w-full max-w-md bg-white/5 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] p-10 shadow-2xl relative z-10">
        <div className="flex flex-col items-center mb-10 text-center">
          <div className="bg-indigo-600 p-5 rounded-3xl shadow-2xl shadow-indigo-500/40 mb-6 group transition-transform hover:rotate-6">
            <Database className="text-white" size={48} />
          </div>
          <h1 className="text-4xl font-black text-white tracking-tighter italic">NEURAL DATA HUB</h1>
          <p className="text-indigo-400 text-[10px] font-black uppercase tracking-[0.3em] mt-3">Advanced Adaptive Tutoring Architecture</p>
        </div>
        
        <div className="space-y-4">
          <button 
            onClick={() => handleLogin('admin')}
            className="w-full bg-slate-100 hover:bg-white text-slate-950 font-black py-5 rounded-2xl shadow-xl transition-all hover:-translate-y-1 flex items-center justify-center space-x-3 group"
          >
            <ShieldCheck className="text-indigo-600 group-hover:scale-110 transition-transform" />
            <span className="text-sm">ENTER AS ADMINISTRATOR</span>
          </button>
          
          <button 
            onClick={() => handleLogin('student')}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-5 rounded-2xl shadow-xl shadow-indigo-600/30 transition-all hover:-translate-y-1 flex items-center justify-center space-x-3 group"
          >
            <Users className="text-indigo-200 group-hover:scale-110 transition-transform" />
            <span className="text-sm">ENTER AS STUDENT</span>
          </button>
        </div>
        
        <div className="mt-12 flex items-center justify-center space-x-6">
          <div className="flex flex-col items-center">
             <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse mb-1" />
             <span className="text-[8px] text-slate-500 font-bold uppercase">DB Online</span>
          </div>
          <div className="flex flex-col items-center">
             <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse mb-1" />
             <span className="text-[8px] text-slate-500 font-bold uppercase">Gemini Sync</span>
          </div>
        </div>
      </div>
    </div>
  );

  const AdminPanelView = () => (
    <div className="p-10 space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-700 bg-slate-950 text-slate-100 min-h-screen">
      <div className="flex justify-between items-start">
        <div>
          <div className="flex items-center space-x-3 mb-2">
            <ShieldCheck className="text-indigo-500" />
            <h2 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em]">Root Administrator Console</h2>
          </div>
          <h1 className="text-5xl font-black italic tracking-tighter">NEURAL OVERVIEW</h1>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-3xl flex items-center space-x-6">
           <div className="text-center">
             <p className="text-[10px] text-slate-500 font-bold">ACTIVE STUDENTS</p>
             <p className="text-2xl font-black">{dbStudents.length}</p>
           </div>
           <div className="h-10 w-px bg-slate-800" />
           <div className="text-center">
             <p className="text-[10px] text-slate-500 font-bold">SYSTEM UPTIME</p>
             <p className="text-2xl font-black">99.9%</p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-12">
           <VisualRoadmap concepts={PYTHON_CONCEPTS} currentConceptIdx={conceptIdx} onConceptSelect={changeConcept} />
        </div>
        
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-slate-900/50 backdrop-blur border border-slate-800 rounded-[2rem] overflow-hidden">
            <div className="p-8 border-b border-slate-800 flex justify-between items-center">
              <h3 className="text-xl font-black flex items-center">
                <Users className="mr-3 text-indigo-500" size={24} />
                Student Master Table
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-900/80">
                  <tr className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                    <th className="px-8 py-4">Status</th>
                    <th className="px-8 py-4">Student Name</th>
                    <th className="px-8 py-4">Confidence</th>
                    <th className="px-8 py-4">Last Sync</th>
                    <th className="px-8 py-4">Progress</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {dbStudents.map(student => (
                    <tr key={student.id} className="group hover:bg-indigo-500/5 transition-all">
                      <td className="px-8 py-6">
                         <div className="w-2 h-2 bg-green-500 rounded-full shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
                      </td>
                      <td className="px-8 py-6 text-sm font-bold">{student.name}</td>
                      <td className="px-8 py-6 uppercase text-[10px] font-black">{student.learnerModel.confidence_level}</td>
                      <td className="px-8 py-6 text-[10px] font-bold text-slate-400">{new Date(student.lastActive).toLocaleTimeString()}</td>
                      <td className="px-8 py-6">
                        <div className="w-24 h-1 bg-slate-800 rounded-full">
                          <div className="h-full bg-indigo-500" style={{ width: '40%' }} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-[2rem] p-8 h-[400px]">
            <h3 className="text-sm font-black text-indigo-400 uppercase tracking-widest mb-6 flex items-center">
              <Terminal className="mr-3" size={18} />
              Real-time Logs
            </h3>
            <div className="space-y-3 font-mono text-[10px] text-slate-400">
              <p className="text-emerald-400">[DB] SYNC_OK_200</p>
              <p>[INFO] Initializing behavioral engine...</p>
              <p className="text-indigo-400">[ADAPT] Difficulty scaling adjusted for std_001</p>
              <p className="text-amber-500">[WARN] Hesitation spike on Loops challenge</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const DashboardView = () => (
    <div className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-4xl font-black italic tracking-tighter">HELLO, {user?.name.split(' ')[0]}</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Adaptive Engine v4.0 | Node: DB_ALPHA_01</p>
        </div>
        <div className="flex items-center space-x-4">
           <div className="px-4 py-2 bg-indigo-600 text-white rounded-2xl text-[10px] font-black shadow-lg shadow-indigo-500/20">
             SYNCED WITH ADMIN
           </div>
        </div>
      </div>

      <VisualRoadmap concepts={PYTHON_CONCEPTS} currentConceptIdx={conceptIdx} onConceptSelect={changeConcept} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
          <Activity className="text-indigo-600 mb-4" />
          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Weekly Pulse</h4>
          <p className="text-2xl font-black">68%</p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
          <Trophy className="text-amber-500 mb-4" />
          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Confidence Score</h4>
          <p className="text-2xl font-black uppercase tracking-tighter italic">{tutorState.learnerModel.confidence_level}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
          <Zap className="text-indigo-600 mb-4" />
          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Next Task</h4>
          <p className="text-sm font-bold truncate">{PYTHON_CONCEPTS[conceptIdx].title}</p>
          <button onClick={() => setCurrentView('learning-hub')} className="mt-4 text-[10px] font-black text-indigo-600 flex items-center">
            GO TO HUB <ChevronRight size={14} className="ml-1" />
          </button>
        </div>
      </div>
    </div>
  );

  const LearningHubView = () => (
    <div className="flex h-full animate-in fade-in duration-500">
      <aside className="w-80 border-r border-slate-200 dark:border-slate-800 p-6 overflow-y-auto bg-slate-50 dark:bg-slate-950/50">
        <h3 className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-6">Syllabus Flow</h3>
        <div className="space-y-1">
          {PYTHON_CONCEPTS.map((c, i) => (
            <button
              key={c.id}
              onClick={() => changeConcept(i)}
              className={`w-full text-left px-4 py-3 rounded-2xl transition-all border ${
                conceptIdx === i ? 'bg-indigo-600 text-white border-indigo-600 shadow-xl shadow-indigo-500/20' : 'border-transparent text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              <span className="text-xs font-black italic tracking-tighter uppercase">{c.title}</span>
            </button>
          ))}
        </div>
        <div className="mt-12">
          <ModelDashboard model={tutorState.learnerModel} />
        </div>
      </aside>
      
      <section className="flex-1 flex flex-col p-8 bg-white dark:bg-slate-900">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h2 className="text-3xl font-black italic tracking-tighter">{tutorState.currentConcept.title}</h2>
            <p className="text-slate-500 text-sm mt-1">{tutorState.currentConcept.description}</p>
          </div>
          
          {/* Difficulty Selection */}
          <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
            {(['easy', 'medium', 'hard'] as Difficulty[]).map(d => (
              <button
                key={d}
                onClick={() => changeDifficulty(d)}
                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${
                  difficulty === d 
                    ? 'bg-white dark:bg-slate-700 text-slate-950 dark:text-white shadow-sm' 
                    : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-800/50 rounded-3xl p-6 mb-8 flex items-start space-x-4">
           <Lightbulb className="text-amber-500 shrink-0" size={24} />
           <div>
             <h4 className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest mb-1">Challenge Core</h4>
             <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{tutorState.currentConcept.challenges[difficulty].problem}</p>
           </div>
        </div>

        <div className="flex-1 min-h-0">
          <Editor code={code} onChange={setCode} disabled={tutorState.isProcessing} />
        </div>

        <div className="mt-8 flex items-center justify-between">
          <div className="flex items-center space-x-4">
             <button 
               onClick={() => setMicActive(!micActive)}
               className={`p-3 rounded-2xl transition-all ${micActive ? 'bg-indigo-600 text-white shadow-lg' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}
               title="Audio Cues"
             >
                {micActive ? <Mic size={18} /> : <MicOff size={18} />}
             </button>
             <button 
               onClick={() => setCameraActive(!cameraActive)}
               className={`p-3 rounded-2xl transition-all ${cameraActive ? 'bg-indigo-600 text-white shadow-lg' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}
               title="Visual Cues"
             >
                {cameraActive ? <Video size={18} /> : <VideoOff size={18} />}
             </button>
          </div>
          
          <button 
            onClick={handleSubmit} 
            disabled={tutorState.isProcessing}
            className="px-12 py-4 bg-indigo-600 text-white font-black rounded-2xl shadow-2xl hover:-translate-y-1 active:translate-y-0 transition-all shadow-indigo-600/20 disabled:opacity-50"
          >
            {tutorState.isProcessing ? 'PROCESSING NEURAL SIGNAL...' : 'ANALYZE & COMMIT'}
          </button>
        </div>
      </section>

      <aside className="w-96 border-l border-slate-200 dark:border-slate-800 p-8 flex flex-col bg-slate-50 dark:bg-slate-950/30">
        <CameraFeed isActive={cameraActive} onCapture={() => {}} />
        <div className="mt-8 flex-1 flex flex-col min-h-0">
           <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center">
             <Info className="mr-2" size={14} />
             ADA SENSOR FEED
           </h3>
           <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-4 scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-800">
             {tutorState.history.map((m, i) => (
               <div key={i} className={`p-5 rounded-3xl text-xs leading-relaxed ${
                 m.role === 'user' ? 'bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700' : 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/10'
               }`}>
                  <span className={`block font-black text-[9px] uppercase tracking-tighter mb-2 ${m.role === 'tutor' ? 'text-indigo-200' : 'text-slate-400'}`}>
                    {m.role === 'tutor' ? 'ADA_LOGIC' : 'STUDENT_SYNC'}
                  </span>
                  {m.content}
               </div>
             ))}
             {tutorState.isProcessing && (
               <div className="p-4 bg-indigo-600 text-white rounded-3xl animate-pulse text-[10px] font-black italic">
                 DECODING BEHAVIORAL SIGNALS...
               </div>
             )}
           </div>
        </div>
      </aside>
    </div>
  );

  // --- RENDER LOGIC ---

  if (currentView === 'login') return <LoginView />;

  return (
    <div className={`flex flex-col h-screen overflow-hidden font-sans transition-colors duration-300 ${isDarkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between px-6 z-20 shrink-0">
        <div className="flex items-center space-x-8">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setCurrentView('dashboard')}>
            <div className="bg-indigo-600 p-2 rounded-lg shadow-lg shadow-indigo-200 dark:shadow-none">
              <Terminal className="text-white" size={20} />
            </div>
            <h1 className="font-black text-slate-800 dark:text-white text-lg leading-none italic tracking-tighter uppercase">NEURAL HUB</h1>
          </div>
          
          <nav className="hidden md:flex items-center space-x-1">
            <button 
              onClick={() => setCurrentView('dashboard')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-black transition-all ${currentView === 'dashboard' ? 'bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-300' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
            >
              <LayoutDashboard size={16} />
              <span>DASHBOARD</span>
            </button>
            <button 
              onClick={() => setCurrentView('learning-hub')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-black transition-all ${currentView === 'learning-hub' ? 'bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-300' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
            >
              <BookOpen size={16} />
              <span>LEARNING HUB</span>
            </button>
            {user?.role === 'admin' && (
              <button 
                onClick={() => setCurrentView('admin-panel')}
                className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-black transition-all ${currentView === 'admin-panel' ? 'bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-300' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
              >
                <ShieldCheck size={16} />
                <span>ADMIN PANEL</span>
              </button>
            )}
          </nav>
        </div>
        
        <div className="flex items-center space-x-4">
          <button onClick={toggleDarkMode} className="p-2 rounded-xl transition-colors bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
            {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <div className="h-8 w-[1px] bg-slate-200 dark:bg-slate-800" />
          <div className="flex items-center space-x-3 p-1 pr-3 rounded-xl bg-slate-50 dark:bg-indigo-900/40 border border-slate-200 dark:border-indigo-800">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white font-black text-[9px] ${user?.role === 'admin' ? 'bg-indigo-950' : 'bg-indigo-600'}`}>
              {user?.role === 'admin' ? 'DBA' : 'STD'}
            </div>
            <span className="text-[10px] font-black uppercase tracking-tighter hidden sm:inline">{user?.name}</span>
          </div>
          <button onClick={() => {setUser(null); setCurrentView('login');}} className="p-2 rounded-xl text-slate-400 hover:text-red-500 transition-colors">
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto bg-white dark:bg-slate-950">
        {currentView === 'admin-panel' && <AdminPanelView />}
        {currentView === 'dashboard' && <DashboardView />}
        {currentView === 'learning-hub' && <LearningHubView />}
      </main>
      
      <footer className="h-10 bg-slate-950 text-slate-500 flex items-center justify-between px-6 text-[8px] uppercase font-black tracking-[0.2em] shrink-0 border-t border-slate-900">
        <div className="flex items-center space-x-6">
          <span className="flex items-center"><Database size={10} className="mr-2 text-indigo-500" />DB: ADA_NEURAL_V4.0</span>
          <span className="flex items-center"><Server size={10} className="mr-2 text-emerald-500" />NODE: {window.location.hostname}</span>
        </div>
        <div className="flex items-center space-x-4">
          <span>{user?.role === 'admin' ? 'ROOT ACCESS' : 'STD_ACCESS_LEVEL_01'}</span>
          <span className="flex items-center text-indigo-400"><Zap size={10} className="mr-1 animate-pulse" />NEURAL SYNC ACTIVE</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
