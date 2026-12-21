import React, { useState } from 'react';
import { Sparkles, Wand2, X, Check, Copy, ShieldCheck, Zap } from 'lucide-react';
import { GrammarlyAssistant } from './GrammarlyAssistant';

export const GrammarlyFloatingWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [sampleText, setSampleText] = useState('');

  return (
    <>
      {/* Floating Launcher Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        title="Open Grammarly AI Spell & Grammar Checker"
        className="fixed bottom-6 right-6 z-40 px-4 py-3 bg-gradient-to-r from-[#15c39a] via-emerald-600 to-teal-700 hover:from-[#11ad89] hover:to-teal-800 text-white rounded-full shadow-2xl transition-all duration-300 flex items-center gap-2 cursor-pointer hover:scale-105 active:scale-95 border border-emerald-400/40"
      >
        <Sparkles size={18} className="animate-spin" style={{ animationDuration: '4s' }} />
        <span className="text-xs font-black uppercase tracking-wider font-mono hidden sm:inline">
          Grammarly AI
        </span>
      </button>

      {/* Floating Modal Window */}
      {isOpen && (
        <div className="fixed bottom-20 right-6 z-50 w-96 max-w-[calc(100vw-3rem)] bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-slate-200/90 p-5 space-y-4 animate-fade-in text-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#15c39a]" />
              <h3 className="text-sm font-black text-blue-950 flex items-center gap-1.5">
                <ShieldCheck size={16} className="text-[#15c39a]" /> Grammarly AI Assistant
              </h3>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 flex items-center justify-center text-xs font-bold cursor-pointer"
            >
              ✕
            </button>
          </div>

          <GrammarlyAssistant
            text={sampleText}
            onUpdateText={setSampleText}
            label="Instant AI Text & Spell Checker"
            placeholder="Type or paste any customer message, quotation notes, or itinerary text to scan for typos and grammar mistakes..."
            rows={5}
          />

          <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono pt-1">
            <span>Powered by Grammarly AI Algorithm</span>
            <button
              onClick={() => setSampleText('')}
              className="text-rose-600 hover:text-rose-700 font-bold cursor-pointer"
            >
              Clear Text
            </button>
          </div>
        </div>
      )}
    </>
  );
};
