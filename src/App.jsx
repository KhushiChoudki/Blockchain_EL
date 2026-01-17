import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Header } from './components/Header';
import { StudentView } from './components/StudentView';
import { ValidatorView } from './components/ValidatorView';
import { CredentialList } from './components/CredentialList';
import { SuperadminView } from './components/SuperadminView';
import { Login } from './components/Auth/Login';
import { RequireAuth } from './components/Auth/RequireAuth';
import { Web3Provider } from './context/Web3Context';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PoARProvider, usePoAR } from './context/PoARContext';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GraduationCap, ShieldCheck, ListChecks, LogOut } from 'lucide-react';

const queryClient = new QueryClient();

// Shared Layout with Header
const DashboardLayout = ({ children, title }) => {
    const { signOut, user, role } = useAuth();
    const { isSimulation } = usePoAR();
    const location = useLocation();

    return (
        <div className="min-h-screen w-full bg-[#0f172a] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#6366f1]/20 via-[#a855f7]/10 to-[#ec4899]/10 text-white selection:bg-accent/30 overflow-x-hidden">
            <div className="max-w-7xl mx-auto p-4 md:p-8 min-h-screen flex flex-col">
                <div className="flex justify-between items-start mb-8">
                    <Header />
                    <div className="flex items-center gap-4">
                        <div className="bg-white/5 px-4 py-2 rounded-xl text-sm border border-white/10 hidden md:flex items-center gap-3">
                            <div className="flex flex-col">
                                <span className="opacity-50 text-[10px] uppercase font-bold">User</span>
                                <span className="font-semibold text-indigo-300">{user?.email}</span>
                            </div>
                            <div className="h-6 w-px bg-white/10 mx-1" />
                            <div className="flex flex-col">
                                <span className="opacity-50 text-[10px] uppercase font-bold">Status</span>
                                {isSimulation ? (
                                    <span
                                        className="text-yellow-400 font-bold flex items-center gap-1 animate-pulse cursor-help"
                                        title="Simulation Mode: Data is synced across all tabs in this browser. For multi-admin demo, please use separate tabs in the same browser."
                                    >
                                        <div className="w-2 h-2 rounded-full bg-yellow-400" />
                                        Simulation Mode
                                    </span>
                                ) : (
                                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                                        <div className="w-2 h-2 rounded-full bg-emerald-400" />
                                        Live Blockchain
                                    </span>
                                )}
                            </div>
                        </div>
                        <button
                            onClick={signOut}
                            className="bg-red-500/10 hover:bg-red-500/20 text-red-400 p-2.5 rounded-xl transition-all border border-red-500/20"
                            title="Sign Out"
                        >
                            <LogOut size={20} />
                        </button>
                    </div>
                </div>

                {/* Navigation Tabs based on Role */}
                <div className="flex gap-2 mb-8 bg-white/5 p-1.5 rounded-2xl w-fit">
                    {/* Common Tab */}
                    {role === 'student' && (
                        <div className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold glass shadow-lg`}>
                            <GraduationCap size={18} />
                            Student Portal
                        </div>
                    )}
                    {role === 'admin' && (
                        <div className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold glass shadow-lg`}>
                            <ShieldCheck size={18} />
                            Validator Portal
                        </div>
                    )}
                    {role === 'superadmin' && (
                        <>
                            <div className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold glass shadow-lg`}>
                                <ShieldCheck size={18} />
                                Superadmin Dashboard
                            </div>
                            <button
                                onClick={() => window.location.href = '/admin'}
                                className="flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold bg-white/5 hover:bg-white/10 transition-all text-white/70"
                            >
                                <ListChecks size={18} />
                                Validator Portal
                            </button>
                        </>
                    )}
                </div>

                <main>{children}</main>

                <footer className="mt-auto py-8 border-t border-white/5 text-center opacity-40 text-sm">
                    <p>© 2026 Yogyata – Blockchain Microcredentials System</p>
                    <div className="flex justify-center gap-6 mt-4">
                        <span>Polygon Amoy</span>
                        <span>IPFS Store</span>
                        <span>PoAR Protocol</span>
                    </div>
                </footer>
            </div>
        </div>
    );
};

// Root Redirector
const RootRedirect = () => {
    const { role } = useAuth();
    if (role === 'superadmin') return <Navigate to="/superadmin" replace />;
    if (role === 'admin') return <Navigate to="/admin" replace />;
    if (role === 'student') return <Navigate to="/student" replace />;
    // Default valid fallback
    return <Navigate to="/student" replace />;
};

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Web3Provider>
                    <PoARProvider>
                        <QueryClientProvider client={queryClient}>
                            <Routes>
                                <Route path="/login" element={<Login />} />

                                <Route path="/student" element={
                                    <RequireAuth allowedRoles={['student']}>
                                        <DashboardLayout>
                                            <StudentView />
                                        </DashboardLayout>
                                    </RequireAuth>
                                } />

                                <Route path="/admin" element={
                                    <RequireAuth allowedRoles={['admin', 'superadmin']}>
                                        <DashboardLayout>
                                            <ValidatorView />
                                        </DashboardLayout>
                                    </RequireAuth>
                                } />

                                {/* Re-using ValidatorView logic for credentials specifically if needed, 
                                but simpler to just keep separate portals.*/}

                                <Route path="/superadmin" element={
                                    <RequireAuth allowedRoles={['superadmin']}>
                                        <DashboardLayout>
                                            <SuperadminView />
                                        </DashboardLayout>
                                    </RequireAuth>
                                } />

                                <Route path="/" element={
                                    <RequireAuth>
                                        <RootRedirect />
                                    </RequireAuth>
                                } />

                                <Route path="*" element={<Navigate to="/" replace />} />
                            </Routes>
                        </QueryClientProvider>
                    </PoARProvider>
                </Web3Provider>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;
