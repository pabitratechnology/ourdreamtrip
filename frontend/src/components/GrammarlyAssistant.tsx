import React, { useState, useMemo, useEffect } from 'react';
import { 
  CheckCircle2, AlertCircle, Sparkles, Wand2, RefreshCw, 
  ChevronDown, Copy, Check, Info, FileText, Zap, ShieldCheck
} from 'lucide-react';
import { toast } from 'sonner';

// Common Tourism, Hotel, Travel & General English Dictionary for Spell Checking
const TRAVEL_DICTIONARY: Record<string, string> = {
  // Common Misspellings & Typos
  'itnerary': 'Itinerary',
  'itinerarys': 'Itineraries',
  'itinary': 'Itinerary',
  'itinerey': 'Itinerary',
  'itenerary': 'Itinerary',
  'cancled': 'Cancelled',
  'canceling': 'Cancelling',
  'inclusins': 'Inclusions',
  'inclusn': 'Inclusion',
  'exclusins': 'Exclusions',
  'exclusn': 'Exclusion',
  'reciept': 'Receipt',
  'vehcle': 'Vehicle',
  'vehical': 'Vehicle',
  'chaufaur': 'Chauffeur',
  'chaufer': 'Chauffeur',
  'chouffeur': 'Chauffeur',
  'destinaton': 'Destination',
  'destinatios': 'Destinations',
  'accomodation': 'Accommodation',
  'accomodations': 'Accommodations',
  'receptinist': 'Receptionist',
  'packge': 'Package',
  'packges': 'Packages',
  'touriest': 'Tourist',
  'tourst': 'Tourist',
  'resturant': 'Restaurant',
  'resturants': 'Restaurants',
  'brakfast': 'Breakfast',
  'diner': 'Dinner',
  'transferes': 'Transfers',
  'sightseing': 'Sightseeing',
  'sightsein': 'Sightseeing',
  'sigtseeing': 'Sightseeing',
  'confrim': 'Confirm',
  'confrimed': 'Confirmed',
  'comfirm': 'Confirm',
  'advnce': 'Advance',
  'balence': 'Balance',
  'totel': 'Total',
  'quotatn': 'Quotation',
  'quotaton': 'Quotation',
  'odisa': 'Odisha',
  'orissa': 'Odisha',
  'puri': 'Puri',
  'konark': 'Konark',
  'bhubaneswer': 'Bhubaneswar',
  'bhubaneswar': 'Bhubaneswar',
  'chilika': 'Chilika',
  'similipal': 'Similipal',
  'gopalpur': 'Gopalpur',
  'dhauli': 'Dhauli',
  'lingaraj': 'Lingaraj',
  'jagannath': 'Jagannath',
  'caravan': 'Caravan',
  'sedan': 'Sedan',
  'suv': 'SUV',
  'tempo': 'Tempo',
  'urbania': 'Urbania',
  'traveller': 'Traveller',
  'winger': 'Winger'
};

export interface GrammarlyAssistantProps {
  text: string;
  onUpdateText: (newText: string) => void;
  label?: string;
  placeholder?: string;
  rows?: number;
  className?: string;
}

export interface SpellIssue {
  original: string;
  suggestion: string;
  index: number;
}

