import React from 'react';
import { motion } from 'framer-motion';

export default function CanteenRushLogo({ size = 80, animated = true }) {
    const LogoContent = (
        <svg
            width={size}
            height={size}
            viewBox="0 0 100 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="overflow-visible"
        >
            <defs>
                <linearGradient id="foodGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#8b5cf6" />
                    <stop offset="100%" stopColor="#06b6d4" />
                </linearGradient>
            </defs>

            {/* Serving Cloche (Cover) */}
            <path
                d="M 20 65 Q 20 25 50 25 Q 80 25 80 65"
                stroke="url(#foodGradient)"
                strokeWidth="6"
                strokeLinecap="round"
                fill="none"
                opacity="0.8"
            />

            {/* Cloche Handle */}
            <circle cx="50" cy="22" r="4" fill="url(#foodGradient)" />

            {/* Serving Plate */}
            <path
                d="M 15 65 L 85 65 Q 85 75 50 75 Q 15 75 15 65 Z"
                fill="url(#foodGradient)"
                opacity="0.3"
            />
            <path
                d="M 10 65 L 90 65"
                stroke="url(#foodGradient)"
                strokeWidth="4"
                strokeLinecap="round"
            />

            {/* Steam Lines */}
            <motion.path
                animate={animated ? {
                    y: [0, -10, 0],
                    opacity: [0.2, 0.6, 0.2]
                } : {}}
                transition={{ duration: 2, repeat: Infinity, delay: 0 }}
                d="M 40 18 Q 40 10 45 10"
                stroke="#fff"
                strokeWidth="2"
                strokeLinecap="round"
                opacity="0.4"
            />
            <motion.path
                animate={animated ? {
                    y: [0, -12, 0],
                    opacity: [0.2, 0.6, 0.2]
                } : {}}
                transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
                d="M 50 15 Q 50 5 55 5"
                stroke="#fff"
                strokeWidth="2"
                strokeLinecap="round"
                opacity="0.4"
            />
            <motion.path
                animate={animated ? {
                    y: [0, -10, 0],
                    opacity: [0.2, 0.6, 0.2]
                } : {}}
                transition={{ duration: 2, repeat: Infinity, delay: 1 }}
                d="M 60 18 Q 60 10 65 10"
                stroke="#fff"
                strokeWidth="2"
                strokeLinecap="round"
                opacity="0.4"
            />

            {/* Fork and Knife */}
            <path
                d="M 35 85 L 35 95 M 32 85 L 32 90 M 38 85 L 38 90"
                stroke="#06b6d4"
                strokeWidth="2"
                strokeLinecap="round"
                opacity="0.6"
            />
            <path
                d="M 65 85 L 65 95 M 68 85 Q 68 80 62 80 L 62 85 Z"
                fill="#8b5cf6"
                opacity="0.6"
            />
        </svg>
    );

    if (animated) {
        return (
            <motion.div
                initial={{ scale: 0, rotate: -20 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{
                    type: "spring",
                    stiffness: 260,
                    damping: 20,
                    delay: 0.2
                }}
                className="inline-block"
                style={{
                    filter: 'drop-shadow(0 10px 25px rgba(139, 92, 246, 0.4))'
                }}
            >
                {LogoContent}
            </motion.div>
        );
    }

    return <div className="inline-block">{LogoContent}</div>;
}
