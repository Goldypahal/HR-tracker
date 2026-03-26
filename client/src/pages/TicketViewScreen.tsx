import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, Share2, CheckCircle2 } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { motion } from 'framer-motion';

export default function TicketViewScreen() {
    const location = useLocation();
    const navigate = useNavigate();
    const ticket = location.state?.ticket;

    useEffect(() => {
        if (!ticket) {
            navigate(-1);
        }
    }, [ticket, navigate]);

    if (!ticket) return null;

    const date = new Date(ticket.purchase_date).toLocaleDateString();
    const time = new Date(ticket.purchase_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col p-6 pt-16 h-full overflow-y-auto w-full absolute top-0 left-0 right-0 bottom-0 z-50 pointer-events-auto">
            <div className="flex items-center justify-between mb-8">
                <button
                    onClick={() => navigate('/home', { replace: true })}
                    className="p-3 bg-white dark:bg-slate-900 rounded-full shadow-sm text-slate-800 dark:text-white"
                >
                    <ArrowLeft size={20} />
                </button>
                <div className="flex gap-3">
                    <button className="p-3 bg-white dark:bg-slate-900 rounded-full shadow-sm text-slate-800 dark:text-white">
                        <Share2 size={20} />
                    </button>
                    <button className="p-3 bg-white dark:bg-slate-900 rounded-full shadow-sm text-primary">
                        <Download size={20} />
                    </button>
                </div>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white dark:bg-slate-900 rounded-[32px] overflow-hidden shadow-2xl mx-auto w-full max-w-sm"
            >
                <div className="bg-emerald-500 p-8 text-center text-white">
                    <CheckCircle2 size={48} className="mx-auto mb-4" />
                    <h2 className="text-2xl font-black mb-1">Ticket Confirmed</h2>
                    <p className="text-emerald-100 font-medium">Have a safe journey!</p>
                </div>

                <div className="p-8 pb-4 relative">
                    <div className="flex justify-between items-center border-b border-dashed border-slate-200 dark:border-slate-800 pb-6 mb-6">
                        <div>
                            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mb-1">From</p>
                            <h3 className="text-xl font-black text-slate-800 dark:text-white">{ticket.source}</h3>
                        </div>
                        <ArrowLeft size={24} className="text-slate-300 dark:text-slate-700 rotate-180" />
                        <div className="text-right">
                            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mb-1">To</p>
                            <h3 className="text-xl font-black text-slate-800 dark:text-white">{ticket.destination}</h3>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6 mb-8">
                        <div>
                            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mb-1">Date</p>
                            <p className="font-bold text-slate-800 dark:text-white">{date}</p>
                        </div>
                        <div>
                            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mb-1">Time</p>
                            <p className="font-bold text-slate-800 dark:text-white">{time}</p>
                        </div>
                        <div>
                            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mb-1">Passenger</p>
                            <p className="font-bold text-slate-800 dark:text-white truncate">{ticket.user_id.split('@')[0]}</p>
                        </div>
                        <div>
                            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mb-1">Fare Amount</p>
                            <p className="font-bold text-primary">â‚¹{ticket.fare_amount}</p>
                        </div>
                    </div>

                    <div className="bg-slate-50 dark:bg-slate-950 p-6 rounded-3xl flex flex-col items-center justify-center border border-slate-100 dark:border-slate-800">
                        <QRCodeSVG
                            value={ticket.qr_signature}
                            size={160}
                            bgColor="transparent"
                            fgColor="currentColor"
                            className="text-slate-800 dark:text-white mb-4"
                        />
                        <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Digital Signature</p>
                        <p className="text-xs font-mono text-slate-500 mt-1 truncate w-48 text-center">{ticket.qr_signature.substring(0, 20)}...</p>
                    </div>
                </div>

                <div className="bg-slate-50 dark:bg-slate-950 p-6 text-center border-t border-slate-100 dark:border-slate-800">
                    <p className="text-xs font-bold text-slate-500">Ticket ID: <span className="text-slate-800 dark:text-white">#{ticket.id.toString().padStart(6, '0')}</span></p>
                </div>
            </motion.div>
        </div>
    );
}
