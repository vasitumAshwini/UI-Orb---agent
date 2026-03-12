import React, { useRef, useEffect } from 'react';
import Scene from './Scene';
import CharacterOverlay from './CharacterOverlay';
import { useAudioAnalysis } from '../../hooks/useAudioAnalysis';
import gsap from 'gsap';

const OrbContainer = () => {
    const containerRef = useRef(null);
    const { initAudio, isSpeaking, getAverageVolume, getFrequencyData } = useAudioAnalysis();

    // Mock analyserData object to pass to Scene if needed, 
    // or pass the hook result directly. 
    // Scene needs { getAverageVolume }
    const analyserData = { getAverageVolume };

    useEffect(() => {
        // Handle Breathing Animation via GSAP
        if (!containerRef.current) return;

        let breatheTween;

        if (!isSpeaking) {
            // Idle Mode: Breathe
            breatheTween = gsap.to(containerRef.current, {
                scale: 1.05,
                duration: 2, // 4 seconds cycle (2 in, 2 out)
                yoyo: true,
                repeat: -1,
                ease: "sine.inOut"
            });
        } else {
            // Active Mode: Stop breathing, return to scale 1
            gsap.to(containerRef.current, {
                scale: 1.0,
                duration: 0.5,
                ease: "power2.out",
                overwrite: true // Overwrite breathing tween
            });
        }

        return () => {
            if (breatheTween) breatheTween.kill();
        };
    }, [isSpeaking]);

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-black relative overflow-hidden">

            {/* Background ambience */}
            <div className="absolute inset-0 bg-radial-gradient from-blue-900/20 to-black z-0"></div>

            {/* Start Audio Button (user gesture required) */}
            <button
                onClick={initAudio}
                className="absolute top-10 z-50 px-6 py-2 bg-blue-600/20 border border-blue-500/50 rounded-full text-blue-200 hover:bg-blue-600/40 transition-all backdrop-blur-md"
            >
                Initialize Audio System
            </button>

            {/* ORB WRAPPER */}
            <div
                ref={containerRef}
                className="relative w-[300px] h-[300px] rounded-full z-10"
                style={{
                    boxShadow: `0 0 60px ${isSpeaking ? 'rgba(60, 100, 255, 0.6)' : 'rgba(30, 60, 150, 0.3)'}`, // Dynamic Glow
                    transition: 'box-shadow 0.5s ease-out'
                }}
            >
                {/* Masking container for "overflow: hidden" effect on the shader content */}
                <div className="w-full h-full rounded-full overflow-hidden relative border border-blue-500/30">
                    {/* 3D Scene Background */}
                    <div className="absolute inset-0 z-0">
                        <Scene analyserData={analyserData} />
                    </div>

                    {/* Character Overlay */}
                    <CharacterOverlay isSpeaking={isSpeaking} />

                    {/* Optional Overlay Gradient for depth */}
                    <div className="absolute inset-0 bg-radial-gradient-overlay pointer-events-none"></div>
                </div>
            </div>

            {/* Status Text */}
            <div className="mt-8 text-blue-300/60 font-mono text-sm tracking-widest z-10">
                STATUS: {isSpeaking ? "ACTIVE Listening..." : "IDLE - Standby"}
            </div>

        </div>
    );
};

export default OrbContainer;
