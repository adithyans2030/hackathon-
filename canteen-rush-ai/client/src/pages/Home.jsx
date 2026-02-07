import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Utensils, GraduationCap, ArrowRight, Sparkles, Zap, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import CanteenRushLogo from '../components/CanteenRushLogo';

export default function Home() {
    const navigate = useNavigate();
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

    useEffect(() => {
        const handleMouseMove = (e) => {
            setMousePosition({
                x: (e.clientX / window.innerWidth - 0.5) * 20,
                y: (e.clientY / window.innerHeight - 0.5) * 20
            });
        };
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.2
            }
        }
    };

    const itemVariants = {
        hidden: { y: 50, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: { type: "spring", stiffness: 100 }
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden bg-background">

            {/* Background Decorations */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
                <motion.div
                    animate={{
                        scale: [1, 1.2, 1],
                        rotate: [0, 90, 0],
                        x: [0, 50, 0]
                    }}
                    transition={{ duration: 20, repeat: Infinity }}
                    className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] bg-primary/10 rounded-full blur-[120px]"
                />
                <motion.div
                    animate={{
                        scale: [1, 1.1, 1],
                        rotate: [0, -45, 0],
                        y: [0, 30, 0]
                    }}
                    transition={{ duration: 15, repeat: Infinity }}
                    className="absolute -bottom-[10%] -right-[10%] w-[50%] h-[50%] bg-secondary/10 rounded-full blur-[100px]"
                />
            </div>

            {/* Floating Particles */}
            {[...Array(15)].map((_, i) => (
                <motion.div
                    key={i}
                    animate={{
                        y: [0, -50, 0],
                        x: [0, Math.random() * 40 - 20, 0],
                        opacity: [0.3, 0.6, 0.3],
                        scale: [1, 1.5, 1]
                    }}
                    transition={{
                        duration: 4 + Math.random() * 4,
                        repeat: Infinity,
                        delay: Math.random() * 2
                    }}
                    className="absolute rounded-full blur-[1px] pointer-events-none z-0 bg-gradient-to-br from-primary/40 to-secondary/40"
                    style={{
                        left: `${Math.random() * 100}%`,
                        top: `${Math.random() * 100}%`,
                        width: `${6 + Math.random() * 10}px`,
                        height: `${6 + Math.random() * 10}px`,
                    }}
                />
            ))}

            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="text-center px-4 relative z-10 max-w-5xl"
            >
                {/* Logo */}
                <motion.div variants={itemVariants} className="mb-8 flex justify-center">
                    <div className="relative">
                        <motion.div
                            animate={{ scale: [1, 1.1, 1], opacity: [0.5, 0.8, 0.5] }}
                            transition={{ duration: 4, repeat: Infinity }}
                            className="absolute inset-0 bg-primary/20 blur-3xl rounded-full"
                        />
                        <CanteenRushLogo size={140} animated={true} />
                    </div>
                </motion.div>

                <motion.div variants={itemVariants} className="mb-6">
                    <div className="inline-flex items-center gap-3 px-6 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md shadow-xl group">
                        <Sparkles size={18} className="text-secondary animate-pulse" />
                        <span className="text-xs sm:text-sm font-black uppercase tracking-[0.3em] text-gray-300">Campus Innovation 2026</span>
                        <div className="w-1 h-1 bg-white/20 rounded-full" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-primary">v2.0 Beta</span>
                    </div>
                </motion.div>

                <motion.h1
                    variants={itemVariants}
                    className="text-6xl sm:text-8xl md:text-9xl mb-8 font-black tracking-tighter leading-[0.85] text-transparent bg-clip-text bg-gradient-to-b from-white via-white to-white/40"
                    style={{
                        transform: `translate(${mousePosition.x * 0.5}px, ${mousePosition.y * 0.5}px)`
                    }}
                >
                    CANTEEN<br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-primary bg-[length:200%_auto] animate-gradient-slow font-black">RUSH AI</span>
                </motion.h1>

                <motion.p
                    variants={itemVariants}
                    className="text-gray-400 text-lg sm:text-xl md:text-2xl max-w-3xl mx-auto px-4 mb-12 font-bold tracking-tight leading-relaxed"
                >
                    Predictive queue management and seamless coordination layer for the modern, high-speed campus lifestyle.
                </motion.p>

                {/* Feature Pills */}
                <motion.div
                    variants={itemVariants}
                    className="flex gap-4 justify-center flex-wrap mb-16"
                >
                    {[
                        { icon: Zap, text: 'Neural Predictions', color: 'text-primary' },
                        { icon: Clock, text: 'Instant Sync', color: 'text-secondary' },
                        { icon: Utensils, text: 'Zero Wait Time', color: 'text-success' }
                    ].map((feature, i) => (
                        <motion.div
                            key={i}
                            whileHover={{ scale: 1.05, y: -5, backgroundColor: 'rgba(255,255,255,0.08)' }}
                            className="px-6 py-3 bg-white/5 border border-white/10 rounded-2xl flex items-center gap-3 text-sm font-black uppercase tracking-widest transition-all shadow-lg"
                        >
                            <feature.icon size={18} className={feature.color} />
                            {feature.text}
                        </motion.div>
                    ))}
                </motion.div>

                <motion.div
                    variants={containerVariants}
                    className="flex flex-col sm:flex-row gap-8 justify-center w-full max-w-4xl mx-auto"
                >
                    {/* Student Card */}
                    <motion.div
                        variants={itemVariants}
                        whileHover={{ y: -15 }}
                        className="glass p-10 cursor-pointer flex-1 flex flex-col gap-8 relative overflow-hidden group border-secondary/20 hover:border-secondary/50 transition-all duration-500 shadow-2xl shadow-secondary/5"
                        onClick={() => navigate('/login')}
                    >
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-secondary to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                        <div className="bg-secondary/20 w-16 h-16 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-500 shadow-inner">
                            <GraduationCap size={36} className="text-secondary" />
                        </div>
                        <div className="text-left">
                            <h2 className="text-3xl font-black mb-3 tracking-tighter">Student Portal</h2>
                            <p className="text-gray-400 font-bold leading-relaxed">Early orders, AI-driven wait timers, and effortless pickups.</p>
                        </div>
                        <div className="mt-auto flex items-center gap-3 text-secondary font-black uppercase tracking-widest text-xs group-hover:gap-5 transition-all">
                            Enter Now <ArrowRight size={20} />
                        </div>
                    </motion.div>

                    {/* Vendor Card */}
                    <motion.div
                        variants={itemVariants}
                        whileHover={{ y: -15 }}
                        className="glass p-10 cursor-pointer flex-1 flex flex-col gap-8 relative overflow-hidden group border-primary/20 hover:border-primary/50 transition-all duration-500 shadow-2xl shadow-primary/5"
                        onClick={() => navigate('/vendor-select')}
                    >
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                        <div className="bg-primary/20 w-16 h-16 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-500 shadow-inner">
                            <Utensils size={36} className="text-primary" />
                        </div>
                        <div className="text-left">
                            <h2 className="text-3xl font-black mb-3 tracking-tighter">Vendor Hub</h2>
                            <p className="text-gray-400 font-bold leading-relaxed">Manage live kitchen workflows and optimize prep speed.</p>
                        </div>
                        <div className="mt-auto flex items-center gap-3 text-primary font-black uppercase tracking-widest text-xs group-hover:gap-5 transition-all">
                            Access Dashboard <ArrowRight size={20} />
                        </div>
                    </motion.div>
                </motion.div>
            </motion.div>
        </div>
    );
}
