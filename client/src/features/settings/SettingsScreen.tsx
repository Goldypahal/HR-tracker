import { User, History, Lock, Trash2, ChevronRight, Camera } from 'lucide-react';
import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { logout, type RootState } from '../../store';
import { useT } from '../../hooks/useT';
import { PhotoActionsModal } from '../../components/profile/PhotoActionsModal';

export default function SettingsScreen() {
    const dispatch = useDispatch();
    const { user } = useSelector((state: RootState) => state.auth);
    const { t } = useT();
    const [selectedTab, setSelectedTab] = useState<'profile' | 'history'>('profile');
    const [profileImage, setProfileImage] = useState<string | null>(null);
    const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);

    const bookingHistory = [
        { id: 1, from: 'Gurgaon', to: 'Delhi', date: '2026-02-10', status: 'Completed', fare: '₹120' },
        { id: 2, from: 'Ambala', to: 'Chandigarh', date: '2026-02-08', status: 'Completed', fare: '₹85' },
    ];

    const handleDeleteAccount = () => {
        if (confirm('Are you sure you want to delete your account? This action is irreversible.')) {
            dispatch(logout());
        }
    };

    return (
        <div className="min-h-screen bg-[#F8F9FA] dark:bg-slate-950 px-6 py-8 pb-32">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">{t('settings')}</h1>

            <div className="flex p-1 bg-gray-100 dark:bg-white/5 rounded-2xl mb-8">
                <button
                    onClick={() => setSelectedTab('profile')}
                    className={`flex-1 py-3 text-sm font-semibold rounded-xl transition-all ${selectedTab === 'profile' ? 'bg-white dark:bg-slate-800 text-[#2196F3] shadow-sm' : 'text-gray-500'}`}
                >
                    {t('profile')}
                </button>
                <button
                    onClick={() => setSelectedTab('history')}
                    className={`flex-1 py-3 text-sm font-semibold rounded-xl transition-all ${selectedTab === 'history' ? 'bg-white dark:bg-slate-800 text-[#2196F3] shadow-sm' : 'text-gray-500'}`}
                >
                    {t('bookingHistory')}
                </button>
            </div>

            {selectedTab === 'profile' ? (
                <div className="space-y-6">
                    <div className="flex flex-col items-center py-6">
                        <div className="relative">
                            <div className="w-24 h-24 bg-blue-50 dark:bg-blue-500/10 rounded-3xl flex items-center justify-center border-4 border-white dark:border-slate-800 shadow-xl overflow-hidden transition-all">
                                {profileImage ? (
                                    <img src={profileImage} alt="profile" className="w-full h-full object-cover" />
                                ) : (
                                    <User size={48} className="text-[#2196F3]" />
                                )}
                            </div>
                            <button 
                                onClick={() => setIsPhotoModalOpen(true)}
                                className="absolute bottom-0 right-0 p-2 bg-[#2196F3] text-white rounded-xl shadow-lg transform translate-x-2 translate-y-2 hover:scale-110 active:scale-95 transition-all"
                            >
                                <Camera size={16} />
                            </button>
                        </div>
                        <h2 className="mt-4 text-xl font-bold text-gray-900 dark:text-white">{user ? (user as any).name : 'Guest User'}</h2>
                        <p className="text-sm text-gray-500">{user ? (user as any).email : 'guest.user@example.com'}</p>
                    </div>

                    <PhotoActionsModal 
                        isOpen={isPhotoModalOpen}
                        onClose={() => setIsPhotoModalOpen(false)}
                        hasImage={!!profileImage}
                        onRemove={() => { setProfileImage(null); setIsPhotoModalOpen(false); }}
                        onUpload={(file) => setProfileImage(URL.createObjectURL(file))}
                        onCapture={() => {
                             const input = document.createElement('input');
                             input.type = 'file';
                             input.accept = 'image/*';
                             input.capture = 'user';
                             input.onchange = (e: any) => {
                                 const file = e.target.files[0];
                                 if (file) setProfileImage(URL.createObjectURL(file));
                             };
                             input.click();
                             setIsPhotoModalOpen(false);
                        }}
                    />

                    <div className="space-y-3">
                        <button onClick={() => {
                            const newName = prompt('Enter new profile name:', (user as any)?.name);
                            if (newName) alert('Profile updated successfully! (Local simulation)');
                        }} className="w-full flex items-center justify-between p-4 bg-white dark:bg-white/5 border border-gray-100 dark:border-white/5 rounded-2xl group transition-all shadow-sm">
                            <div className="flex items-center gap-4">
                                <div className="p-2 bg-blue-50 dark:bg-blue-500/10 rounded-xl text-blue-500">
                                    <User size={20} />
                                </div>
                                <span className="font-semibold text-gray-700 dark:text-gray-200">{t('editProfile')}</span>
                            </div>
                            <ChevronRight size={18} className="text-gray-400 group-hover:translate-x-1 transition-transform" />
                        </button>

                        <button onClick={() => {
                            const oldPw = prompt('Enter current password:');
                            if (oldPw) {
                                const newPw = prompt('Enter new password:');
                                if (newPw) alert('Password changed successfully!');
                            }
                        }} className="w-full flex items-center justify-between p-4 bg-white dark:bg-white/5 border border-gray-100 dark:border-white/5 rounded-2xl group transition-all shadow-sm">
                            <div className="flex items-center gap-4">
                                <div className="p-2 bg-amber-50 dark:bg-amber-500/10 rounded-xl text-amber-500">
                                    <Lock size={20} />
                                </div>
                                <span className="font-semibold text-gray-700 dark:text-gray-200">{t('changePassword')}</span>
                            </div>
                            <ChevronRight size={18} className="text-gray-400 group-hover:translate-x-1 transition-transform" />
                        </button>

                        <button onClick={handleDeleteAccount} className="w-full flex items-center justify-between p-4 bg-white dark:bg-white/5 border border-gray-100 dark:border-white/5 rounded-2xl group transition-all shadow-sm">
                            <div className="flex items-center gap-4">
                                <div className="p-2 bg-red-50 dark:bg-red-500/10 rounded-xl text-red-500">
                                    <Trash2 size={20} />
                                </div>
                                <span className="font-semibold text-red-500">{t('deleteAccount')}</span>
                            </div>
                            <ChevronRight size={18} className="text-red-400 group-hover:translate-x-1 transition-transform" />
                        </button>
                    </div>
                </div>
            ) : (
                <div className="space-y-4">
                    {bookingHistory.map(item => (
                        <div key={item.id} className="p-4 bg-white dark:bg-slate-900 rounded-3xl border border-gray-100 dark:border-white/5">
                            <div className="flex justify-between items-start mb-3">
                                <div className="flex items-center gap-2">
                                    <div className="p-2 bg-emerald-50 dark:bg-emerald-500/10 rounded-xl text-emerald-500">
                                        <History size={16} />
                                    </div>
                                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{item.date}</span>
                                </div>
                                <span className="text-sm font-bold text-[#2196F3]">{item.fare}</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="text-base font-bold text-gray-800 dark:text-white">{item.from}</span>
                                <div className="flex-1 h-px border-t-2 border-dashed border-gray-200 dark:border-white/10" />
                                <span className="text-base font-bold text-gray-800 dark:text-white">{item.to}</span>
                            </div>
                            <div className="mt-3 flex items-center justify-between">
                                <span className="text-xs px-2 py-1 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 rounded-lg font-bold uppercase">{item.status}</span>
                                <button className="text-xs text-[#2196F3] font-bold">Download Ticket</button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
