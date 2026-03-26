import { motion, AnimatePresence } from 'framer-motion';
import { HelpCircle, Search, ChevronDown, Plus, Trash2, Edit2, Send, MessageCircle, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { fetchWithTimeout } from '../../api/utils';
import { API_BASE_URL } from '../../api/config';
import type { RootState } from '../../store';
import { useT } from '../../hooks/useT';

interface FAQ {
    id: number;
    question: string;
    answer: string;
    replies: { id: number; text: string; user: string; date: string }[];
}

export default function FAQScreen() {
    const { user } = useSelector((state: RootState) => state.auth);
    const { t } = useT();
    const [searchQuery, setSearchQuery] = useState('');
    const [expandedIds, setExpandedIds] = useState<number[]>([]);
    const [showAddModal, setShowAddModal] = useState(false);
    const [newQuestion, setNewQuestion] = useState('');
    const [newAnswer, setNewAnswer] = useState('');
    const [replyText, setReplyText] = useState<{ [key: number]: string }>({});

    const [faqs, setFaqs] = useState<FAQ[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchFaqs();
    }, []);

    const fetchFaqs = async () => {
        try {
            const res = await fetchWithTimeout(`${API_BASE_URL}/api/faqs`, { timeout: 4000 });
            const data = await res.json();
            setFaqs(data);
        } catch (err) {
            console.error('Failed to fetch FAQs:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const toggleExpand = (id: number) => {
        setExpandedIds(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    const handleAddFaq = async () => {
        if (!newQuestion || !newAnswer) return;
        try {
            const res = await fetch(`${API_BASE_URL}/api/faqs`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ question: newQuestion, answer: newAnswer })
            });
            if (res.ok) {
                fetchFaqs();
                setNewQuestion('');
                setNewAnswer('');
                setShowAddModal(false);
            }
        } catch (err) {
            console.error('Failed to add FAQ:', err);
        }
    };

    const handleAddReply = async (faqId: number) => {
        const text = replyText[faqId];
        if (!text) return;

        try {
            const res = await fetch(`${API_BASE_URL}/api/faqs/${faqId}/reply`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text, user: (user as any)?.name || 'User' })
            });
            if (res.ok) {
                fetchFaqs();
                setReplyText({ ...replyText, [faqId]: '' });
            }
        } catch (err) {
            console.error('Failed to add reply:', err);
        }
    };

    const handleDeleteFaq = async (id: number) => {
        if (!confirm('Are you sure?')) return;
        try {
            const res = await fetch(`${API_BASE_URL}/api/faqs/${id}`, {
                method: 'DELETE'
            });
            if (res.ok) fetchFaqs();
        } catch (err) {
            console.error('Failed to delete FAQ:', err);
        }
    };

    const filteredFaqs = faqs.filter(f =>
        f.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        f.answer.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-white dark:bg-slate-950 px-6 py-8 pb-32">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('faq')}</h1>
                    <p className="text-sm text-gray-500">Community Q&A</p>
                </div>
                <div className="w-12 h-12 bg-[#2196F3]/10 rounded-2xl flex items-center justify-center text-[#2196F3]">
                    <HelpCircle size={24} />
                </div>
            </div>

            {/* Search Bar */}
            <div className="relative mb-8">
                <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search for answers..."
                    className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-slate-900 rounded-2xl outline-none focus:ring-2 focus:ring-[#2196F3] dark:text-white transition-all shadow-sm border border-gray-100 dark:border-white/5"
                />
            </div>

            {/* FAQ List */}
            {isLoading ? (
                <div className="text-center py-20 text-gray-500">{t('loading')}</div>
            ) : (
                <div className="space-y-4">
                    {filteredFaqs.map(faq => (
                        <div key={faq.id} className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-white/5 rounded-3xl overflow-hidden shadow-sm">
                            <button
                                onClick={() => toggleExpand(faq.id)}
                                className="w-full px-6 py-5 flex items-center justify-between text-left group transition-colors"
                            >
                                <span className="font-bold text-gray-800 dark:text-gray-200 pr-8">{faq.question}</span>
                                <motion.div
                                    animate={{ rotate: expandedIds.includes(faq.id) ? 180 : 0 }}
                                    className="text-gray-400 group-hover:text-[#2196F3]"
                                >
                                    <ChevronDown size={20} />
                                </motion.div>
                            </button>
                            <AnimatePresence>
                                {expandedIds.includes(faq.id) && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.3, ease: 'easeInOut' }}
                                    >
                                        <div className="px-6 pb-6 border-t border-gray-50 dark:border-white/5 pt-4">
                                            <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">{faq.answer}</p>

                                            <div className="mt-6 space-y-4">
                                                <div className="flex items-center gap-2 text-xs font-bold text-[#2196F3] uppercase tracking-wider">
                                                    <MessageCircle size={14} />
                                                    Replies ({faq.replies.length})
                                                </div>

                                                {faq.replies.map(reply => (
                                                    <div key={reply.id} className="bg-gray-50 dark:bg-white/5 rounded-xl p-3">
                                                        <div className="flex justify-between items-center mb-1">
                                                            <span className="text-[10px] font-bold text-[#2196F3]">{reply.user}</span>
                                                            <span className="text-[10px] text-gray-400">{reply.date}</span>
                                                        </div>
                                                        <p className="text-xs text-gray-700 dark:text-slate-300">{reply.text}</p>
                                                    </div>
                                                ))}

                                                <div className="flex gap-2 mt-4">
                                                    <input
                                                        type="text"
                                                        value={replyText[faq.id] || ''}
                                                        onChange={(e) => setReplyText({ ...replyText, [faq.id]: e.target.value })}
                                                        placeholder="Reply to this..."
                                                        className="flex-1 bg-gray-50 dark:bg-slate-800 rounded-xl px-4 py-2 text-xs outline-none focus:ring-1 focus:ring-[#2196F3] dark:text-white"
                                                    />
                                                    <button
                                                        onClick={() => handleAddReply(faq.id)}
                                                        className="p-2 bg-[#2196F3] text-white rounded-xl"
                                                    >
                                                        <Send size={14} />
                                                    </button>
                                                </div>
                                            </div>

                                            {user && (user as any).role === 'admin' && (
                                                <div className="mt-6 pt-4 border-t border-gray-100 dark:border-white/5 flex justify-end gap-3">
                                                    <button className="p-2 text-gray-400 hover:text-[#2196F3] transition-colors">
                                                        <Edit2 size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteFaq(faq.id)}
                                                        className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    ))}
                </div>
            )}

            <AnimatePresence>
                {showAddModal && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center px-6">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowAddModal(false)}
                            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[2.5rem] p-8 relative z-10 shadow-2xl"
                        >
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-bold dark:text-white">New Question</h3>
                                <button onClick={() => setShowAddModal(false)} className="text-gray-400"><X /></button>
                            </div>
                            <div className="space-y-4">
                                <input
                                    placeholder="Question..."
                                    value={newQuestion}
                                    onChange={(e) => setNewQuestion(e.target.value)}
                                    className="w-full bg-gray-50 dark:bg-slate-800 rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-[#2196F3] dark:text-white"
                                />
                                <textarea
                                    placeholder="Answer..."
                                    value={newAnswer}
                                    onChange={(e) => setNewAnswer(e.target.value)}
                                    rows={4}
                                    className="w-full bg-gray-50 dark:bg-slate-800 rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-[#2196F3] dark:text-white resize-none"
                                />
                                <button
                                    onClick={handleAddFaq}
                                    className="w-full bg-[#2196F3] text-white py-4 rounded-2xl font-bold shadow-lg shadow-blue-500/30"
                                >
                                    Post Community Q&A
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <button
                onClick={() => setShowAddModal(true)}
                className="fixed bottom-28 right-6 w-14 h-14 bg-[#2196F3] text-white rounded-2xl shadow-xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-20 shadow-blue-500/30"
            >
                <Plus size={28} />
            </button>
        </div>
    );
}
