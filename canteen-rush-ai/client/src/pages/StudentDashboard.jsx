import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, Clock, ChevronLeft, Check, AlertCircle, User, LogOut, History, Plus, Minus, Utensils, TrendingUp } from 'lucide-react';
import io from 'socket.io-client';

const socket = io('http://localhost:3000');

export default function StudentDashboard() {
    const navigate = useNavigate();
    const [currentUser, setCurrentUser] = useState(null);
    const [view, setView] = useState('vendors'); // vendors, menu, order_confirmation, tracking
    const [vendors, setVendors] = useState([]);
    const [selectedVendor, setSelectedVendor] = useState(null);
    const [menu, setMenu] = useState([]);
    const [cart, setCart] = useState({}); // { itemId: qty }
    const [activeOrder, setActiveOrder] = useState(null);
    const [loading, setLoading] = useState(false);
    const [notification, setNotification] = useState(null);

    useEffect(() => {
        // Check if user is logged in
        const user = localStorage.getItem('currentUser');
        if (!user) {
            navigate('/login');
        } else {
            const parsedUser = JSON.parse(user);
            setCurrentUser(parsedUser);
            // Join student room for targeted updates
            socket.emit('join_student', parsedUser.name);
        }
    }, [navigate]);

    useEffect(() => {
        fetchVendors();

        // Live load updates
        socket.on('load_update', ({ vendorId, load }) => {
            setVendors(prev => prev.map(v => v.id === vendorId ? { ...v, load } : v));
        });

        // Global or targeted order updates
        socket.on('order_update', ({ orderId, status }) => {
            if (activeOrder && activeOrder.id === orderId) {
                if (status === 'ready' && activeOrder.status !== 'ready') {
                    setNotification({
                        title: 'Order Ready!',
                        msg: `Your order #${activeOrder.token} is ready for pickup!`,
                    });
                    setTimeout(() => setNotification(null), 6000);
                }
                setActiveOrder(prev => ({ ...prev, status }));
                updateLocalStatus(orderId, status);
            }
        });

        socket.on('order_status_msg', ({ id, status }) => {
            if (activeOrder && activeOrder.id === id) {
                if (status === 'ready' && activeOrder.status !== 'ready') {
                    setNotification({
                        title: 'Order Ready!',
                        msg: `Your order #${activeOrder.token} is ready for pickup!`,
                    });
                    setTimeout(() => setNotification(null), 6000);
                }
                setActiveOrder(prev => ({ ...prev, status }));
                updateLocalStatus(id, status);
            }
        });

        return () => {
            socket.off('load_update');
            socket.off('order_update');
            socket.off('order_status_msg');
        };
    }, [activeOrder]);

    const fetchVendors = async () => {
        const res = await fetch('http://localhost:3000/api/vendors');
        const data = await res.json();
        setVendors(data);
    };

    const selectVendor = async (vendor) => {
        setLoading(true);
        setSelectedVendor(vendor);
        const res = await fetch(`http://localhost:3000/api/menu/${vendor.id}`);
        const data = await res.json();
        setMenu(data);
        setCart({});
        setView('menu');
        setLoading(false);
    };

    const updateLocalStatus = (orderId, status) => {
        const localOrders = JSON.parse(localStorage.getItem('studentOrders') || '[]');
        const updatedLocal = localOrders.map(o => o.id === orderId ? { ...o, status } : o);
        localStorage.setItem('studentOrders', JSON.stringify(updatedLocal));
    };

    const updateCart = (itemId, delta) => {
        setCart(prev => {
            const newQty = (prev[itemId] || 0) + delta;
            if (newQty <= 0) {
                const { [itemId]: _, ...rest } = prev;
                return rest;
            }
            return { ...prev, [itemId]: newQty };
        });
    };

    const placeOrder = async () => {
        if (Object.keys(cart).length === 0) return;

        setLoading(true);
        const items = Object.entries(cart).map(([id, qty]) => {
            const item = menu.find(m => m.id === parseInt(id));
            if (!item) return null;
            return { id: parseInt(id), quantity: qty, name: item.name, price: item.price };
        }).filter(Boolean);

        const res = await fetch('http://localhost:3000/api/order', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                vendorId: Number(selectedVendor.id),
                studentName: currentUser?.name || "Student",
                items
            })
        });

        const order = await res.json();
        const calculatedTotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const finalOrder = {
            ...order,
            total: order.total || calculatedTotal,
            vendorName: selectedVendor.name
        };
        setActiveOrder(finalOrder);

        // Save to local storage for order history
        const existingOrders = JSON.parse(localStorage.getItem('studentOrders') || '[]');
        localStorage.setItem('studentOrders', JSON.stringify([finalOrder, ...existingOrders]));

        setView('tracking');
        setLoading(false);

        socket.emit('join_student', order.studentName);
    };

    const getProcessingTime = (order) => {
        if (!order || !order.estimatedReadyTime) return 0;
        const end = new Date(order.estimatedReadyTime).getTime();
        const now = Date.now();
        const diff = Math.ceil((end - now) / 60000);
        return Math.max(0, diff);
    };

    // --- RENDER HELPERS ---

    const renderVendors = () => (
        <div className="w-full">
            <h2 className="text-2xl font-black mb-6 flex items-center gap-2">
                <Utensils className="text-primary" />
                Select Outlet
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {vendors.map(vendor => (
                    <motion.div
                        key={vendor.id}
                        layoutId={`vendor-${vendor.id}`}
                        onClick={() => selectVendor(vendor)}
                        className="glass overflow-hidden cursor-pointer group hover:border-primary/50 transition-all duration-300"
                        whileHover={{ y: -5 }}
                    >
                        <div
                            className="h-32 w-full bg-cover bg-center bg-no-repeat group-hover:scale-110 transition-transform duration-500 relative"
                            style={{ backgroundImage: `url("${vendor.image}")` }}
                        >
                            <div className="absolute inset-0 bg-gradient-to-t from-bg-dark/80 to-transparent" />
                            {/* Fallback if image fails or is missing */}
                            <div className="absolute inset-0 bg-slate-800 flex items-center justify-center opacity-0 group-hover:opacity-10 transition-opacity">
                                <ShoppingBag size={40} className="text-gray-600" />
                            </div>
                        </div>
                        <div className="p-6">
                            <div className="flex justify-between items-start mb-2">
                                <h3 className="text-xl font-bold">{vendor.name}</h3>
                                <span className="text-xs font-semibold px-2 py-1 bg-white/10 rounded-full text-gray-300">
                                    {vendor.cuisine}
                                </span>
                            </div>
                            <div className={`flex items-center gap-2 font-bold ${vendor.load > 15 ? 'text-accent' : 'text-secondary'}`}>
                                <Clock size={16} />
                                <span>{vendor.load} min wait</span>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );

    const renderMenu = () => {
        const totalItems = Object.values(cart).reduce((a, b) => a + b, 0);
        const totalPrice = Object.entries(cart).reduce((sum, [id, qty]) => {
            const item = menu.find(m => m.id === parseInt(id));
            return sum + (item ? item.price * qty : 0);
        }, 0);

        return (
            <div className="w-full max-w-3xl mx-auto">
                <div className="flex items-center gap-4 mb-8">
                    <button
                        onClick={() => setView('vendors')}
                        className="p-2 glass hover:bg-white/10 transition-colors"
                    >
                        <ChevronLeft />
                    </button>
                    <div>
                        <h2 className="text-3xl font-black">{selectedVendor.name}</h2>
                        <p className="text-gray-400">{selectedVendor.cuisine} Specialties</p>
                    </div>
                </div>

                <div className="flex flex-col gap-4 pb-32">
                    {menu.map(item => (
                        <div key={item.id} className="glass p-5 flex justify-between items-center group hover:bg-white/5 transition-colors">
                            <div className="flex-1">
                                <div className="font-bold text-lg mb-1">{item.name}</div>
                                <div className="flex items-center gap-3 text-sm">
                                    <span className="text-secondary font-bold text-base">₹{item.price}</span>
                                    <span className="text-gray-500 flex items-center gap-1">
                                        <Clock size={14} /> {item.prepTime}m prep
                                    </span>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 bg-black/30 rounded-xl p-1 border border-white/5">
                                <button
                                    onClick={() => updateCart(item.id, -1)}
                                    className="p-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-all"
                                >
                                    <Minus size={18} />
                                </button>
                                <span className="font-black text-lg min-w-[24px] text-center">
                                    {cart[item.id] || 0}
                                </span>
                                <button
                                    onClick={() => updateCart(item.id, 1)}
                                    className="p-2 rounded-lg hover:bg-white/10 text-primary transition-all"
                                >
                                    <Plus size={18} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Floating Cart Bar */}
                <AnimatePresence>
                    {totalItems > 0 && (
                        <motion.div
                            initial={{ y: 100, x: '-50%' }}
                            animate={{ y: 0, x: '-50%' }}
                            exit={{ y: 100, x: '-50%' }}
                            className="fixed bottom-8 left-1/2 w-[90%] max-w-md glass p-4 flex justify-between items-center z-50 border-primary/50 shadow-[0_0_30px_rgba(139,92,246,0.3)]"
                        >
                            <div>
                                <div className="text-xs font-bold text-gray-400 uppercase tracking-widest">{totalItems} Items</div>
                                <div className="text-2xl font-black text-white">₹{totalPrice}</div>
                            </div>
                            <button
                                onClick={placeOrder}
                                className="btn-primary flex items-center gap-2 py-3 px-6"
                            >
                                Pre-Order <ShoppingBag size={18} />
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        );
    };

    const renderTracking = () => {
        if (!activeOrder) return (
            <div className="flex flex-col items-center justify-center p-12 text-gray-500">
                <ShoppingBag size={64} className="mb-4 opacity-20" />
                <p>No active order tracking info found.</p>
                <button onClick={() => setView('vendors')} className="mt-4 text-primary underline">Back to Outlets</button>
            </div>
        );
        const minsLeft = getProcessingTime(activeOrder);
        const isReady = activeOrder.status === 'ready';

        return (
            <div className="w-full max-w-xl mx-auto text-center px-4">
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="glass p-8 sm:p-12 relative overflow-hidden mt-8"
                >
                    {/* Background Pulse Effect */}
                    <div
                        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 blur-[100px] opacity-20 rounded-full transition-colors duration-1000 ${isReady ? 'bg-success' : 'bg-primary'}`}
                    />

                    <div className="relative z-10">
                        <div className="mb-8 flex justify-around items-center">
                            <div>
                                <div className="text-xs font-black text-gray-400 uppercase tracking-[0.3em] mb-2">Pickup Token</div>
                                <h2 className={`text-6xl sm:text-7xl font-black transition-colors ${isReady ? 'text-success' : 'text-white'}`}>
                                    {activeOrder.token}
                                </h2>
                            </div>
                            <div className="w-px h-16 bg-white/10" />
                            <div>
                                <div className="text-xs font-black text-gray-400 uppercase tracking-[0.3em] mb-2">Total Amount</div>
                                <h2 className="text-4xl font-black text-primary">₹{activeOrder.total || 0}</h2>
                            </div>
                        </div>

                        <div className={`inline-flex items-center gap-4 bg-black/40 px-6 py-4 rounded-3xl border-2 transition-all duration-500 mb-8 ${isReady ? 'border-success shadow-[0_0_20px_rgba(16,185,129,0.3)]' : 'border-white/10'}`}>
                            {isReady ? (
                                <div className="p-2 bg-success/20 rounded-full">
                                    <Check size={32} className="text-success" />
                                </div>
                            ) : (
                                <Clock size={32} className="text-primary animate-spin-slow" />
                            )}
                            <div className="text-left">
                                <div className="text-xs font-bold text-gray-500 uppercase tracking-widest">Live Status</div>
                                <div className={`text-xl font-black uppercase ${isReady ? 'text-success' : 'text-white'}`}>
                                    {activeOrder.status.replace('_', ' ')}
                                </div>
                            </div>
                        </div>

                        {!isReady ? (
                            <div className="space-y-4">
                                <div>
                                    <p className="text-gray-400 text-sm uppercase tracking-widest mb-1">Estimated Ready</p>
                                    <div className="text-3xl font-black">
                                        {new Date(activeOrder.estimatedReadyTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </div>
                                </div>
                                <div className="text-accent font-black text-lg flex items-center justify-center gap-2">
                                    <AlertCircle size={18} />
                                    ~{minsLeft} mins left
                                </div>

                                {activeOrder.predictionMeta && (
                                    <div className="flex flex-col items-center gap-2 mt-4 pt-4 border-t border-white/5">
                                        <div className="text-[10px] font-black text-gray-500 uppercase tracking-widest">AI Prediction Insight</div>
                                        <div className="flex gap-2">
                                            {activeOrder.predictionMeta.rushFactor === 'HIGH_RUSH' && (
                                                <div className="text-[10px] font-black bg-accent/20 text-accent px-3 py-1 rounded-full border border-accent/30 flex items-center gap-1">
                                                    <TrendingUp size={12} /> HIGH RUSH INTENSITY
                                                </div>
                                            )}
                                            <div className="text-[10px] font-black bg-white/5 text-gray-400 px-3 py-1 rounded-full border border-white/10">
                                                {activeOrder.predictionMeta.ordersAhead} ORDERS AHEAD
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <motion.div
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                className="p-4 bg-success/10 rounded-2xl border border-success/30 text-success font-bold"
                            >
                                Your order is ready! Proceed to the "{selectedVendor.name}" counter.
                            </motion.div>
                        )}
                    </div>
                </motion.div>

                <button
                    onClick={() => setView('vendors')}
                    className="mt-8 text-gray-500 hover:text-white transition-colors underline underline-offset-4 decoration-2"
                >
                    Back to Home
                </button>
            </div>
        );
    };

    const handleLogout = () => {
        localStorage.removeItem('currentUser');
        navigate('/login');
    };

    if (!currentUser) return null;

    return (
        <div className="container-pad min-h-screen relative">
            {/* Real-time Notification Popup */}
            <AnimatePresence>
                {notification && (
                    <motion.div
                        initial={{ y: -100, x: '-50%', opacity: 0 }}
                        animate={{ y: 0, x: '-50%', opacity: 1 }}
                        exit={{ y: -100, x: '-50%', opacity: 0 }}
                        className="fixed top-8 left-1/2 z-[100] w-[90%] max-w-sm glass p-5 border-success/50 flex items-center gap-4 shadow-[0_0_40px_rgba(16,185,129,0.2)]"
                    >
                        <div className="w-12 h-12 bg-success/20 rounded-full flex items-center justify-center text-success shrink-0">
                            <Check size={24} />
                        </div>
                        <div className="flex-1">
                            <h4 className="text-success font-black text-lg leading-tight">{notification.title}</h4>
                            <p className="text-white/80 text-sm font-bold">{notification.msg}</p>
                        </div>
                        <button onClick={() => setNotification(null)} className="text-white/40 hover:text-white p-1">
                            <Plus size={20} className="rotate-45" />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* User Profile Header */}
            <motion.div
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="glass p-4 sm:p-6 mb-8 flex flex-col sm:flex-row justify-between items-center gap-4 bg-gradient-to-br from-primary/10 to-secondary/10 border-primary/20"
            >
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/20">
                        <User size={28} className="text-white" />
                    </div>
                    <div>
                        <div className="text-xl font-black leading-tight tracking-tight">{currentUser.name}</div>
                        <div className="text-sm font-bold text-gray-400">{currentUser.studentId}</div>
                    </div>
                </div>
                <div className="flex gap-3 w-full sm:w-auto">
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => navigate('/student/orders')}
                        className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-primary/10 border border-primary/30 rounded-xl text-primary font-bold hover:bg-primary/20 transition-all"
                    >
                        <History size={18} />
                        <span className="hidden sm:inline">Orders</span>
                    </motion.button>
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleLogout}
                        className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-accent/10 border border-accent/30 rounded-xl text-accent font-bold hover:bg-accent/20 transition-all"
                    >
                        <LogOut size={18} />
                        Logout
                    </motion.button>
                </div>
            </motion.div>

            <AnimatePresence mode="wait">
                <motion.div
                    key={view}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                >
                    {view === 'vendors' && renderVendors()}
                    {view === 'menu' && renderMenu()}
                    {view === 'tracking' && renderTracking()}
                </motion.div>
            </AnimatePresence>
        </div>
    );
}
