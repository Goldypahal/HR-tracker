// src/pages/FaqPage.tsx
import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { HelpCircle, Plus, Edit2, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import toast from 'react-hot-toast';
import type { RootState } from '../store';
import { faqApi } from '../api/services';
import type { FaqItem } from '../types';

export default function FaqPage() {
  const user = useSelector((s: RootState) => s.auth.user);
  const isAdmin = user?.isAdmin ?? false;

  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<FaqItem | null>(null);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');

  useEffect(() => {
    faqApi.getAll()
      .then(r => setFaqs(r.data))
      .catch(() => toast.error('Failed to load FAQs'))
      .finally(() => setLoading(false));
  }, []);

  const openAdd = () => { setEditing(null); setQuestion(''); setAnswer(''); setShowForm(true); };
  const openEdit = (f: FaqItem) => { setEditing(f); setQuestion(f.question); setAnswer(f.answer); setShowForm(true); };

  const handleSubmit = async () => {
    if (!question.trim() || !answer.trim()) { toast.error('Both fields required'); return; }
    try {
      if (editing) {
        const { data } = await faqApi.update(editing.id, { question, answer });
        setFaqs(faqs.map(f => f.id === editing.id ? data : f));
        toast.success('FAQ updated');
      } else {
        const { data } = await faqApi.create({ question, answer });
        setFaqs([...faqs, data]);
        toast.success('FAQ added');
      }
      setShowForm(false);
    } catch { toast.error('Failed to save FAQ'); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this FAQ?')) return;
    try {
      await faqApi.delete(id);
      setFaqs(faqs.filter(f => f.id !== id));
      toast.success('FAQ deleted');
    } catch { toast.error('Failed to delete'); }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-xl flex items-center justify-center">
            <HelpCircle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">F & Q</h1>
            <p className="text-sm text-gray-500">{faqs.length} questions</p>
          </div>
        </div>
        {isAdmin && (
          <button onClick={openAdd}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors">
            <Plus className="w-4 h-4" /> Add FAQ
          </button>
        )}
      </div>

      {/* Add/Edit Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 mb-6 shadow-sm">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
              {editing ? 'Edit FAQ' : 'Add New FAQ'}
            </h3>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">Question</label>
                <input value={question} onChange={e => setQuestion(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g. How do I track a bus?" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">Answer</label>
                <textarea value={answer} onChange={e => setAnswer(e.target.value)} rows={3}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  placeholder="Write a clear, helpful answer..." />
              </div>
              <div className="flex gap-2 justify-end">
                <button onClick={() => setShowForm(false)}
                  className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                  Cancel
                </button>
                <button onClick={handleSubmit}
                  className="px-4 py-2 text-sm bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-medium">
                  {editing ? 'Save Changes' : 'Add FAQ'}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FAQ List */}
      {loading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => <div key={i} className="h-16 bg-gray-100 dark:bg-gray-800 rounded-2xl animate-pulse" />)}
        </div>
      ) : faqs.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <HelpCircle className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No FAQs yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {faqs.map(faq => (
            <motion.div key={faq.id} layout
              className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
              <button onClick={() => setExpanded(expanded === faq.id ? null : faq.id)}
                className="w-full flex items-center gap-3 p-4 text-left hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors">
                <div className="w-8 h-8 bg-blue-50 dark:bg-blue-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                  <HelpCircle className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                </div>
                <span className="flex-1 text-sm font-medium text-gray-900 dark:text-white">{faq.question}</span>
                <div className="flex items-center gap-2">
                  {isAdmin && (
                    <>
                      <button onClick={e => { e.stopPropagation(); openEdit(faq); }}
                        className="p-1.5 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors">
                        <Edit2 className="w-3.5 h-3.5 text-blue-500" />
                      </button>
                      <button onClick={e => { e.stopPropagation(); handleDelete(faq.id); }}
                        className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors">
                        <Trash2 className="w-3.5 h-3.5 text-red-500" />
                      </button>
                    </>
                  )}
                  {expanded === faq.id
                    ? <ChevronUp className="w-4 h-4 text-gray-400" />
                    : <ChevronDown className="w-4 h-4 text-gray-400" />}
                </div>
              </button>
              <AnimatePresence>
                {expanded === faq.id && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }}>
                    <div className="px-4 pb-4 ml-11">
                      <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-3">
                        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{faq.answer}</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
