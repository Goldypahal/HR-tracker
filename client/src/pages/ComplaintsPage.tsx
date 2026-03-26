import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, AlertTriangle, CheckCircle, Trash2, ShieldAlert, ArrowLeft, Camera, Video, X, Image as ImageIcon } from 'lucide-react';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import { useNavigate } from 'react-router-dom';
import { useT } from '../hooks/useT';
import { API_BASE_URL } from '../api/config';
import { fetchWithTimeout } from '../api/utils';

const ABUSIVE_WORDS = [
    'abuse', 'badword', 'stupid', 'idiot', 'nonsense', 'fraud', 'fake',
];

interface Complaint {
    id: number;
    user: string;
    date: string;
    status: string;
    busNo: string;
    subject: string;
    description: string;
    ticketNo?: string;
    media?: { type: 'image' | 'video'; url: string }[];
}

const ComplaintsPage = () => {
    const { user } = useSelector((state: RootState) => state.auth);
    const { t } = useT();
    const navigate = useNavigate();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [complaints, setComplaints] = useState<Complaint[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchComplaints();
    }, [user]);

    const fetchComplaints = async () => {
        try {
            const url = user?.isAdmin
                ? `${API_BASE_URL}/api/complaints`
                : `${API_BASE_URL}/api/complaints?userId=${(user as any)?.id || (user as any)?.phone}`;
            const res = await fetchWithTimeout(url, { timeout: 4000 });
            const data = await res.json();
            setComplaints(data);
        } catch (err) {
            console.error('Failed to fetch complaints:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const [newComplaint, setNewComplaint] = useState({
        busNo: '',
        subject: '',
        description: '',
        ticketNo: ''
    });

    const [attachedMedia, setAttachedMedia] = useState<{ type: 'image' | 'video'; url: string }[]>([]);
    const [error, setError] = useState('');

    const containsAbuse = (text: string) => {
        const lowerText = text.toLowerCase();
        return ABUSIVE_WORDS.some(word => lowerText.includes(word));
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files) return;

        Array.from(files).forEach(file => {
            const url = URL.createObjectURL(file);
            const type = file.type.startsWith('video/') ? 'video' : 'image';
            setAttachedMedia(prev => [...prev, { type, url }]);
        });
    };

    const removeMedia = (index: number) => {
        setAttachedMedia(prev => prev.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e: React.FormEvent) => {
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

        const complaintData = {
            userId: (user as any)?.id || (user as any)?.phone || 'Anonymous',
            media: attachedMedia,
            ...newComplaint
        };

        try {
            const res = await fetchWithTimeout(`${API_BASE_URL}/api/complaints`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(complaintData),
                timeout: 10000 
            });
            if (res.ok) {
                fetchComplaints();
                setNewComplaint({ busNo: '', subject: '', description: '', ticketNo: '' });
                setAttachedMedia([]);
                alert('Complaint registered successfully!');
            }
        } catch (err) {
            console.error('Failed to register complaint:', err);
        }
    };

    const deleteComplaint = async (id: number) => {
        if (!confirm('Are you sure?')) return;
        try {
            const res = await fetch(`${API_BASE_URL}/api/complaints/${id}`, {
                method: 'DELETE'
            });
            if (res.ok) fetchComplaints();
        } catch (err) {
            console.error('Failed to delete complaint:', err);
        }
    };

    const updateStatus = async (id: number, status: string) => {
        try {
            const res = await fetch(`${API_BASE_URL}/api/complaints/${id}/status`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status })
            });
            if (res.ok) fetchComplaints();
        } catch (err) {
            console.error('Failed to update status:', err);
        }
    };

    return (
        <div className="relative w-full h-full bg-[#f8f9fa] dark:bg-slate-950 overflow-y-auto custom-scrollbar pointer-events-auto pt-20 pb-32">
            <div className="max-w-4xl mx-auto p-6 space-y-8">
                {/* Header */}
                <div className="flex items-center gap-4 border-b border-gray-200 dark:border-white/10 pb-6">
                    <button
                        onClick={() => navigate('/')}
                        className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors border border-gray-100 dark:border-white/5"
                    >
                        <ArrowLeft size={20} className="text-[#2196F3]" />
                    </button>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                            {t('complaints')}
                        </h1>
                        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
                            {user?.isAdmin ? 'Manage and resolve passenger concerns' : 'Register your complaints with proof'}
                        </p>
                    </div>
                </div>

                {!user?.isAdmin && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 border border-gray-100 dark:border-white/5 space-y-6 shadow-xl shadow-[#2196F3]/5"
                    >
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-[#2196F3]/10 rounded-xl">
                                <MessageSquare className="text-[#2196F3]" size={20} />
                            </div>
                            <h2 className="text-lg font-bold text-gray-800 dark:text-white">Registry with Proof</h2>
                        </div>

                        {error && (
                            <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-3 rounded-lg text-sm flex items-center gap-2">
                                <ShieldAlert size={16} /> {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest pl-1">Bus Number</label>
                                    <input
                                        type="text"
                                        placeholder="HR-XX-XXXX"
                                        value={newComplaint.busNo}
                                        onChange={(e) => setNewComplaint({ ...newComplaint, busNo: e.target.value })}
                                        className="w-full bg-gray-50 dark:bg-slate-800 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-[#2196F3] outline-none transition-all dark:text-white border-none font-bold"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest pl-1">Ticket Number</label>
                                    <input
                                        type="text"
                                        placeholder="TKT-XXXXXX"
                                        value={newComplaint.ticketNo}
                                        onChange={(e) => setNewComplaint({ ...newComplaint, ticketNo: e.target.value })}
                                        className="w-full bg-gray-50 dark:bg-slate-800 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-[#2196F3] outline-none transition-all dark:text-white border-none font-bold"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest pl-1">Subject *</label>
                                    <input
                                        type="text"
                                        placeholder="Topic"
                                        value={newComplaint.subject}
                                        onChange={(e) => setNewComplaint({ ...newComplaint, subject: e.target.value })}
                                        className="w-full bg-gray-50 dark:bg-slate-800 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-[#2196F3] outline-none transition-all dark:text-white border-none font-bold"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest pl-1">Description *</label>
                                <textarea
                                    rows={4}
                                    placeholder="Describe your issue in detail..."
                                    value={newComplaint.description}
                                    onChange={(e) => setNewComplaint({ ...newComplaint, description: e.target.value })}
                                    className="w-full bg-gray-50 dark:bg-slate-800 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-[#2196F3] outline-none transition-all resize-none dark:text-white border-none font-bold"
                                    required
                                ></textarea>
                            </div>

                            {/* Media Attachment */}
                            <div className="space-y-3">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest pl-1">Attachments (Photos/Videos)</label>
                                <div className="flex flex-wrap gap-3">
                                    {attachedMedia.map((m, i) => (
                                        <div key={i} className="relative w-20 h-20 rounded-xl overflow-hidden group">
                                            {m.type === 'video' ? (
                                                <div className="w-full h-full bg-slate-900 flex items-center justify-center text-white">
                                                    <Video size={24} />
                                                </div>
                                            ) : (
                                                <img src={m.url} alt="proof" className="w-full h-full object-cover" />
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => removeMedia(i)}
                                                className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                            >
                                                <X size={12} />
                                            </button>
                                        </div>
                                    ))}
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="w-20 h-20 rounded-2xl border-2 border-dashed border-[#2196F3]/30 flex flex-col items-center justify-center text-[#2196F3] hover:bg-blue-50 dark:hover:bg-blue-500/5 transition-all bg-white dark:bg-slate-800"
                                    >
                                        <Camera size={20} />
                                        <span className="text-[10px] font-bold mt-1">Add Proof</span>
                                    </button>
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        className="hidden"
                                        multiple
                                        accept="image/*,video/*"
                                        onChange={handleFileUpload}
                                    />
                                </div>
                            </div>

                            <button className="w-full bg-[#2196F3] hover:bg-[#1976D2] text-white py-4 rounded-2xl font-bold transition-all shadow-lg shadow-blue-500/20 active:scale-[0.98]">
                                Register Complaint
                            </button>
                        </form>
                    </motion.div>
                )}

                {/* COMPLAINTS LIST */}
                <div className="space-y-4 pb-20">
                    {isLoading ? (
                        <div className="text-center py-20 text-gray-500">Loading complaints...</div>
                    ) : (
                        <>
                            <div className="flex items-center justify-between">
                                <h2 className="text-lg font-bold flex items-center gap-2 text-gray-800 dark:text-white">
                                    <AlertTriangle size={20} className="text-amber-500" />
                                    {user?.isAdmin ? 'Total Registries' : 'Your History'}
                                    <span className="text-xs font-normal text-gray-500 ml-2">({complaints.length})</span>
                                </h2>
                            </div>

                            {complaints.length === 0 ? (
                                <div className="bg-white dark:bg-slate-900 border border-dashed border-gray-200 dark:border-white/10 rounded-2xl py-20 text-center shadow-sm">
                                    <div className="text-gray-400 space-y-2">
                                        <AlertTriangle size={48} className="mx-auto opacity-20" />
                                        <p>No complaints recorded yet</p>
                                    </div>
                                </div>
                            ) : (
                                <div className="grid gap-4">
                                    {complaints.map(complaint => (
                                        <div key={complaint.id} className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 space-y-4 hover:shadow-md border border-gray-100 dark:border-white/5 transition-all group shadow-sm">
                                            <div className="flex justify-between items-start">
                                                <div className="space-y-1">
                                                    <div className="flex items-center gap-2">
                                                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${complaint.status === 'Resolved' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20' : 'bg-amber-100 text-amber-600 dark:bg-amber-500/20'
                                                            }`}>
                                                            {complaint.status}
                                                        </span>
                                                        <h3 className="font-bold text-gray-800 dark:text-gray-200">{complaint.subject}</h3>
                                                    </div>
                                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter flex items-center gap-2">
                                                        <span>{complaint.user}</span>
                                                        <span className="w-1 h-1 bg-gray-200 dark:bg-white/10 rounded-full"></span>
                                                        <span>{complaint.date}</span>
                                                        {complaint.busNo && (
                                                            <>
                                                                <span className="w-1 h-1 bg-gray-200 dark:bg-white/10 rounded-full"></span>
                                                                <span className="text-[#2196F3]">Bus: {complaint.busNo}</span>
                                                            </>
                                                        )}
                                                        {complaint.ticketNo && (
                                                            <>
                                                                <span className="w-1 h-1 bg-gray-200 dark:bg-white/10 rounded-full"></span>
                                                                <span className="text-emerald-500">Ticket: {complaint.ticketNo}</span>
                                                            </>
                                                        )}
                                                    </p>
                                                </div>
                                                {user?.isAdmin && (
                                                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        {complaint.status !== 'Resolved' && (
                                                            <button
                                                                onClick={() => updateStatus(complaint.id, 'Resolved')}
                                                                className="p-2 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500 rounded-xl hover:bg-emerald-100"
                                                                title="Mark as Resolved"
                                                            >
                                                                <CheckCircle size={18} />
                                                            </button>
                                                        )}
                                                        <button
                                                            onClick={() => deleteComplaint(complaint.id)}
                                                            className="p-2 bg-red-50 dark:bg-red-500/10 text-red-500 rounded-xl hover:bg-red-100"
                                                            title="Delete Complaint"
                                                        >
                                                            <Trash2 size={18} />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                            <p className="text-sm text-gray-700 dark:text-gray-300 font-medium leading-relaxed bg-gray-50 dark:bg-white/5 p-4 rounded-2xl">
                                                {complaint.description}
                                            </p>

                                            {complaint.media && complaint.media.length > 0 && (
                                                <div className="flex gap-2">
                                                    {complaint.media.map((m, i) => (
                                                        <div key={i} className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 dark:bg-white/5 flex items-center justify-center">
                                                            {m.type === 'video' ? (
                                                                <Video size={16} className="text-[#2196F3]" />
                                                            ) : (
                                                                <ImageIcon size={16} className="text-[#2196F3]" />
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ComplaintsPage;
