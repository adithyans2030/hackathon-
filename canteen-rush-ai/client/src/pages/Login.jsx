import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Mail, Lock, GraduationCap, ArrowRight, Sparkles } from 'lucide-react';
import CanteenRushLogo from '../components/CanteenRushLogo';

export default function Login() {
    const navigate = useNavigate();
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        studentId: '',
        password: ''
    });
    const [errors, setErrors] = useState({});

    const handleSubmit = (e) => {
        e.preventDefault();
        const newErrors = {};

        if (!isLogin && !formData.name) newErrors.name = 'Name is required';
        if (!formData.email) newErrors.email = 'Email is required';
        if (!isLogin && !formData.studentId) newErrors.studentId = 'Student ID is required';
        if (!formData.password) newErrors.password = 'Password is required';

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        // Store user data in localStorage (for demo)
        if (!isLogin) {
            const users = JSON.parse(localStorage.getItem('canteenUsers') || '[]');
            users.push({
                name: formData.name,
                email: formData.email,
                studentId: formData.studentId,
                password: formData.password
            });
            localStorage.setItem('canteenUsers', JSON.stringify(users));
        }

        // Set current user
        localStorage.setItem('currentUser', JSON.stringify({
            name: formData.name || formData.email.split('@')[0],
            email: formData.email,
            studentId: formData.studentId || 'GUEST'
        }));

        navigate('/student');
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setErrors({ ...errors, [e.target.name]: '' });
    };

    const toggleMode = () => {
        setIsLogin(!isLogin);
        setErrors({});
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 sm:p-8 relative overflow-hidden">
            {/* Animated Background Orbs */}
            <motion.div
                animate={{
                    scale: [1, 1.2, 1],
                    x: [0, 50, 0],
                    y: [0, -30, 0]
                }}
                transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-[10%] left-[10%] w-[300px] sm:w-[500px] h-[300px] sm:h-[500px] bg-primary/20 rounded-full blur-[80px] z-0"
            />
            <motion.div
                animate={{
                    scale: [1, 1.3, 1],
                    x: [0, -40, 0],
                    y: [0, 40, 0]
                }}
                transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                className="absolute bottom-[10%] right-[10%] w-[400px] sm:w-[600px] h-[400px] sm:h-[600px] bg-secondary/20 rounded-full blur-[80px] z-0"
            />

            {/* Login/Register Card */}
            <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="glass w-full max-w-[480px] p-6 sm:p-10 relative z-10"
            >
                {/* Header with Logo */}
                <div className="flex justify-center mb-6">
                    <CanteenRushLogo size={100} animated={true} />
                </div>

                <h2 className="text-2xl sm:text-3xl font-black text-center mb-2 tracking-tight">
                    {isLogin ? 'Welcome Back' : 'Join Canteen Rush'}
                </h2>
                <p className="text-gray-400 text-center mb-8 text-sm sm:text-base">
                    {isLogin ? 'Sign in to pre-order your meals' : 'Create your account to get started'}
                </p>

                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                    <AnimatePresence mode="wait">
                        {!isLogin && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.3 }}
                                className="relative overflow-hidden"
                            >
                                <User size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                                <input
                                    type="text"
                                    name="name"
                                    placeholder="Full Name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    className={`input-field pl-12 ${errors.name ? 'border-accent' : ''}`}
                                />
                                {errors.name && <span className="text-accent text-xs mt-1 absolute left-1">{errors.name}</span>}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div className="relative">
                        <Mail size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                        <input
                            type="email"
                            name="email"
                            placeholder="Email Address"
                            value={formData.email}
                            onChange={handleChange}
                            className={`input-field pl-12 ${errors.email ? 'border-accent' : ''}`}
                        />
                        {errors.email && <span className="text-accent text-xs mt-1 block">{errors.email}</span>}
                    </div>

                    <AnimatePresence mode="wait">
                        {!isLogin && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.3 }}
                                className="relative overflow-hidden"
                            >
                                <GraduationCap size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                                <input
                                    type="text"
                                    name="studentId"
                                    placeholder="Student ID"
                                    value={formData.studentId}
                                    onChange={handleChange}
                                    className={`input-field pl-12 ${errors.studentId ? 'border-accent' : ''}`}
                                />
                                {errors.studentId && <span className="text-accent text-xs mt-1 block">{errors.studentId}</span>}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div className="relative">
                        <Lock size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                        <input
                            type="password"
                            name="password"
                            placeholder="Password"
                            value={formData.password}
                            onChange={handleChange}
                            className={`input-field pl-12 ${errors.password ? 'border-accent' : ''}`}
                        />
                        {errors.password && <span className="text-accent text-xs mt-1 block">{errors.password}</span>}
                    </div>

                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        type="submit"
                        className="btn-primary flex items-center justify-center gap-2 text-lg mt-4"
                    >
                        {isLogin ? 'Sign In' : 'Create Account'}
                        <ArrowRight size={20} />
                    </motion.button>
                </form>

                <div className="text-center mt-6">
                    <span className="text-gray-400">
                        {isLogin ? "Don't have an account?" : "Already have an account?"}
                    </span>
                    <button
                        onClick={toggleMode}
                        className="text-primary hover:underline ml-2 font-bold transition-all"
                    >
                        {isLogin ? 'Sign Up' : 'Sign In'}
                    </button>
                </div>

                {/* Vendor Access Link */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="mt-8 p-4 bg-primary/10 rounded-xl border border-primary/20 text-center"
                >
                    <p className="text-sm text-gray-400 mb-1">Are you a vendor?</p>
                    <button
                        onClick={() => navigate('/vendor-select')}
                        className="text-primary font-bold hover:scale-105 transition-transform"
                    >
                        Access Vendor Hub →
                    </button>
                </motion.div>
            </motion.div>
        </div>
    );
}
