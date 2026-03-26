import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Bus,
    AlertCircle,
    Settings,
    Trash2,
    Edit,
    Plus,
    Search,
    RefreshCw,
    Database,
    Clock,
    MapPin,
    ArrowRight,
    TrendingUp,
    Shield,
    X,
    Save,
    HardDrive,
    ShieldAlert,
    ChevronRight,
    Loader2,
    FileText,
    Upload
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { API_BASE_URL } from '../api/config';
import { socket } from '../api/socket';
import { useT } from '../hooks/useT';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';

export default function AdminDashboard() {
    const { t } = useT();
    const { user } = useSelector((state: RootState) => state.auth);
    const [activeTab, setActiveTab] = useState<'schedules' | 'buses' | 'complaints' | 'system'>('schedules');
    const [schedules, setSchedules] = useState<any[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [sosAlert, setSosAlert] = useState<any>(null);
    const [complaints, setComplaints] = useState<any[]>([]);
    const [buses, setBuses] = useState<any[]>([]);
    const [editingItem, setEditingItem] = useState<any>(null);
    const [formData, setFormData] = useState({
        source: '',
        destination: '',
        via: '',
        departure_time: '',
        operator: 'HARYANA ROADWAYS',
        service_type: 'Ordinary',
        bus_number: '',
        gps_id: ''
    });

    const [stats, setStats] = useState({
        totalSchedules: 0,
        activeBuses: 0,
        pendingComplaints: 0,
        uptime: '99.9%'
    });

    useEffect(() => {
        fetchDashboardData();

        socket.on('sos_alert_triggered', (data) => {
            setSosAlert(data);
            setTimeout(() => setSosAlert(null), 30000);
        });

        return () => {
            socket.off('sos_alert_triggered');
        };
    }, [activeTab]);

    const fetchDashboardData = async () => {
        setIsLoading(true);
        try {
            if (activeTab === 'schedules') {
                const res = await fetch(`${API_BASE_URL}/api/schedule`);
                const data = await res.json();
                setSchedules(data.slice(0, 100)); 
                setStats(prev => ({ ...prev, totalSchedules: data.length }));
            } else if (activeTab === 'complaints') {
                const res = await fetch(`${API_BASE_URL}/api/complaints`);
                const data = await res.json();
                setComplaints(data);
                setStats(prev => ({ ...prev, pendingComplaints: data.filter((c: any) => c.status === 'Pending').length }));
            } else if (activeTab === 'buses') {
                const res = await fetch(`${API_BASE_URL}/api/buses`);
                const data = await res.json();
                setBuses(data);
            }

            const busesRes = await fetch(`${API_BASE_URL}/api/buses`);
            const buses = await busesRes.json();
            setStats(prev => ({ ...prev, activeBuses: buses.length }));
        } catch (err) {
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const deleteBus = async (id: string) => {
        if (!confirm('Are you sure you want to decommission this unit?')) return;
        try {
            const res = await fetch(`${API_BASE_URL}/api/buses/${id}`, { method: 'DELETE' });
            if (res.ok) fetchDashboardData();
        } catch (err) {
            console.error(err);
        }
    };

    const updateComplaintStatus = async (id: number, status: string) => {
        try {
            const res = await fetch(`${API_BASE_URL}/api/complaints/${id}/status`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status })
            });
            if (res.ok) fetchDashboardData();
        } catch (err) {
            console.error(err);
        }
    };

    const deleteComplaint = async (id: number) => {
        if (!confirm('Delete this report?')) return;
        try {
            const res = await fetch(`${API_BASE_URL}/api/complaints/${id}`, { method: 'DELETE' });
            if (res.ok) fetchDashboardData();
        } catch (err) {
            console.error(err);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const url = editingItem
                ? `${API_BASE_URL}/api/admin/schedule/${editingItem.id}`
                : `${API_BASE_URL}/api/schedule`; 

            const method = editingItem ? 'PATCH' : 'POST';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                setShowModal(false);
                setEditingItem(null);
                fetchDashboardData();
            }
        } catch (err) {
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const deleteSchedule = async (id: number) => {
        if (!confirm('Are you sure you want to delete this schedule?')) return;
        try {
            await fetch(`${API_BASE_URL}/api/admin/schedule/${id}`, { method: 'DELETE' });
            setSchedules(schedules.filter(s => s.id !== id));
        } catch (err) {
            console.error(err);
        }
    };

    const clearDatabase = async () => {
        if (!confirm('CRITICAL: This will delete ALL schedules. Proceed?')) return;
        try {
            await fetch(`${API_BASE_URL}/api/admin/schedule/bulk/clear`, { method: 'DELETE' });
            alert('Database cleared successfully');
            fetchDashboardData();
        } catch (err) {
            console.error(err);
        }
    };

    const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        setIsLoading(true);
        try {
            const res = await fetch(`${API_BASE_URL}/api/admin/upload-pdf`, {
                method: 'POST',
                body: formData
            });
            const data = await res.json();
            if (res.ok) {
                alert(data.message);
                fetchDashboardData();
            } else {
                alert(data.error || 'Upload failed');
            }
        } catch (err) {
            console.error(err);
            alert('Critical error during upload');
        } finally {
            setIsLoading(false);
        }
    };

    const handleFleetPdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        setIsLoading(true);
        try {
            const res = await fetch(`${API_BASE_URL}/api/admin/upload-buses-pdf`, {
                method: 'POST',
                body: formData
            });
            const data = await res.json();
            if (res.ok) {
                alert(data.message);
                fetchDashboardData();
            } else {
                alert(data.error || 'Fleet Upload failed');
            }
        } catch (err) {
            console.error(err);
            alert('Critical error during fleet upload');
        } finally {
            setIsLoading(false);
        }
    };

    const navItems = [
        { id: 'schedules', label: 'Fleet Schedules', icon: Clock },
        { id: 'buses', label: 'Live Units', icon: Bus },
        { id: 'complaints', label: 'Reports', icon: AlertCircle },
        { id: 'system', label: 'System Control', icon: Settings },
    ];

    const navigate = useNavigate();

    if (!user?.isAdmin) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white dark:bg-slate-950 p-6">
                <div className="max-w-md w-full text-center space-y-6">
                    <div className="w-24 h-24 bg-red-500/10 rounded-full flex items-center justify-center mx-auto text-red-500">
                        <ShieldAlert size={48} />
                    </div>
                    <h1 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Access Denied</h1>
                    <p className="text-slate-500 font-bold leading-relaxed">You do not have administrative privileges to access this vault. All unauthorized attempts are logged.</p>
                    <button onClick={() => navigate('/admin-login')} className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all hover:scale-[1.02]">Sign In as Admin</button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white dark:bg-slate-950 flex flex-col md:flex-row relative">
            {/* Global Emergency SOS Banner */}
            <AnimatePresence>
                {sosAlert && (
                    <motion.div
                        initial={{ opacity: 0, y: -50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -50 }}
                        className="fixed top-0 left-0 right-0 z-[100] bg-red-600 border-b-4 border-red-800 p-4 flex items-center justify-between shadow-2xl"
                    >
                        <div className="flex items-center gap-4">
                            <div className="bg-red-800 p-3 rounded-full animate-pulse">
                                <ShieldAlert size={32} className="text-white" />
                            </div>
                            <div>
                                <h2 className="text-white font-black text-2xl uppercase tracking-widest">Emergency SOS Triggered</h2>
                                <p className="text-red-100 font-bold mt-1">Passenger: {sosAlert.user_id} | Location: {sosAlert.lat.toFixed(4)}, {sosAlert.lng.toFixed(4)}</p>
                            </div>
                        </div>
                        <button
                            onClick={() => setSosAlert(null)}
                            className="bg-white/20 hover:bg-white/30 text-white font-bold py-3 px-6 rounded-xl transition-all"
                        >
                            Acknowledge
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Sidebar */}
            <div className="w-full md:w-72 bg-slate-50 dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 p-8 flex flex-col">
                <div className="flex items-center gap-3 mb-10">
                    <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg">
                        <Shield size={20} className="text-white" />
                    </div>
                    <div>
                        <h2 className="text-lg font-black text-slate-900 dark:text-white leading-tight">{t('admin')} Vault</h2>
                        <span className="text-[10px] font-black text-primary uppercase tracking-widest">Master Panel v2.1</span>
                    </div>
                </div>

                <nav className="space-y-2 flex-1">
                    {navItems.map(item => (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id as any)}
                            className={`w-full flex items-center gap-3 px-5 py-4 rounded-2xl font-bold text-sm transition-all ${activeTab === item.id
                                ? 'bg-primary text-white shadow-lg shadow-primary/20'
                                : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-300'}`}
                        >
                            <item.icon size={18} />
                            {item.label}
                        </button>
                    ))}
                </nav>

                <div className="p-5 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-3xl mt-auto">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Global Health</p>
                    <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 w-[94%]" />
                    </div>
                    <p className="text-[10px] font-bold text-slate-500 mt-2 flex justify-between">
                        <span>All Nodes Live</span>
                        <span>94%</span>
                    </p>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                <header className="h-20 bg-white dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800 px-8 flex items-center justify-between z-30">
                    <h3 className="text-xl font-black text-slate-900 dark:text-white capitalize tracking-tight">{activeTab}</h3>
                    <div className="flex items-center gap-4">
                        <div className="relative hidden md:block">
                            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                className="bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 py-3 pl-12 pr-6 rounded-2xl text-xs font-bold outline-none focus:border-primary text-slate-900 dark:text-white transition-all w-64"
                                placeholder="Search Database..."
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <button
                            onClick={fetchDashboardData}
                            className={`p-3 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 text-slate-500 hover:text-primary transition-all ${isLoading ? 'animate-spin' : ''}`}
                        >
                            <RefreshCw size={18} />
                        </button>
                    </div>
                </header>

                <main className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-slate-50/30 dark:bg-slate-950/30">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
                        <StatsCard label="Fleet Capacity" value={stats.totalSchedules} icon={Database} subValue="Optimized" />
                        <StatsCard label="Live Units" value={stats.activeBuses} icon={Bus} subValue="Connected" />
                        <StatsCard label="System Load" value="Minimal" icon={TrendingUp} subValue="Stable" />
                        <StatsCard label="Pending Audit" value={stats.pendingComplaints} icon={AlertCircle} subValue="Requires Action" />
                    </div>

                    <AnimatePresence mode="wait">
                        {activeTab === 'schedules' && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="bg-white dark:bg-slate-900 rounded-[40px] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden"
                            >
                                <div className="p-8 border-b border-slate-50 dark:border-slate-800 flex items-center justify-between bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm sticky top-0 z-10">
                                    <div>
                                        <h4 className="text-xl font-black text-slate-900 dark:text-white">Transit Registry</h4>
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Audit and update bus dispatch points</p>
                                    </div>
                                    <button
                                        onClick={() => {
                                            setEditingItem(null);
                                            setFormData({
                                                source: '',
                                                destination: '',
                                                via: '',
                                                departure_time: '',
                                                operator: 'HARYANA ROADWAYS',
                                                service_type: 'Ordinary',
                                                bus_number: '',
                                                gps_id: ''
                                            });
                                            setShowModal(true);
                                        }}
                                        className="bg-primary hover:bg-primary-hover text-white px-6 py-4 rounded-2xl flex items-center gap-3 text-xs font-black shadow-lg shadow-primary/20 transition-all font-bold"
                                    >
                                        <Plus size={18} strokeWidth={3} />
                                        ADD NEW ROUTE
                                    </button>
                                </div>

                                <div className="overflow-x-auto font-bold">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-50 dark:border-slate-800">
                                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest underline decoration-primary/30 decoration-2 underline-offset-4 tracking-thicker">Identity</th>
                                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest underline decoration-primary/30 decoration-2 underline-offset-4 tracking-thicker">Transit Sector</th>
                                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest underline decoration-primary/30 decoration-2 underline-offset-4 tracking-thicker">Timing</th>
                                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right underline decoration-primary/30 decoration-2 underline-offset-4 tracking-thicker">Control</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                                            {schedules.filter(s =>
                                                s.source.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                                s.destination.toLowerCase().includes(searchTerm.toLowerCase())
                                            ).map((item, idx) => (
                                                <tr key={item.id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-all">
                                                    <td className="px-8 py-6">
                                                        <div className="flex items-center gap-4">
                                                            <div className="w-10 h-10 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-center font-black text-slate-400 text-xs shadow-inner">
                                                                {idx + 1}
                                                            </div>
                                                            <div>
                                                                <p className="font-bold text-slate-900 dark:text-white uppercase text-xs">{item.operator || 'ADMIN-SYNC'}</p>
                                                                <p className="text-[10px] font-bold text-primary/60 uppercase tracking-widest">Active Fleet</p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-8 py-6">
                                                        <div className="flex items-center gap-3">
                                                            <span className="font-black text-slate-800 dark:text-slate-200 text-sm">{item.source}</span>
                                                            <ArrowRight size={14} className="text-accent shrink-0" />
                                                            <span className="font-black text-slate-800 dark:text-slate-200 text-sm">{item.destination}</span>
                                                        </div>
                                                        <p className="text-[10px] font-bold text-slate-400 truncate max-w-[240px] mt-1">{item.via}</p>
                                                        {item.bus_number && <p className="text-[9px] font-bold text-primary mt-1">Bus: {item.bus_number} | GPS: {item.gps_id}</p>}
                                                    </td>
                                                    <td className="px-8 py-6">
                                                        <div className="inline-flex items-center gap-3 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-100 dark:border-slate-700">
                                                            <Clock size={12} className="text-primary" />
                                                            <span className="font-black text-slate-900 dark:text-white text-xs">{item.departure_time}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-8 py-6 text-right">
                                                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <button
                                                                onClick={() => {
                                                                    setEditingItem(item);
                                                                    setFormData({
                                                                        source: item.source,
                                                                        destination: item.destination,
                                                                        via: item.via,
                                                                        departure_time: item.departure_time,
                                                                        operator: item.operator || 'HARYANA ROADWAYS',
                                                                        service_type: item.service_type || 'Ordinary',
                                                                        bus_number: item.bus_number || '',
                                                                        gps_id: item.gps_id || ''
                                                                    });
                                                                    setShowModal(true);
                                                                }}
                                                                className="p-3 text-slate-400 hover:text-primary hover:bg-white dark:hover:bg-slate-700 rounded-xl transition-all shadow-sm"
                                                            >
                                                                <Edit size={16} />
                                                            </button>
                                                            <button
                                                                onClick={() => deleteSchedule(item.id)}
                                                                className="p-3 text-slate-400 hover:text-red-500 hover:bg-white dark:hover:bg-slate-700 rounded-xl transition-all shadow-sm"
                                                            >
                                                                <Trash2 size={16} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </motion.div>
                        )}

                         {activeTab === 'complaints' && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="bg-white dark:bg-slate-900 rounded-[40px] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden"
                            >
                                <div className="p-8 border-b border-slate-50 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm sticky top-0 z-10">
                                    <h4 className="text-xl font-black text-slate-900 dark:text-white">Active Reports</h4>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Review passenger submissions</p>
                                </div>
                                <div className="overflow-x-auto font-bold">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-50 dark:border-slate-800">
                                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest underline decoration-primary/30 decoration-2 underline-offset-4">Report ID</th>
                                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest underline decoration-primary/30 decoration-2 underline-offset-4">Type</th>
                                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest underline decoration-primary/30 decoration-2 underline-offset-4">Description</th>
                                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest underline decoration-primary/30 decoration-2 underline-offset-4">Status</th>
                                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest underline decoration-primary/30 decoration-2 underline-offset-4">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                                            {complaints.filter(c =>
                                                (c.subject || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                                                (c.description || '').toLowerCase().includes(searchTerm.toLowerCase())
                                            ).map((item) => (
                                                <tr key={item.id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-all">
                                                    <td className="px-8 py-6">
                                                        <span className="font-bold text-slate-600 dark:text-slate-400 text-sm">#{item.id}</span>
                                                    </td>
                                                    <td className="px-8 py-6">
                                                        <span className="inline-flex items-center gap-2 font-black text-slate-800 dark:text-slate-200 text-sm bg-slate-100 dark:bg-slate-800 px-3 py-1 border border-slate-200 dark:border-slate-700 rounded-lg whitespace-nowrap">
                                                            <AlertCircle size={14} className="text-primary" />
                                                            {item.subject}
                                                        </span>
                                                    </td>
                                                    <td className="px-8 py-6">
                                                        <p className="text-sm font-medium text-slate-600 dark:text-slate-300 max-w-md line-clamp-2">{item.description}</p>
                                                        {item.busNo && <p className="text-[10px] font-black text-slate-400 uppercase mt-2">Bus Identified: {item.busNo}</p>}
                                                    </td>
                                                     <td className="px-8 py-6 text-sm font-bold">
                                                        <span className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest ${item.status === 'Resolved' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30' : 'bg-red-50 text-red-600 dark:bg-red-900/30'}`}>
                                                            {item.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-8 py-6">
                                                        <div className="flex items-center gap-2">
                                                            {item.status !== 'Resolved' && (
                                                                <button
                                                                    onClick={() => updateComplaintStatus(item.id, 'Resolved')}
                                                                    className="p-3 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500 rounded-xl hover:bg-emerald-100 transition-all"
                                                                >
                                                                    <RefreshCw size={14} />
                                                                </button>
                                                            )}
                                                            <button
                                                                onClick={() => deleteComplaint(item.id)}
                                                                className="p-3 bg-red-50 dark:bg-red-500/10 text-red-500 rounded-xl hover:bg-red-100 transition-all font-bold"
                                                                title="Delete Complaint"
                                                            >
                                                                <Trash2 size={14} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </motion.div>
                        )}

                        {activeTab === 'buses' && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="bg-white dark:bg-slate-900 rounded-[40px] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden"
                            >
                                <div className="p-8 border-b border-slate-50 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm sticky top-0 z-10">
                                    <h4 className="text-xl font-black text-slate-900 dark:text-white">Hardware Registry</h4>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Control active GPS units across the fleet</p>
                                </div>
                                <div className="overflow-x-auto font-bold">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-50 dark:border-slate-800">
                                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest underline decoration-primary/30 decoration-2 underline-offset-4">Unit ID</th>
                                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest underline decoration-primary/30 decoration-2 underline-offset-4">GPS Node IP</th>
                                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest underline decoration-primary/30 decoration-2 underline-offset-4">Track</th>
                                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest underline decoration-primary/30 decoration-2 underline-offset-4">Status</th>
                                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest underline decoration-primary/30 decoration-2 underline-offset-4">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                                            {buses.filter(b =>
                                                (b.busNo || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                                                (b.gpsId || '').toLowerCase().includes(searchTerm.toLowerCase())
                                            ).map((item) => (
                                                <tr key={item.id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-all font-bold">
                                                    <td className="px-8 py-6">
                                                        <span className="font-bold text-slate-900 dark:text-white text-sm">{item.busNo}</span>
                                                    </td>
                                                    <td className="px-8 py-6 text-sm font-bold text-primary">{item.gpsId}</td>
                                                    <td className="px-8 py-6">
                                                        <p className="text-xs font-bold text-slate-600 dark:text-slate-400">{item.from} → {item.to}</p>
                                                    </td>
                                                    <td className="px-8 py-6">
                                                        <span className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest ${item.status === 'Active' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/10 dark:text-emerald-400' : 'bg-slate-50 text-slate-400'}`}>
                                                            {item.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-8 py-6">
                                                         <button
                                                                onClick={() => deleteBus(item.id)}
                                                                className="p-3 text-slate-400 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all"
                                                                title="Decommission Hardware"
                                                            >
                                                                <Trash2 size={16} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </motion.div>
                        )}

                        {activeTab === 'system' && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.98 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="space-y-8"
                            >
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <SystemTool
                                        icon={HardDrive}
                                        title="Database Maintenance"
                                        desc="Purge and clear the entire bus_schedule table from the server."
                                        action={clearDatabase}
                                        actionLabel="PURGE DATABASE"
                                        variant="danger"
                                    />
                                    <SystemTool
                                        icon={RefreshCw}
                                        title="Cache Sync"
                                        desc="Refresh the global search cache for all connected clients."
                                        action={() => alert('Cache refreshed')}
                                        actionLabel="SYNC CACHE"
                                        variant="normal"
                                    />
                                    <SystemTool
                                        icon={ShieldAlert}
                                        title="Security Logs"
                                        desc="View the last 50 administrative login attempts and identity checks."
                                        action={() => alert('Logs opening...')}
                                        actionLabel="VIEW LOGS"
                                        variant="normal"
                                    />
                                    <SystemTool
                                        icon={MapPin}
                                        title="GPS Node Reset"
                                        desc="Restart the MQTT satellite connection for real-time tracking."
                                        action={() => alert('GPS Cluster Resetting...')}
                                        actionLabel="RESET NODES"
                                        variant="normal"
                                    />
                                    <div className="bg-white dark:bg-slate-900 p-10 rounded-[48px] border border-slate-100 dark:border-slate-800 flex flex-col items-start shadow-sm group">
                                        <div className="p-5 rounded-3xl mb-6 bg-primary/5 dark:bg-primary/20 text-primary">
                                            <FileText size={32} />
                                        </div>
                                        <h4 className="text-xl font-black text-slate-900 dark:text-white mb-2">Schedule PDF Sync</h4>
                                        <p className="text-sm font-medium text-slate-400 leading-relaxed mb-8 flex-1">
                                            Upload official Roadways PDF timetables to extract and sync schedules instantly.
                                        </p>
                                        <label className="w-full py-5 rounded-3xl bg-primary text-white font-black text-xs tracking-[0.2em] transition-all flex items-center justify-center gap-3 cursor-pointer shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98]">
                                            <Upload size={18} strokeWidth={3} />
                                            {isLoading ? 'SYNCING...' : 'UPLOAD TIMETABLE'}
                                            <input type="file" accept=".pdf" className="hidden" onChange={handlePdfUpload} disabled={isLoading} />
                                        </label>
                                    </div>
                                    <div className="bg-white dark:bg-slate-900 p-10 rounded-[48px] border border-slate-100 dark:border-slate-800 flex flex-col items-start shadow-sm group">
                                        <div className="p-5 rounded-3xl mb-6 bg-emerald-500/5 dark:bg-emerald-500/20 text-emerald-500">
                                            <MapPin size={32} />
                                        </div>
                                        <h4 className="text-xl font-black text-slate-900 dark:text-white mb-2">Hardware GPS PDF Sync</h4>
                                        <p className="text-sm font-medium text-slate-400 leading-relaxed mb-8 flex-1">
                                            Upload official PDF registry of Bus Numbers linked to their hardware GPS IDs.
                                        </p>
                                        <label className="w-full py-5 rounded-3xl bg-emerald-500 text-white font-black text-xs tracking-[0.2em] transition-all flex items-center justify-center gap-3 cursor-pointer shadow-xl shadow-emerald-500/20 hover:scale-[1.02] active:scale-[0.98]">
                                            <Upload size={18} strokeWidth={3} />
                                            {isLoading ? 'SYNCING...' : 'UPLOAD HARDWARE DB'}
                                            <input type="file" accept=".pdf" className="hidden" onChange={handleFleetPdfUpload} disabled={isLoading} />
                                        </label>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </main>
            </div>

            {/* Modal */}
            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowModal(false)}
                            className="absolute inset-0 bg-slate-900/40 backdrop-blur-md"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-[40px] shadow-2xl relative z-10 overflow-hidden border border-slate-100 dark:border-slate-800"
                        >
                            <div className="p-8 border-b border-slate-50 dark:border-slate-800 flex items-center justify-between bg-primary">
                                <h5 className="text-xl font-black text-white uppercase">{editingItem ? 'Edit Registry' : 'New Registry'}</h5>
                                <button onClick={() => setShowModal(false)} className="p-2 text-white/50 hover:text-white transition-colors">
                                    <X size={24} />
                                </button>
                            </div>

                            <form onSubmit={handleSave} className="p-10 space-y-6">
                                <div className="grid grid-cols-2 gap-6 font-bold">
                                    <div className="col-span-1">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Transit Source</label>
                                        <input
                                            required
                                            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-4 rounded-2xl text-xs font-bold text-slate-900 dark:text-white outline-none focus:border-primary transition-all"
                                            value={formData.source}
                                            onChange={e => setFormData({ ...formData, source: e.target.value })}
                                            placeholder="Departing from..."
                                        />
                                    </div>
                                    <div className="col-span-1">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Transit End</label>
                                        <input
                                            required
                                            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-4 rounded-2xl text-xs font-bold text-slate-900 dark:text-white outline-none focus:border-primary transition-all"
                                            value={formData.destination}
                                            onChange={e => setFormData({ ...formData, destination: e.target.value })}
                                            placeholder="Arriving at..."
                                        />
                                    </div>
                                    <div className="col-span-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Via Routes</label>
                                        <input
                                            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-4 rounded-2xl text-xs font-bold text-slate-900 dark:text-white outline-none focus:border-primary transition-all"
                                            value={formData.via}
                                            onChange={e => setFormData({ ...formData, via: e.target.value })}
                                            placeholder="Intermediate stops..."
                                        />
                                    </div>
                                    <div className="col-span-1">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Departure Clock</label>
                                        <input
                                            required
                                            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-4 rounded-2xl text-xs font-bold text-slate-900 dark:text-white outline-none focus:border-primary transition-all"
                                            value={formData.departure_time}
                                            onChange={e => setFormData({ ...formData, departure_time: e.target.value })}
                                            placeholder="e.g. 09:30 AM"
                                        />
                                    </div>
                                    <div className="col-span-1">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Fleet Operator</label>
                                        <select
                                            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-4 rounded-2xl text-xs font-bold text-slate-900 dark:text-white outline-none focus:border-primary transition-all appearance-none"
                                            value={formData.operator}
                                            onChange={e => setFormData({ ...formData, operator: e.target.value })}
                                        >
                                            <option>HARYANA ROADWAYS</option>
                                            <option>DELHI TRANSPORT</option>
                                            <option>PUNJAB ROADWAYS</option>
                                            <option>KTC TRANSIT</option>
                                        </select>
                                    </div>
                                    <div className="col-span-1">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Bus Number</label>
                                        <input
                                            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-4 rounded-2xl text-xs font-bold text-slate-900 dark:text-white outline-none focus:border-primary transition-all uppercase"
                                            value={formData.bus_number}
                                            onChange={e => setFormData({ ...formData, bus_number: e.target.value })}
                                            placeholder="e.g. HR-55-A-1234"
                                        />
                                    </div>
                                    <div className="col-span-1">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Hardware GPS ID</label>
                                        <input
                                            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-4 rounded-2xl text-xs font-bold text-slate-900 dark:text-white outline-none focus:border-primary transition-all font-mono"
                                            value={formData.gps_id}
                                            onChange={e => setFormData({ ...formData, gps_id: e.target.value })}
                                            placeholder="e.g. GL-9988X"
                                        />
                                    </div>
                                </div>

                                <button
                                    disabled={isLoading}
                                    className="w-full bg-primary hover:bg-primary-hover text-white py-5 rounded-2xl font-black text-sm shadow-xl shadow-primary/20 active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                                >
                                    {isLoading ? <Loader2 className="animate-spin" /> : <Save size={20} strokeWidth={3} />}
                                    COMMIT CHANGES
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}

function StatsCard({ label, value, icon: Icon, subValue }: any) {
    return (
        <div className="bg-white dark:bg-slate-900 p-8 rounded-[40px] border border-slate-100 dark:border-slate-800 shadow-[0_10px_30px_rgba(0,0,0,0.02)]">
            <div className="flex items-center justify-between mb-6">
                <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl text-slate-400 group-hover:text-primary transition-colors">
                    <Icon size={24} />
                </div>
                <span className="text-[10px] font-black text-primary bg-primary/5 dark:bg-primary/20 px-3 py-1.5 rounded-xl uppercase tracking-widest">{subValue}</span>
            </div>
            <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">{label}</h5>
            <p className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">{value}</p>
        </div>
    );
}

function SystemTool({ icon: Icon, title, desc, action, actionLabel, variant }: any) {
    return (
        <div className="bg-white dark:bg-slate-900 p-10 rounded-[48px] border border-slate-100 dark:border-slate-800 flex flex-col items-start shadow-sm group">
            <div className={`p-5 rounded-3xl mb-6 ${variant === 'danger' ? 'bg-red-500/5 dark:bg-red-500/20 text-red-500' : 'bg-primary/5 dark:bg-primary/20 text-primary'}`}>
                <Icon size={32} />
            </div>
            <h4 className="text-xl font-black text-slate-900 dark:text-white mb-2">{title}</h4>
            <p className="text-sm font-medium text-slate-400 leading-relaxed mb-8 flex-1">{desc}</p>
            <button
                onClick={action}
                className={`w-full py-5 rounded-3xl font-black text-xs tracking-[0.2em] transition-all flex items-center justify-center gap-3 shadow-xl ${variant === 'danger'
                        ? 'bg-red-600 text-white shadow-red-500/20 hover:bg-red-700'
                        : 'bg-primary text-white shadow-primary/20 hover:scale-[1.02] active:scale-[0.98]'
                    }`}
            >
                {actionLabel}
            </button>
        </div>
    );
}
