import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    User, LogOut, ShoppingBag, Clock, CheckCircle, XCircle,
    Package, TrendingUp, Home, History, CreditCard, Receipt, ChefHat, ArrowRight
} from 'lucide-react';

import io from 'socket.io-client';

const socket = io('http://localhost:3000');

export default function StudentOrderDashboard() {
    const navigate = useNavigate();
    const [currentUser, setCurrentUser] = useState(null);
    const [activeTab, setActiveTab] = useState('active'); // active, history
    const [orders, setOrders] = useState([]);
    const [notification, setNotification] = useState(null);
    const [isClearing, setIsClearing] = useState(false);

    useEffect(() => {
        const user = localStorage.getItem('currentUser');
        if (!user) {
            navigate('/login');
        } else {
            const parsedUser = JSON.parse(user);
            setCurrentUser(parsedUser);
            loadOrders(parsedUser);
            socket.emit('join_student', parsedUser.name);
        }
    }, [navigate]);

    useEffect(() => {
        socket.on('order_update', ({ orderId, status }) => {
            updateOrderStatus(orderId, status);
        });

        socket.on('order_status_msg', ({ id, status }) => {
            updateOrderStatus(id, status);
        });

        return () => {
            socket.off('order_update');
            socket.off('order_status_msg');
        };
    }, []);

    const loadOrders = async (user) => {
        const localOrders = JSON.parse(localStorage.getItem('studentOrders') || '[]');
        try {
            const res = await fetch(`http://localhost:3000/api/orders/student/${user.name}`);
            const apiOrders = await res.json();
            const merged = apiOrders.map(ao => ({
                ...ao,
                total: ao.total || ao.items.reduce((sum, item) => sum + (item.price * item.quantity), 0)
            }));

            localOrders.forEach(lo => {
                if (!merged.find(ao => ao.id === lo.id)) {
                    merged.push({
                        ...lo,
                        total: lo.total || lo.items.reduce((sum, item) => sum + (item.price * item.quantity), 0)
                    });
                }
            });
            setOrders(merged.sort((a, b) => b.createdAt - a.createdAt));
        } catch (e) {
            console.error("Failed to fetch active orders", e);
            setOrders(localOrders.filter(o => o.studentName === user.name));
        }
    };

    const clearHistory = () => {
        setIsClearing(true);
        setTimeout(() => {
            localStorage.setItem('studentOrders', JSON.stringify([]));
            setOrders(prev => prev.filter(o => ['pending', 'preparing'].includes(o.status)));
            setIsClearing(false);
            setNotification({ title: 'History Cleared', msg: 'Your order history has been wiped.', type: 'info' });
            setTimeout(() => setNotification(null), 3000);
        }, 600);
    };

    const deleteOrder = (orderId) => {
        const localOrders = JSON.parse(localStorage.getItem('studentOrders') || '[]');
        const updatedLocal = localOrders.filter(o => o.id !== orderId);
        localStorage.setItem('studentOrders', JSON.stringify(updatedLocal));
        setOrders(prev => prev.filter(o => o.id !== orderId));
    };

    const cancelOrder = (orderId) => {
        socket.emit('update_status', { orderId, status: 'cancelled' });
        setNotification({ title: 'Order Cancelled', msg: 'Your order has been cancelled.', type: 'error' });
        setTimeout(() => setNotification(null), 3000);
    };

    const handleLogout = () => {
        localStorage.removeItem('currentUser');
        navigate('/login');
    };

    const updateOrderStatus = (orderId, status) => {
        setOrders(prev => prev.map(o => {
            if (o.id === orderId) {
                if (status === 'ready' && o.status !== 'ready') {
                    setNotification({
                        title: 'Order Ready!',
                        msg: `Your order #${o.token} is ready for pickup!`,
                        type: 'success'
                    });
                    setTimeout(() => setNotification(null), 5000);
                }
                return { ...o, status };
            }
            return o;
        }));

        const localOrders = JSON.parse(localStorage.getItem('studentOrders') || '[]');
        const updatedLocal = localOrders.map(o => o.id === orderId ? { ...o, status } : o);
        localStorage.setItem('studentOrders', JSON.stringify(updatedLocal));
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'pending': return 'text-warning border-warning bg-warning/10';
            case 'preparing': return 'text-secondary border-secondary bg-secondary/10';
            case 'ready': return 'text-success border-success bg-success/10';
            case 'collected': return 'text-primary border-primary bg-primary/10';
            case 'cancelled': return 'text-accent border-accent bg-accent/10';
            default: return 'text-gray-400 border-gray-400 bg-gray-400/10';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'pending': return <Clock size={16} />;
            case 'preparing': return <ChefHat size={16} />;
            case 'ready': return <Package size={16} />;
            case 'collected': return <CheckCircle size={16} />;
            case 'cancelled': return <XCircle size={16} />;
            default: return <Clock size={16} />;
        }
    };

    const activeOrders = orders.filter(o => ['pending', 'preparing'].includes(o.status));
    const completedOrders = orders.filter(o => ['ready', 'collected', 'cancelled'].includes(o.status));
    const totalSpent = orders.filter(o => o.status === 'collected').reduce((sum, o) => sum + (o.total || 0), 0);

    if (!currentUser) return null;

    return (
        <div className="container-pad min-h-screen relative">
            <AnimatePresence>
                {notification && (
                    <motion.div
                        initial={{ y: -100, x: '-50%', opacity: 0 }}
                        animate={{ y: 0, x: '-50%', opacity: 1 }}
                        exit={{ y: -100, x: '-50%', opacity: 0 }}
                        className="fixed top-8 left-1/2 z-[100] w-[90%] max-w-sm glass p-5 border-success/50 flex items-center gap-4 shadow-[0_0_40px_rgba(16,185,129,0.2)]"
                    >
                        <div className="w-12 h-12 bg-success/20 rounded-full flex items-center justify-center text-success shrink-0">
                            <CheckCircle size={24} />
                        </div>
                        <div className="flex-1">
                            <h4 className="text-success font-black text-lg leading-tight">{notification.title}</h4>
                            <p className="text-white/80 text-sm font-bold">{notification.msg}</p>
                        </div>
                        <button onClick={() => setNotification(null)} className="text-white/40 hover:text-white">
                            <XCircle size={20} />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.div
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="glass p-5 sm:p-6 mb-10 flex flex-col sm:flex-row justify-between items-center gap-6 bg-gradient-to-br from-primary/10 to-secondary/10 border-primary/20"
            >
                <div className="flex items-center gap-5 w-full sm:w-auto">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-xl shadow-primary/20 ring-4 ring-white/5">
                        <User size={30} className="text-white" />
                    </div>
                    <div className="min-w-0">
                        <h1 className="text-2xl font-black tracking-tighter truncate">{currentUser.name}</h1>
                        <p className="text-gray-400 font-bold text-sm tracking-widest">{currentUser.studentId}</p>
                    </div>
                </div>
                <div className="flex gap-3 w-full sm:w-auto">
                    <button
                        onClick={() => navigate('/student')}
                        className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-secondary/10 border border-secondary/30 rounded-xl text-secondary font-bold hover:bg-secondary/20 transition-all active:scale-95"
                    >
                        <Home size={18} />
                        New Order
                    </button>
                    <button
                        onClick={handleLogout}
                        className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-accent/10 border border-accent/30 rounded-xl text-accent font-bold hover:bg-accent/20 transition-all active:scale-95"
                    >
                        <LogOut size={18} />
                        Logout
                    </button>
                </div>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
                {[
                    { label: 'Live Orders', value: activeOrders.length, color: 'text-secondary', icon: <ShoppingBag />, bg: 'bg-secondary/10' },
                    { label: 'Completed', value: completedOrders.length, color: 'text-success', icon: <CheckCircle />, bg: 'bg-success/10' },
                    { label: 'Overall Spent', value: `₹${totalSpent}`, color: 'text-primary', icon: <CreditCard />, bg: 'bg-primary/10' }
                ].map((stat, i) => (
                    <motion.div
                        key={i}
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: i * 0.1 }}
                        className="glass p-6 text-center group transition-all duration-500 hover:border-white/20"
                    >
                        <div className={`w-12 h-12 ${stat.bg} ${stat.color} rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform`}>
                            {stat.icon}
                        </div>
                        <div className={`text-4xl font-black mb-1 ${stat.color}`}>{stat.value}</div>
                        <div className="text-xs font-black uppercase tracking-widest text-gray-400">{stat.label}</div>
                    </motion.div>
                ))}
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <div className="flex gap-4 overflow-x-auto pb-4 sm:pb-0 scrollbar-hide">
                    {[
                        { id: 'active', label: 'In Progress', icon: <Clock size={18} /> },
                        { id: 'history', label: 'History', icon: <History size={18} /> }
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all whitespace-nowrap active:scale-95 ${activeTab === tab.id
                                ? 'bg-gradient-to-r from-primary to-secondary text-white shadow-lg shadow-primary/20 scale-105'
                                : 'glass bg-white/5 text-gray-400 hover:bg-white/10'
                                }`}
                        >
                            {tab.icon} {tab.label}
                        </button>
                    ))}
                </div>

                {activeTab === 'history' && completedOrders.length > 0 && (
                    <button
                        onClick={clearHistory}
                        className="flex items-center gap-2 px-6 py-3 bg-accent/10 border border-accent/20 text-accent rounded-xl font-bold hover:bg-accent/20 transition-all text-xs uppercase tracking-widest"
                    >
                        <XCircle size={16} /> Clear History
                    </button>
                )}
            </div>

            <AnimatePresence mode="wait">
                {activeTab === 'active' && (
                    <motion.div
                        key="active"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="space-y-6"
                    >
                        {activeOrders.length === 0 ? (
                            <div className="glass p-16 text-center border-dashed border-2 border-white/5">
                                <ShoppingBag size={60} className="mx-auto mb-6 text-gray-700" />
                                <h3 className="text-2xl font-black mb-2 uppercase tracking-tighter">Hungry?</h3>
                                <p className="text-gray-500 font-bold mb-8">You don't have any active orders right now.</p>
                                <button
                                    onClick={() => navigate('/student')}
                                    className="btn-primary py-4 px-10 rounded-2xl flex items-center gap-3 mx-auto"
                                >
                                    Browse Menu <ArrowRight size={20} />
                                </button>
                            </div>
                        ) : (
                            activeOrders.map((order, index) => (
                                <motion.div
                                    key={order.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    className="glass overflow-hidden group hover:border-white/20 transition-all"
                                >
                                    <div className="p-6">
                                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
                                            <div className="flex items-center gap-6">
                                                <div className="text-6xl font-black tracking-tighter text-white/50 group-hover:text-primary transition-colors">
                                                    #{order.token}
                                                </div>
                                                <div>
                                                    <div className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest border flex items-center gap-2 mb-2 ${getStatusColor(order.status)}`}>
                                                        {getStatusIcon(order.status)}
                                                        {order.status.replace('_', ' ')}
                                                    </div>
                                                    <div className="text-sm font-bold text-gray-400">
                                                        {order.vendorName} • {new Date(order.createdAt).toLocaleTimeString()}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex flex-col sm:flex-row items-end gap-4">
                                                {order.status === 'pending' && (
                                                    <button
                                                        onClick={() => cancelOrder(order.id)}
                                                        className="px-4 py-2 bg-accent/10 text-accent border border-accent/20 rounded-lg text-xs font-bold hover:bg-accent/20 transition-all"
                                                    >
                                                        Cancel Order
                                                    </button>
                                                )}
                                                {order.estimatedReadyTime && order.status !== 'ready' && (
                                                    <div className="flex flex-col gap-2">
                                                        <div className="bg-secondary/10 p-5 rounded-2xl border border-secondary/20 flex items-center gap-4">
                                                            <Clock className="text-secondary" />
                                                            <div>
                                                                <div className="text-[10px] uppercase font-black text-gray-400">Estimated Pickup</div>
                                                                <div className="text-2xl font-black text-secondary">
                                                                    {new Date(order.estimatedReadyTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        {order.predictionMeta && (
                                                            <div className="flex gap-2">
                                                                {order.predictionMeta.rushFactor === 'HIGH_RUSH' && (
                                                                    <div className="text-[9px] font-black bg-accent text-white px-2 py-1 rounded flex items-center gap-1">
                                                                        <TrendingUp size={10} /> BREAK-TIME RUSH
                                                                    </div>
                                                                )}
                                                                <div className="text-[9px] font-black bg-white/10 text-gray-400 px-2 py-1 rounded">
                                                                    {order.predictionMeta.ordersAhead} ORDERS AHEAD
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div className="bg-black/40 rounded-2xl p-6 border border-white/5">
                                            <div className="flex items-center gap-2 mb-4 text-gray-400 text-xs font-black uppercase tracking-widest">
                                                <Receipt size={14} /> AI Prediction Engine Breakdown
                                            </div>
                                            <div className="space-y-3">
                                                {order.items.map((item, i) => (
                                                    <div key={i} className="flex justify-between items-center text-sm font-bold">
                                                        <div className="flex items-center gap-3">
                                                            <span className="text-gray-500">x{item.quantity}</span>
                                                            <span className="text-gray-300">{item.name}</span>
                                                        </div>
                                                        <span className="text-white">₹{item.price * item.quantity}</span>
                                                    </div>
                                                ))}
                                            </div>
                                            <div className="mt-6 pt-6 border-t border-white/10 flex justify-between items-center">
                                                <span className="text-xs font-black uppercase tracking-[0.2em] text-gray-400">Total Amount</span>
                                                <span className="text-3xl font-black text-primary">₹{order.total || 0}</span>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </motion.div>
                )}

                {activeTab === 'history' && (
                    <motion.div
                        key="history"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="space-y-4"
                    >
                        {completedOrders.length === 0 ? (
                            <div className="glass p-16 text-center border-dashed border-2 border-white/5">
                                <History size={60} className="mx-auto mb-6 text-gray-700" />
                                <h3 className="text-2xl font-black mb-2 uppercase tracking-tighter">No History Yet</h3>
                                <p className="text-gray-500 font-bold">Your completed orders will appear here automatically.</p>
                            </div>
                        ) : (
                            completedOrders.map((order, index) => (
                                <motion.div
                                    key={order.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    className={`glass p-6 transition-all border-l-4 ${order.status === 'ready'
                                        ? 'border-l-success bg-success/5 shadow-[0_0_20px_rgba(132,204,22,0.1)]'
                                        : 'border-l-gray-700 opacity-80 hover:opacity-100 hover:border-l-primary'
                                        }`}
                                >
                                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center font-black text-white/40">
                                                #{order.token}
                                            </div>
                                            <div>
                                                <div className="font-black text-lg flex items-center gap-3">
                                                    {order.vendorName}
                                                    {order.status === 'ready' && (
                                                        <span className="px-2 py-0.5 bg-success text-white text-[10px] rounded-full font-black animate-pulse">READY FOR PICKUP</span>
                                                    )}
                                                </div>
                                                <div className="text-xs font-bold text-gray-500">
                                                    {new Date(order.createdAt).toLocaleDateString()} • {new Date(order.createdAt).toLocaleTimeString()}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-6 w-full sm:w-auto justify-between">
                                            <div className="text-xs font-bold text-gray-400 max-w-[150px] truncate hide-mobile">
                                                {order.items.map(item => `${item.quantity}x ${item.name}`).join(', ')}
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <div className="text-xl font-black text-white">₹{order.total || 0}</div>
                                                <button
                                                    onClick={() => deleteOrder(order.id)}
                                                    className="p-2 bg-white/5 hover:bg-accent/20 text-gray-500 hover:text-accent rounded-lg transition-all"
                                                    title="Remove from history"
                                                >
                                                    <XCircle size={18} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
