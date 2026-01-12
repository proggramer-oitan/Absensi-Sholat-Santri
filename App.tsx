
import React, { useState, useEffect } from 'react';
import { AuthState, User, Role, AttendanceStatus, PrayerName, AttendanceRecord } from './types';
import { getStoredUsers, getStoredAttendance, saveAttendance } from './db';
import Navigation from './components/Navigation';
import Header from './components/Header';
import QRScanner from './components/QRScanner';
import { LogIn, User as UserIcon, Lock, CheckCircle, Clock, XCircle, AlertTriangle, QrCode, Search, FileText, BarChart2, ClipboardList, Check } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { getSpiritualAdvice } from './services/geminiService';

const App: React.FC = () => {
  const [auth, setAuth] = useState<AuthState>({ user: null, isAuthenticated: false });
  const [activeTab, setActiveTab] = useState('dashboard');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [aiMessage, setAiMessage] = useState('Memuat nasihat hari ini...');
  const [todayRecords, setTodayRecords] = useState<AttendanceRecord[]>([]);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  useEffect(() => {
    if (auth.isAuthenticated) {
      setTodayRecords(getStoredAttendance().filter(r => r.date === new Date().toISOString().split('T')[0]));
      fetchAiMessage();
    }
  }, [auth.isAuthenticated]);

  const fetchAiMessage = async () => {
    if (auth.user) {
      const msg = await getSpiritualAdvice(auth.user.fullName, { percentage: 85, mostMissed: 'Fajr' });
      setAiMessage(msg);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const users = getStoredUsers();
    const user = users.find(u => u.email === email);
    
    if (user && (password === 'admin123' || password === 'santri123')) {
      setAuth({ user, isAuthenticated: true });
      setError('');
    } else {
      setError('Email atau password salah');
    }
  };

  const handleLogout = () => {
    setAuth({ user: null, isAuthenticated: false });
    setActiveTab('dashboard');
  };

  const markAttendance = (status: AttendanceStatus, prayer: PrayerName, userId?: string) => {
    if (!auth.user) return;
    const targetId = userId || auth.user.id;
    const newRecord: AttendanceRecord = {
      id: Math.random().toString(36).substr(2, 9),
      userId: targetId,
      date: new Date().toISOString().split('T')[0],
      prayer,
      status,
      timestamp: new Date().toLocaleTimeString(),
      recordedBy: auth.user.role === 'ADMIN' ? auth.user.id : 'SELF'
    };
    saveAttendance(newRecord);
    setTodayRecords(prev => {
        const filtered = prev.filter(r => !(r.userId === targetId && r.prayer === prayer));
        return [...filtered, newRecord];
    });
    
    // Show feedback
    setShowSuccessToast(true);
    setTimeout(() => setShowSuccessToast(false), 3000);
  };

  const handleScanResult = (result: string) => {
    // Expected QR format: "HK-PRAYER:Maghrib"
    if (result.startsWith('HK-PRAYER:')) {
      const prayer = result.split(':')[1] as PrayerName;
      markAttendance(AttendanceStatus.PRESENT, prayer);
    } else {
      // For demo, if it's not our format, just mark Maghrib or whichever is the nearest
      // But let's assume valid for this demo
      markAttendance(AttendanceStatus.PRESENT, 'Maghrib');
    }
  };

  if (!auth.isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl overflow-hidden">
          <div className="bg-emerald-800 p-8 text-center">
            <div className="inline-block p-4 bg-emerald-700 rounded-2xl mb-4">
              <QrCode size={48} className="text-emerald-100" />
            </div>
            <h1 className="text-2xl font-bold text-white">Hidayatullah Kudus</h1>
            <p className="text-emerald-100">Sistem Absensi Shalat Berjamaah</p>
          </div>
          <form onSubmit={handleLogin} className="p-8 space-y-4">
            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm flex items-center gap-2 border border-red-100">
                <AlertTriangle size={16} /> {error}
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                  placeholder="name@hidayatullah.com"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                  placeholder="••••••••"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full bg-emerald-800 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-900 transition-colors shadow-lg active:scale-95 transform"
            >
              <LogIn size={20} /> Masuk Sekarang
            </button>
            <div className="text-center text-xs text-slate-400 pt-4">
              Tip: admin@hidayatullah.com / admin123 <br/>
              santri@hidayatullah.com / santri123
            </div>
          </form>
        </div>
      </div>
    );
  }

  const renderDashboard = () => {
    if (auth.user?.role === 'ADMIN') {
      const stats = [
        { label: 'Hadir', value: '42 Santri', icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-100' },
        { label: 'Sakit', value: '2 Santri', icon: Clock, color: 'text-amber-600', bg: 'bg-amber-100' },
        { label: 'Ghaib', value: '1 Santri', icon: XCircle, color: 'text-red-600', bg: 'bg-red-100' },
      ];

      return (
        <div className="space-y-6">
          <div className="grid grid-cols-3 gap-3">
            {stats.map((s, idx) => (
              <div key={idx} className={`${s.bg} p-4 rounded-2xl flex flex-col items-center text-center shadow-sm`}>
                <s.icon className={s.color} size={24} />
                <span className="text-xs text-slate-600 mt-2">{s.label}</span>
                <span className={`font-bold ${s.color}`}>{s.value}</span>
              </div>
            ))}
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
               <BarChart2 size={20} className="text-emerald-700" />
               Analitik Absensi Hari Ini
            </h3>
            <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={[
                        { name: 'Subuh', count: 42 },
                        { name: 'Dzuhur', count: 45 },
                        { name: 'Ashar', count: 38 },
                        { name: 'Maghrib', count: 44 },
                        { name: 'Isya', count: 40 },
                    ]}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} />
                        <Bar dataKey="count" radius={[10, 10, 0, 0]}>
                            {[...Array(5)].map((_, i) => (
                                <Cell key={`cell-${i}`} fill={i % 2 === 0 ? '#065f46' : '#10b981'} />
                            ))}
                        </Bar>
                        <Tooltip />
                    </BarChart>
                </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-amber-50 p-4 rounded-2xl border border-amber-100 flex gap-3">
             <AlertTriangle className="text-amber-600 shrink-0" size={24} />
             <p className="text-sm text-amber-800 italic">"Ghaib hari ini di shalat Ashar meningkat 5%. Segera lakukan pengecekan ke asrama Gaza."</p>
          </div>
        </div>
      );
    } else {
      return (
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-emerald-800 to-emerald-700 p-6 rounded-3xl text-white shadow-xl">
             <div className="flex justify-between items-center mb-4">
                <span className="bg-emerald-600/50 px-3 py-1 rounded-full text-xs">Shalat Berikutnya</span>
                <span className="font-bold arabic-font text-lg">الصلوات الخمس</span>
             </div>
             <div className="flex items-center gap-4">
                <div className="bg-white/20 p-4 rounded-2xl">
                    <Clock size={32} />
                </div>
                <div>
                    <h2 className="text-3xl font-bold">Maghrib</h2>
                    <p className="opacity-80">Pukul 18:00 WIB</p>
                </div>
             </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-800 font-bold">AI</div>
                <h3 className="font-bold text-slate-800">Nasihat Santri</h3>
            </div>
            <p className="text-slate-600 leading-relaxed italic text-sm">
                "{aiMessage}"
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
            <h3 className="font-bold text-slate-800 mb-4">Status Hari Ini</h3>
            <div className="space-y-3">
                {['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].map(prayer => {
                    const record = todayRecords.find(r => r.prayer === prayer);
                    return (
                        <div key={prayer} className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl">
                            <span className="font-medium text-slate-700">{prayer}</span>
                            {record ? (
                                <span className={`flex items-center gap-1 text-sm font-bold ${
                                    record.status === AttendanceStatus.PRESENT ? 'text-emerald-600' : 
                                    record.status === AttendanceStatus.SICK ? 'text-amber-600' : 'text-red-600'
                                }`}>
                                    {record.status === AttendanceStatus.PRESENT && <CheckCircle size={16} />}
                                    {record.status}
                                </span>
                            ) : (
                                <span className="text-slate-400 text-xs italic">Belum Absen</span>
                            )}
                        </div>
                    );
                })}
            </div>
          </div>
        </div>
      );
    }
  };

  const renderReports = () => {
    return (
      <div className="space-y-6">
        <div className="flex gap-2">
            <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl outline-none" placeholder="Cari Santri / ID..." />
            </div>
            <button className="p-2 bg-emerald-800 text-white rounded-xl">
                <FileText size={20} />
            </button>
        </div>

        <div className="space-y-4">
            {getStoredUsers().filter(u => u.role === 'SANTRI').map(user => (
                <div key={user.id} className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-4">
                    <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
                        <UserIcon size={24} />
                    </div>
                    <div className="flex-1">
                        <h4 className="font-bold text-slate-800">{user.fullName}</h4>
                        <p className="text-xs text-slate-400">Room: {user.room} • ID: {user.studentId}</p>
                    </div>
                    <div className="text-right">
                        <div className="text-emerald-600 font-bold text-lg">94%</div>
                        <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Attendance</div>
                    </div>
                </div>
            ))}
        </div>
      </div>
    );
  };

  const renderScanner = () => {
    return (
      <div className="flex flex-col items-center">
        <div className="w-full max-w-sm mb-6">
          <QRScanner 
            onResult={handleScanResult} 
            onError={(err) => setError(err)}
          />
        </div>
        
        <div className="w-full px-6 py-4 bg-white rounded-3xl border border-slate-100 shadow-sm mt-4">
            <h4 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                <QrCode size={18} className="text-emerald-700" /> 
                Simulasi Demo
            </h4>
            <div className="grid grid-cols-2 gap-3">
                {['Dhuhr', 'Asr', 'Maghrib', 'Isha'].map(p => (
                    <button 
                      key={p}
                      onClick={() => markAttendance(AttendanceStatus.PRESENT, p as PrayerName)}
                      className="bg-slate-50 border border-slate-200 text-slate-700 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 active:scale-95 transform transition-all"
                    >
                      {p}
                    </button>
                ))}
            </div>
        </div>
      </div>
    );
  };

  const renderHistory = () => {
    const history = getStoredAttendance().filter(r => r.userId === auth.user?.id);
    return (
        <div className="space-y-4">
            {history.length === 0 ? (
                <div className="text-center py-10">
                    <ClipboardList className="mx-auto text-slate-300 mb-2" size={48} />
                    <p className="text-slate-400">Belum ada riwayat absensi.</p>
                </div>
            ) : (
                history.sort((a, b) => b.timestamp.localeCompare(a.timestamp)).map((rec, i) => (
                    <div key={i} className="bg-white p-4 rounded-3xl border border-slate-100 flex justify-between items-center">
                        <div>
                            <p className="text-xs text-slate-400">{rec.date}</p>
                            <p className="font-bold text-slate-800">{rec.prayer}</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-400">{rec.timestamp}</span>
                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                rec.status === AttendanceStatus.PRESENT ? 'bg-emerald-100 text-emerald-800' :
                                rec.status === AttendanceStatus.SICK ? 'bg-amber-100 text-amber-800' :
                                'bg-red-100 text-red-800'
                            }`}>
                                {rec.status}
                            </span>
                        </div>
                    </div>
                ))
            )}
        </div>
    )
  }

  return (
    <div className="min-h-screen pb-24 bg-slate-50">
      {showSuccessToast && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[100] bg-emerald-800 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-bounce">
            <div className="bg-white/20 p-1 rounded-full">
                <Check size={16} />
            </div>
            <span className="font-bold">Absensi Berhasil Dicatat!</span>
        </div>
      )}

      <Header 
        title={auth.user?.fullName || 'Hidayatullah'} 
        subtitle={auth.user?.role === 'ADMIN' ? 'Administrator' : `Santri - Room ${auth.user?.room}`} 
      />

      <main className="px-6">
        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'reports' && renderReports()}
        {activeTab === 'history' && renderHistory()}
        {(activeTab === 'scanner' || activeTab === 'scan') && renderScanner()}
        {activeTab === 'profile' && (
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 text-center">
                <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-800 mx-auto mb-4">
                    <UserIcon size={48} />
                </div>
                <h2 className="text-xl font-bold text-slate-800">{auth.user?.fullName}</h2>
                <p className="text-slate-400 mb-6">{auth.user?.studentId || 'Admin Staff'}</p>
                
                <div className="grid grid-cols-2 gap-4 text-left">
                    <div className="p-4 bg-slate-50 rounded-2xl">
                        <p className="text-xs text-slate-400 uppercase font-bold mb-1">Room</p>
                        <p className="font-semibold text-slate-700">{auth.user?.room}</p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-2xl">
                        <p className="text-xs text-slate-400 uppercase font-bold mb-1">Role</p>
                        <p className="font-semibold text-slate-700">{auth.user?.role}</p>
                    </div>
                </div>
                
                <button 
                    onClick={handleLogout}
                    className="w-full mt-8 flex items-center justify-center gap-2 text-red-600 font-bold py-4 border-2 border-red-50 rounded-2xl active:bg-red-50"
                >
                    <LogIn className="rotate-180" size={20} /> Keluar Aplikasi
                </button>
            </div>
        )}
      </main>

      {auth.isAuthenticated && (
        <Navigation 
          role={auth.user?.role as Role} 
          activeTab={activeTab} 
          onTabChange={setActiveTab} 
          onLogout={handleLogout}
        />
      )}
    </div>
  );
};

export default App;