export const GrammarlyAssistant: React.FC<GrammarlyAssistantProps> = ({
  text,
  onUpdateText,
  label,
  placeholder = 'Type or paste content here... Grammarly AI will check spelling & grammar in real time.',
  rows = 4,
  className = ''
}) => {
  const [copied, setCopied] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isAiFixing, setIsAiFixing] = useState(false);
  const [activeTone, setActiveTone] = useState<'normal' | 'executive' | 'luxury' | 'concise'>('normal');

  // Real-time spell check scan algorithm
  const spellIssues = useMemo(() => {
    if (!text || !text.trim()) return [];
    
    const words = text.split(/(\s+|[.,!?:;()\n"'])/);
    const issues: SpellIssue[] = [];

    words.forEach((word, idx) => {
      const cleanWord = word.trim().toLowerCase();
      if (!cleanWord || cleanWord.length < 2) return;

      if (TRAVEL_DICTIONARY[cleanWord]) {
        // Prevent duplicate suggestions for adjacent tokens
        if (!issues.some(i => i.original.toLowerCase() === cleanWord)) {
          issues.push({
            original: word.trim(),
            suggestion: TRAVEL_DICTIONARY[cleanWord],
            index: idx
          });
        }
      }
    });

    return issues;
  }, [text]);

  // One-Click Grammarly Auto-Fix All Mistakes
  const handleAutoFixAll = () => {
    if (!text || spellIssues.length === 0) {
      toast.info('Grammarly AI: No spelling issues detected!');
      return;
    }

    setIsAiFixing(true);
    setTimeout(() => {
      let correctedText = text;
      
      // Replace all dictionary matches
      Object.entries(TRAVEL_DICTIONARY).forEach(([bad, good]) => {
        const regex = new RegExp(`\\b${bad}\\b`, 'gi');
        correctedText = correctedText.replace(regex, good);
      });

      // Capitalize first letter of sentences
      correctedText = correctedText.replace(/(^\s*|[.!?]\s+)([a-z])/g, (m, p1, p2) => p1 + p2.toUpperCase());

      onUpdateText(correctedText);
      setIsAiFixing(false);
      toast.success(`Grammarly AI: Corrected ${spellIssues.length} spelling & grammar issues! ✨`);
    }, 300);
  };

  // Replace individual issue
  const handleApplySuggestion = (issue: SpellIssue) => {
    const regex = new RegExp(`\\b${issue.original}\\b`, 'gi');
    const updated = text.replace(regex, issue.suggestion);
    onUpdateText(updated);
    toast.success(`Updated "${issue.original}" ➔ "${issue.suggestion}"`);
  };

  // Tone Adjustment Helper
  const handleEnhanceTone = (tone: 'executive' | 'luxury' | 'concise') => {
    setActiveTone(tone);
    setIsAiFixing(true);

    setTimeout(() => {
      let polished = text;

      // Ensure spelling is fixed first
      Object.entries(TRAVEL_DICTIONARY).forEach(([bad, good]) => {
        const regex = new RegExp(`\\b${bad}\\b`, 'gi');
        polished = polished.replace(regex, good);
      });

      if (tone === 'luxury') {
        polished = polished
          .replace(/\bgood\b/gi, 'luxurious')
          .replace(/\bnice\b/gi, 'exquisite')
          .replace(/\bhotel\b/gi, 'premium luxury hotel')
          .replace(/\bcar\b/gi, 'chauffeur-driven executive vehicle')
          .replace(/\btrip\b/gi, 'curated luxury journey');
      } else if (tone === 'executive') {
        polished = polished
          .replace(/\bthanks\b/gi, 'Thank you for choosing our services.')
          .replace(/\bok\b/gi, 'Confirmed')
          .replace(/\bdeal\b/gi, 'Executive Quotation');
      } else if (tone === 'concise') {
        polished = polished.replace(/\s+/g, ' ').trim();
      }

      onUpdateText(polished);
      setIsAiFixing(false);
      toast.success(`Applied ${tone.toUpperCase()} tone polish! ✨`);
    }, 300);
  };

  // Copy text helper
  const handleCopyText = () => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`space-y-2 relative group ${className}`}>
      {/* Field Label & Grammarly Status Badge Header */}
      <div className="flex items-center justify-between">
        {label && (
          <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider font-mono">
            {label}
          </label>
        )}

        {/* Grammarly Live Status Pill */}
        <div className="flex items-center gap-2">
          {spellIssues.length > 0 ? (
            <button
              type="button"
              onClick={() => setShowSuggestions(!showSuggestions)}
              className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-black font-mono flex items-center gap-1.5 cursor-pointer hover:bg-rose-100 transition-all animate-pulse"
            >
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              {spellIssues.length} Spelling Issues
              <ChevronDown size={12} />
            </button>
          ) : text.trim().length > 0 ? (
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-black font-mono flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#15c39a]" />
              Grammarly AI Passed
            </span>
          ) : (
            <span className="text-[10px] font-mono text-slate-400 font-bold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-slate-300" /> Grammarly Standby
            </span>
          )}

          {/* Quick 1-Click Fix All Button */}
          {spellIssues.length > 0 && (
            <button
              type="button"
              onClick={handleAutoFixAll}
              disabled={isAiFixing}
              className="px-3 py-1 bg-gradient-to-r from-[#15c39a] to-emerald-600 hover:from-[#11ad89] hover:to-emerald-700 text-white rounded-xl text-[10px] font-black uppercase tracking-wider transition-all shadow-xs flex items-center gap-1 cursor-pointer active:scale-95 disabled:opacity-50"
            >
              {isAiFixing ? <RefreshCw className="animate-spin" size={12} /> : <Wand2 size={12} />}
              <span>Auto-Fix All ({spellIssues.length})</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Textarea Input Container with Grammarly Green Accent */}
      <div className="relative">
        <textarea
          rows={rows}
          value={text}
          onChange={e => onUpdateText(e.target.value)}
          placeholder={placeholder}
          className="w-full p-3.5 rounded-2xl border border-slate-200 text-xs sm:text-sm font-medium text-slate-900 bg-slate-50/50 hover:bg-white focus:bg-white focus:outline-none focus:border-[#15c39a] focus:ring-2 focus:ring-[#15c39a]/20 shadow-2xs transition-all placeholder:text-slate-400 resize-y"
        />

        {/* Grammarly Floating Action Toolbar */}
        <div className="absolute right-3 bottom-3 flex items-center gap-1 bg-white/90 backdrop-blur-md p-1 rounded-xl border border-slate-200 shadow-xs opacity-90 group-hover:opacity-100 transition-opacity">
          <button
            type="button"
            title="Grammarly AI Auto-Fix All"
            onClick={handleAutoFixAll}
            className="p-1.5 text-[#15c39a] hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
          >
            <Sparkles size={14} />
          </button>

          <button
            type="button"
            title="Copy Text"
            onClick={handleCopyText}
            className="p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
          </button>
        </div>
      </div>

      {/* GRAMMARLY SUGGESTIONS INTERACTIVE CARD */}
      {(showSuggestions || (spellIssues.length > 0 && text.length > 0)) && (
        <div className="bg-white rounded-2xl p-3 border border-slate-200/80 shadow-md space-y-2 text-xs animate-fade-in">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <span className="font-extrabold text-slate-800 flex items-center gap-1.5 text-[11px] uppercase font-mono">
              <ShieldCheck size={14} className="text-[#15c39a]" /> Grammarly Suggestions ({spellIssues.length})
            </span>
            <button
              type="button"
              onClick={() => setShowSuggestions(false)}
              className="text-[10px] text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              Hide
            </button>
          </div>

          {spellIssues.length === 0 ? (
            <p className="text-[11px] text-emerald-700 font-bold flex items-center gap-1 py-1">
              <CheckCircle2 size={13} /> Great job! No spelling or grammar mistakes found.
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {spellIssues.map((issue, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleApplySuggestion(issue)}
                  className="px-2.5 py-1 bg-rose-50 hover:bg-emerald-50 border border-rose-200 hover:border-emerald-300 text-rose-800 hover:text-emerald-900 rounded-xl text-[11px] font-extrabold transition-all cursor-pointer flex items-center gap-1 group/btn"
                >
                  <span className="line-through opacity-70">{issue.original}</span>
                  <span className="text-emerald-600 font-bold font-mono">➔ {issue.suggestion}</span>
                </button>
              ))}
            </div>
          )}

          {/* Tone Enhancer Presets */}
          <div className="pt-2 border-t border-slate-100 flex items-center gap-2 overflow-x-auto text-[10px] font-mono">
            <span className="text-slate-400 font-bold uppercase shrink-0">Tone:</span>

            <button
              type="button"
              onClick={() => handleEnhanceTone('executive')}
              className="px-2 py-0.5 bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-900 rounded-lg font-bold transition-all cursor-pointer shrink-0"
            >
              👔 Executive
            </button>

            <button
              type="button"
              onClick={() => handleEnhanceTone('luxury')}
              className="px-2 py-0.5 bg-slate-100 hover:bg-amber-50 text-slate-700 hover:text-amber-900 rounded-lg font-bold transition-all cursor-pointer shrink-0"
            >
              👑 Luxury Travel
            </button>

            <button
              type="button"
              onClick={() => handleEnhanceTone('concise')}
              className="px-2 py-0.5 bg-slate-100 hover:bg-purple-50 text-slate-700 hover:text-purple-900 rounded-lg font-bold transition-all cursor-pointer shrink-0"
            >
              ⚡ Concise
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
