import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, AlertTriangle, CheckCircle, Trash2, ShieldAlert, ArrowLeft } from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const ABUSIVE_WORDS = [
    'abuse', 'badword', 'stupid', 'idiot', 'nonsense', 'fraud', 'fake', // Common examples
    // You can add more specific words here
];


interface Complaint {
    id: number;
    user: string;
    date: string;
    status: string;
    busNo: string;
    subject: string;
    description: string;
}

const ComplaintsPage = () => {
    const { user, role } = useAuth();
    const navigate = useNavigate();
    const [complaints, setComplaints] = useState<Complaint[]>(() => {
        const saved = localStorage.getItem('hr_complaints');
        return saved ? JSON.parse(saved) : [];
    });

    const [newComplaint, setNewComplaint] = useState({
        busNo: '',
        subject: '',
        description: ''
    });

    const [error, setError] = useState('');

    useEffect(() => {
        localStorage.setItem('hr_complaints', JSON.stringify(complaints));
    }, [complaints]);

    const containsAbuse = (text: string) => {
        const lowerText = text.toLowerCase();
        return ABUSIVE_WORDS.some(word => lowerText.includes(word));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!newComplaint.subject || !newComplaint.description) {
            setError('Please fill in all required fields.');
            return;
        }

        if (containsAbuse(newComplaint.subject) || containsAbuse(newComplaint.description)) {
            setError('Abusive language is not allowed. Please keep your complaint professional.');
            return;
        }

        const complaint: Complaint = {
            id: Date.now(),
            user: (user as any)?.name || (user as any)?.phone || 'Anonymous',
            date: new Date().toLocaleString(),
            status: 'Pending',
            ...newComplaint
        };

        setComplaints([complaint, ...complaints]);
        setNewComplaint({ busNo: '', subject: '', description: '' });
        alert('Complaint registered successfully!');
    };

    const deleteComplaint = (id: number) => {
        if (confirm('Are you sure you want to delete this complaint?')) {
            setComplaints(complaints.filter(c => c.id !== id));
        }
    };

    const updateStatus = (id: number, status: string) => {
        setComplaints(complaints.map(c =>
            c.id === id ? { ...c, status } : c
        ));
    };

    return (
        <div className="relative w-full h-full bg-slate-950/80 backdrop-blur-xl overflow-y-auto custom-scrollbar pointer-events-auto pt-20">
            <div className="max-w-4xl mx-auto p-6 space-y-8">
                {/* Header */}
                <div className="flex items-center gap-4 border-b border-white/10 pb-6 mt-10">
                    <button
                        onClick={() => navigate('/')}
                        className="p-3 bg-white/5 rounded-full hover:bg-white/10 transition-colors"
                    >
                        <ArrowLeft size={20} className="text-white" />
                    </button>
                    <div>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-amber-400 to-red-500 bg-clip-text text-transparent">
                            Complaint Center
                        </h1>
                        <p className="text-gray-400 text-sm mt-1">
                            {role === 'admin' ? 'Manage and resolve passenger concerns' : 'Register your complaints or suggestions'}
                        </p>
                    </div>
                </div>


                {/* USER VIEW: REGISTER COMPLAINT */}
                {role !== 'admin' && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-slate-900 border border-white/10 rounded-2xl p-6 shadow-xl space-y-6"
                    >
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-amber-500/10 rounded-lg">
                                <MessageSquare className="text-amber-500" size={20} />
                            </div>
                            <h2 className="text-lg font-semibold">New Complaint Registry</h2>
                        </div>

                        {error && (
                            <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-3 rounded-lg text-sm flex items-center gap-2">
                                <ShieldAlert size={16} /> {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-xs text-gray-400">Bus Number (Optional)</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. HR-20-1234"
                                        value={newComplaint.busNo}
                                        onChange={(e) => setNewComplaint({ ...newComplaint, busNo: e.target.value })}
                                        className="w-full bg-slate-800 border border-white/5 rounded-xl p-3 text-sm focus:border-amber-500 outline-none transition-colors"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs text-gray-400">Subject *</label>
                                    <input
                                        type="text"
                                        placeholder="Brief topic of complaint"
                                        value={newComplaint.subject}
                                        onChange={(e) => setNewComplaint({ ...newComplaint, subject: e.target.value })}
                                        className="w-full bg-slate-800 border border-white/5 rounded-xl p-3 text-sm focus:border-amber-500 outline-none transition-colors"
                                        required
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs text-gray-400">Description *</label>
                                <textarea
                                    rows={4}
                                    placeholder="Describe your issue in detail..."
                                    value={newComplaint.description}
                                    onChange={(e) => setNewComplaint({ ...newComplaint, description: e.target.value })}
                                    className="w-full bg-slate-800 border border-white/5 rounded-xl p-3 text-sm focus:border-amber-500 outline-none transition-colors resize-none"
                                    required
                                ></textarea>
                            </div>
                            <button className="w-full bg-amber-500 hover:bg-amber-600 py-3 rounded-xl font-bold transition-all shadow-lg active:scale-[0.98]">
                                Register Complaint
                            </button>
                        </form>
                    </motion.div>
                )}

                {/* ADMIN VIEW: COMPLAINTS LIST */}
                <div className="space-y-4 pb-20">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold flex items-center gap-2">
                            <AlertTriangle size={20} className="text-red-500" />
                            {role === 'admin' ? 'Total Registries' : 'Registry History'}
                            <span className="text-xs font-normal text-gray-500 ml-2">({complaints.length})</span>
                        </h2>
                    </div>

                    {complaints.length === 0 ? (
                        <div className="bg-slate-900/50 border border-dashed border-white/10 rounded-2xl py-20 text-center">
                            <div className="text-gray-600 space-y-2">
                                <AlertTriangle size={48} className="mx-auto opacity-20" />
                                <p>No complaints recorded yet</p>
                            </div>
                        </div>
                    ) : (
                        <div className="grid gap-4">
                            {complaints.map(complaint => (
                                <div key={complaint.id} className="bg-slate-900 border border-white/10 rounded-2xl p-5 space-y-4 hover:border-amber-500/20 transition-colors group">
                                    <div className="flex justify-between items-start">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${complaint.status === 'Resolved' ? 'bg-green-500/10 text-green-500' : 'bg-amber-500/10 text-amber-500'
                                                    }`}>
                                                    {complaint.status}
                                                </span>
                                                <h3 className="font-bold">{complaint.subject}</h3>
                                            </div>
                                            <p className="text-xs text-gray-500 flex items-center gap-3">
                                                <span>User: {complaint.user}</span>
                                                <span className="w-1 h-1 bg-gray-700 rounded-full"></span>
                                                <span>{complaint.date}</span>
                                                {complaint.busNo && (
                                                    <>
                                                        <span className="w-1 h-1 bg-gray-700 rounded-full"></span>
                                                        <span className="text-amber-500/80">Bus: {complaint.busNo}</span>
                                                    </>
                                                )}
                                            </p>
                                        </div>
                                        {role === 'admin' && (
                                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                {complaint.status !== 'Resolved' && (
                                                    <button
                                                        onClick={() => updateStatus(complaint.id, 'Resolved')}
                                                        className="p-2 bg-green-500/10 text-green-500 rounded-lg hover:bg-green-500/20"
                                                        title="Mark as Resolved"
                                                    >
                                                        <CheckCircle size={18} />
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => deleteComplaint(complaint.id)}
                                                    className="p-2 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500/20"
                                                    title="Delete Complaint"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                    <p className="text-sm text-gray-300 leading-relaxed bg-white/5 p-3 rounded-xl">
                                        {complaint.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ComplaintsPage;
