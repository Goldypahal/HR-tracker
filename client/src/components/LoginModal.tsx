import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import GoogleAccountSelectModal from './GoogleAccountSelectModal';

const LoginModal = ({ isOpen, onClose }) => {
    const { loginUser } = useAuth();

    // Google Mock State
    const [showGoogleSelect, setShowGoogleSelect] = useState(false);

    // Form State
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(true);

    if (!isOpen) return null;

    const handleGoogleLogin = () => {
        setShowGoogleSelect(true);
    };

    const confirmGoogleLogin = (googleUser) => {
        loginUser(googleUser);
        setShowGoogleSelect(false);
        onClose();
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        loginUser({ email, name: email.split('@')[0] });
        onClose();
    };

    return (
        <AnimatePresence>
            {/* Overlay matches the Nucleus clean white/dimmed look */}
            <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-gray-900/40 backdrop-blur-sm p-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className="bg-white rounded-3xl shadow-2xl w-full max-w-5xl h-[600px] overflow-hidden flex flex-col md:flex-row relative"
                >
                    {/* Close Button */}
                    <button
                        onClick={onClose}
                        className="absolute top-6 right-6 p-2 bg-gray-50 hover:bg-gray-100 rounded-full text-gray-500 transition-colors z-20"
                    >
                        <X size={20} />
                    </button>

                    {/* LEFT SIDE - Hero Image (Nucleus Style) */}
                    <div className="hidden md:flex w-5/12 relative bg-gray-900">
                        <img
                            src="https://images.unsplash.com/photo-1570125909232-eb263c188f7e?q=80&w=2071&auto=format&fit=crop"
                            alt="Bus Travel"
                            className="absolute inset-0 w-full h-full object-cover opacity-80"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                        <div className="relative z-10 mt-auto p-12 text-white">
                            <h2 className="text-3xl font-bold leading-tight mb-4">
                                "Simply all the tools that my team and I need."
                            </h2>
                            <div>
                                <p className="font-semibold text-lg">Anita Sharma</p>
                                <p className="text-white/60 text-sm">Director of Operations, HR Transport</p>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT SIDE - Clean Form */}
                    <div className="w-full md:w-7/12 p-8 md:p-16 flex flex-col justify-center bg-white text-gray-900">
                        <div className="max-w-md mx-auto w-full">
                            <div className="mb-8">
                                <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome back to HR Tracker</h1>
                                <p className="text-gray-500">
                                    Manage your journeys effortlessly with our real-time platform.
                                </p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div className="space-y-1.5">
                                    <label className="text-sm font-medium text-gray-700">Email</label>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-600 focus:ring-1 focus:ring-purple-600 transition-all bg-white text-gray-900 placeholder:text-gray-400"
                                        placeholder="name@example.com"
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-sm font-medium text-gray-700">Password</label>
                                    <input
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-600 focus:ring-1 focus:ring-purple-600 transition-all bg-white text-gray-900 placeholder:text-gray-400"
                                        placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"
                                    />
                                </div>

                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div
                                            onClick={() => setRememberMe(!rememberMe)}
                                            className={`w-10 h-6 rounded-full p-1 cursor-pointer transition-colors ${rememberMe ? 'bg-purple-600' : 'bg-gray-200'}`}
                                        >
                                            <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${rememberMe ? 'translate-x-4' : ''}`} />
                                        </div>
                                        <span className="text-sm text-gray-500">Remember sign in details</span>
                                    </div>
                                    <button type="button" className="text-sm font-semibold text-purple-600 hover:text-purple-700">
                                        Forgot password?
                                    </button>
                                </div>

                                <button
                                    type="submit"
                                    className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-purple-500/20"
                                >
                                    Log in
                                </button>

                                <div className="relative my-6 text-center">
                                    <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-100"></div></div>
                                    <span className="relative bg-white px-4 text-xs text-gray-400 uppercase tracking-wider font-medium">OR</span>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleGoogleLogin}
                                    className="w-full bg-gray-50 hover:bg-gray-100 text-gray-700 font-semibold py-3.5 rounded-xl border border-transparent transition-all flex items-center justify-center gap-3"
                                >
                                    <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-5 h-5" alt="Google" />
                                    Continue with Google
                                </button>
                            </form>

                            <p className="text-center mt-8 text-sm text-gray-500">
                                Don't have an account? <button className="text-purple-600 font-semibold hover:underline">Sign up</button>
                            </p>
                        </div>
                    </div>
                </motion.div>
            </div>

            <GoogleAccountSelectModal
                isOpen={showGoogleSelect}
                onClose={() => setShowGoogleSelect(false)}
                onSelect={confirmGoogleLogin}
            />
        </AnimatePresence>
    );
};

export default LoginModal;
