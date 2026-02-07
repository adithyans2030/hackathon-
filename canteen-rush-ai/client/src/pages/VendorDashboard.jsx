import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import io from 'socket.io-client';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, Clock, ChefHat, ArrowRight, User, Package, AlertCircle } from 'lucide-react';

const socket = io('http://localhost:3000');

export default function VendorDashboard() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [stats, setStats] = useState({ totalOrders: 0, earnings: 0, collectedCount: 0, activeCount: 0 });
    const [now, setNow] = useState(Date.now());
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchOrders();
        fetchStats();
        socket.emit('join_vendor', id);

        socket.on('new_order', (order) => {
            setOrders(prev => [...prev, order]);
            fetchStats();
        });

        const interval = setInterval(() => setNow(Date.now()), 60000);

        return () => {
            socket.off('new_order');
            clearInterval(interval);
        };
    }, [id]);

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const res = await fetch(`http://localhost:3000/api/orders/vendor/${id}`);
            const data = await res.json();
            setOrders(data);
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const res = await fetch(`http://localhost:3000/api/orders/vendor/${id}/stats`);
            const data = await res.json();
            setStats(data);
        } catch (e) {
            console.error("Failed to fetch stats", e);
        }
    };

    const updateStatus = (orderId, status) => {
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
        socket.emit('update_status', { orderId, status });

        // Remove if collected after delay
        if (status === 'collected') {
            fetchStats();
            setTimeout(() => {
                setOrders(prev => prev.filter(o => o.id !== orderId));
            }, 5000);
        }
    };

    const getTimeStatus = (order) => {
        const wait = Math.ceil((new Date(order.estimatedReadyTime).getTime() - now) / 60000);
        return wait;
    };

    // Sort: Ready first, then Preparing, then Pending
    const sortedOrders = [...orders].sort((a, b) => {
        const statusWeight = { ready: 0, preparing: 1, pending: 2, collected: 3 };
        if (statusWeight[a.status] !== statusWeight[b.status]) {
            return statusWeight[a.status] - statusWeight[b.status];
        }
        return a.createdAt - b.createdAt;
    });

    const refresh = () => {
        fetchOrders();
        fetchStats();
        setNow(Date.now());
    };

    return (
        <div className="container-pad min-h-screen">
            <header className="flex flex-col sm:flex-row justify-between items-center gap-6 mb-12">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-primary/20 rounded-2xl border border-primary/30">
                        <ChefHat size={40} className="text-primary" />
                    </div>
                    <div>
                        <h1 className="text-4xl font-black tracking-tighter">Kitchen Dashboard</h1>
                        <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">Live Order Management</p>
                    </div>
                </div>

                <div className="flex gap-4">
                    <div className="glass px-6 py-3 flex items-center gap-3 border-secondary/30">
                        <div className="w-3 h-3 bg-secondary rounded-full animate-pulse" />
                        <div>
                            <div className="text-xl font-black">{orders.filter(o => o.status !== 'ready').length}</div>
                            <div className="text-[10px] text-gray-400 uppercase font-black">Incoming</div>
                        </div>
                    </div>
                    <div className="glass px-6 py-3 flex items-center gap-3 border-success/30">
                        <div className="w-3 h-3 bg-success rounded-full animate-pulse" />
                        <div>
                            <div className="text-xl font-black">{orders.filter(o => o.status === 'ready').length}</div>
                            <div className="text-[10px] text-gray-400 uppercase font-black">To Collect</div>
                        </div>
                    </div>
                </div>

                <div className="flex gap-4">
                    <div className="glass px-8 py-3 bg-gradient-to-br from-primary/10 to-transparent border-primary/20">
                        <div className="text-3xl font-black text-primary">₹{stats.earnings}</div>
                        <div className="text-[10px] text-gray-400 uppercase font-black tracking-widest text-center mt-1">Total Earnings</div>
                    </div>
                    <div className="glass px-8 py-3 border-white/5">
                        <div className="text-3xl font-black text-white">{stats.totalOrders}</div>
                        <div className="text-[10px] text-gray-400 uppercase font-black tracking-widest text-center mt-1">Orders Received</div>
                    </div>
                    <button
                        onClick={refresh}
                        className="glass px-4 py-3 hover:bg-white/10 text-gray-400 hover:text-white transition-all border-white/5"
                        title="Manual Refresh"
                    >
                        <Clock size={20} className={loading ? 'animate-spin' : ''} />
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                <AnimatePresence>
                    {sortedOrders.map((order, index) => {
                        const isOverdue = getTimeStatus(order) < 0;
                        const statusColors = {
                            pending: 'border-warning shadow-warning/5',
                            preparing: 'border-secondary shadow-secondary/5',
                            ready: 'border-success shadow-success/10',
                            collected: 'border-gray-500 opacity-50'
                        };

                        return (
                            <motion.div
                                key={order.id}
                                layout
                                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                className={`glass overflow-hidden border-t-8 transition-all duration-500 ${statusColors[order.status]}`}
                            >
                                <div className="p-6">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <div className="text-4xl font-black tracking-tight mb-1">{order.token}</div>
                                            <div className="flex items-center gap-2 text-gray-400 text-sm font-bold">
                                                <User size={14} /> {order.studentName}
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className={`text-xl font-black ${isOverdue ? 'text-accent animate-pulse' : 'text-white'}`}>
                                                {new Date(order.estimatedReadyTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                            <div className={`text-[10px] uppercase font-black ${isOverdue ? 'text-accent' : 'text-gray-500'}`}>
                                                {isOverdue ? 'Overdue!' : `In ${getTimeStatus(order)}m`}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-3 mb-6 bg-black/30 p-4 rounded-xl border border-white/5">
                                        {order.items.map((item, i) => (
                                            <div key={i} className="flex justify-between items-center">
                                                <div className="flex items-center gap-3">
                                                    <span className="w-7 h-7 flex items-center justify-center bg-white/10 rounded-lg text-xs font-black">{item.quantity}</span>
                                                    <span className="font-bold text-sm tracking-tight">{item.name}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="flex flex-col gap-3">
                                        {order.status === 'pending' && (
                                            <div className="space-y-2">
                                                {index === 0 && (
                                                    <div className="text-[10px] font-black text-warning animate-pulse flex items-center gap-1 justify-center mb-1">
                                                        <AlertCircle size={10} /> RECOMMENDED: START NOW
                                                    </div>
                                                )}
                                                <button
                                                    onClick={() => updateStatus(order.id, 'preparing')}
                                                    className="w-full py-4 bg-warning hover:bg-warning/80 text-black font-black uppercase tracking-widest text-xs rounded-xl transition-all active:scale-95 flex items-center justify-center gap-2"
                                                >
                                                    <ChefHat size={16} /> Start Prep
                                                </button>
                                            </div>
                                        )}

                                        {order.status === 'preparing' && (
                                            <button
                                                onClick={() => updateStatus(order.id, 'ready')}
                                                className="w-full py-4 bg-secondary hover:bg-secondary/80 text-white font-black uppercase tracking-widest text-xs rounded-xl transition-all active:scale-95 flex items-center justify-center gap-2"
                                            >
                                                <Package size={16} /> Mark Ready
                                            </button>
                                        )}

                                        {order.status === 'ready' && (
                                            <div className="space-y-3">
                                                <div className="bg-success/10 border border-success/20 rounded-xl p-3">
                                                    <div className="text-[10px] text-gray-500 font-bold uppercase mb-1">Enter Token to Verify</div>
                                                    <input
                                                        type="text"
                                                        placeholder="e.g. 123"
                                                        className="w-full bg-black/40 border-none text-center text-xl font-black text-success focus:ring-1 focus:ring-success rounded-lg"
                                                        onChange={(e) => {
                                                            if (e.target.value === String(order.token)) {
                                                                updateStatus(order.id, 'collected');
                                                            }
                                                        }}
                                                    />
                                                </div>
                                                <button
                                                    onClick={() => updateStatus(order.id, 'collected')}
                                                    className="w-full py-2 bg-success/20 hover:bg-success/30 text-success font-black uppercase tracking-widest text-[10px] rounded-lg transition-all"
                                                >
                                                    Skip Verification
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
            </div>

            {orders.length === 0 && (
                <div className="flex flex-col items-center justify-center h-[50vh] text-gray-500 opacity-50">
                    <AlertCircle size={80} className="mb-4" />
                    <p className="text-2xl font-black uppercase tracking-widest">No Active Orders</p>
                </div>
            )}
        </div>
    );
}
