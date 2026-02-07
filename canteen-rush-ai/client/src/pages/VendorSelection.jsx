import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChefHat, ArrowRight, Store } from 'lucide-react';

export default function VendorSelection() {
    const navigate = useNavigate();
    const [vendors, setVendors] = useState([]);

    useEffect(() => {
        fetch('http://localhost:3000/api/vendors')
            .then(res => res.json())
            .then(data => setVendors(data));
    }, []);

    return (
        <div className="container-pad min-h-screen flex flex-col items-center justify-center">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center mb-12"
            >
                <div className="inline-flex p-4 bg-primary/20 rounded-3xl mb-6">
                    <ChefHat size={48} className="text-primary" />
                </div>
                <h1 className="text-5xl font-black tracking-tighter mb-4">Kitchen Portals</h1>
                <p className="text-gray-400 font-bold max-w-md mx-auto">Select your stall to access the live kitchen management dashboard.</p>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full max-w-4xl">
                {vendors.map((vendor, i) => (
                    <motion.div
                        key={vendor.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.1 }}
                        whileHover={{ y: -10, scale: 1.02 }}
                        onClick={() => navigate(`/vendor/${vendor.id}`)}
                        className="glass p-8 cursor-pointer group border-primary/20 hover:border-primary transition-all duration-500 flex items-center gap-6"
                    >
                        <div className="w-20 h-20 rounded-2xl overflow-hidden relative grayscale group-hover:grayscale-0 transition-all duration-500">
                            <img src={vendor.image} alt={vendor.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1">
                            <h2 className="text-2xl font-black mb-1">{vendor.name}</h2>
                            <p className="text-gray-500 text-sm font-bold uppercase tracking-widest">{vendor.cuisine}</p>
                        </div>
                        <div className="p-3 rounded-full bg-white/5 group-hover:bg-primary/20 group-hover:text-primary transition-all">
                            <ArrowRight size={24} />
                        </div>
                    </motion.div>
                ))}
            </div>

            <button
                onClick={() => navigate('/')}
                className="mt-12 text-gray-500 hover:text-white transition-colors flex items-center gap-2 font-bold"
            >
                <Store size={18} /> Back to Entry
            </button>
        </div>
    );
}
