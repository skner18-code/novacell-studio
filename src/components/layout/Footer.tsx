import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full px-6 py-4 border-t border-white/5 bg-[#060914]/90 backdrop-blur-xl relative z-20 shrink-0 text-center">
      <p className="text-[11px] text-slate-500 font-mono tracking-wide">
        © {new Date().getFullYear()} NovaCell Studio. Plataforma creada por AI.com y scaner.com.IA.org.
      </p>
    </footer>
  );
};
