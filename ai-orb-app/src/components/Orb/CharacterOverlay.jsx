import React from 'react';

const CharacterOverlay = ({ isSpeaking }) => {
    return (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
            <div className={`relative w-32 h-32 transition-transform duration-500 ease-in-out ${isSpeaking ? 'scale-110' : 'animate-float'}`}>
                {/* Placeholder for 3D Character */}
                {/* Using a simple geometric suggestion of a face/bot */}
                <div className="w-full h-full bg-gradient-to-b from-blue-300 to-blue-600 rounded-full opacity-80 shadow-lg flex items-center justify-center border-2 border-white/30 backdrop-blur-sm">
                    <span className="text-4xl text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]">
                        AI
                    </span>
                </div>

                {/* Glow effect under character */}
                <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-20 h-4 bg-blue-500 blur-xl opacity-50"></div>
            </div>

            {/* Optional: Add custom floating animation in CSS if Tailwind's isn't enough */}
            <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
      `}</style>
        </div>
    );
};

export default CharacterOverlay;
