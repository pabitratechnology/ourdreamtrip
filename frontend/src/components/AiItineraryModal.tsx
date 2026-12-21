import React, { useState, useEffect } from 'react';
import {
  Sparkles, Wand2, RefreshCw, X, Calendar, Clock,
  CheckCircle2, Layers, Check, BedDouble, Utensils
} from 'lucide-react';
import { toast } from 'sonner';

export interface AiItineraryDay {
  date?: string;
  title: string;
  pickupTime: string;
  dropTime: string;
  description: string;
  stay: string;
  meals: string;
}

export interface AiItineraryResult {
  title: string;
  durationDays: number;
  mode: 'full_package' | 'day_wise';
  itinerary: AiItineraryDay[];
  inclusions?: string[];
  exclusions?: string[];
  aiEngineUsed?: string;
}

export interface AiItineraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  pickupDatePart?: string;
  currentDurationDays?: number;
  initialMode?: 'full_package' | 'day_wise';
  initialDayNumber?: number;
  onApplyItinerary: (
    result: AiItineraryResult,
    saveAsPreset: boolean
  ) => void | Promise<void>;
}

const QUICK_PROMPT_PRESETS = [
  {
    label: '🏛️ Golden Triangle (4D/3N)',
    prompt: '4 Days Golden Triangle Tour: Bhubaneswar ancient heritage temples (Lingaraj, Mukteswar, Dhauli), holy Puri Jagannath Temple darshan, and UNESCO Konark Sun Temple with Marine Drive beach cruise.',
    duration: 4,
    style: 'family' as const
  },
  {
    label: '🛕 Sacred Puri & Konark (3D/2N)',
    prompt: '3 Days Spiritual Tour: Sacred Lord Jagannath Temple VIP Darshan, Pipli applique village, Chandrabhaga beach sunrise, and Konark Sun Temple.',
    duration: 3,
    style: 'spiritual' as const
  },
  {
    label: '🐬 Chilika Dolphin Cruise (4D/3N)',
    prompt: '4 Days Coastal Tour: Bhubaneswar arrival, Puri beach, Konark Sun Temple, and full day Satapada Chilika Lake boating safari for Irrawaddy dolphins and Sea Mouth.',
    duration: 4,
    style: 'family' as const
  },
  {
    label: '🌲 Daringbadi Nature Hill (5D/4N)',
    prompt: '5 Days Daringbadi Hill Station Tour: Ascend to Kashmir of Odisha, explore pine forests, Midubanda waterfall, coffee plantations, and relax at Gopalpur-on-sea beach.',
    duration: 5,
    style: 'nature' as const
  },
  {
    label: '🐅 Similipal Wildlife Safari (4D/3N)',
    prompt: '4 Days Similipal Biosphere Reserve: 4x4 jungle jeep safari, Barehipani and Joranda waterfalls, elephant and tiger tracking, and indigenous tribal heritage.',
    duration: 4,
    style: 'nature' as const
  },
  {
    label: '👑 Royal Executive Luxury (5D/4N)',
    prompt: '5 Days Ultra-Luxury Odyssey: Premier chauffeur-driven tour of Bhubaneswar, Puri luxury seaside resorts, Konark, and private catamaran cruise on Chilika Lake.',
    duration: 5,
    style: 'luxury' as const
  }
];

export const AiItineraryModal: React.FC<AiItineraryModalProps> = ({
  isOpen,
  onClose,
  pickupDatePart = '',
  currentDurationDays = 3,
  initialMode = 'full_package',
  initialDayNumber = 1,
  onApplyItinerary
}) => {
  const [mode, setMode] = useState<'full_package' | 'day_wise'>(initialMode);
  const [prompt, setPrompt] = useState('');
  const [durationDays, setDurationDays] = useState(currentDurationDays || 3);
  const [targetDayNumber, setTargetDayNumber] = useState(initialDayNumber || 1);
  const [tourStyle, setTourStyle] = useState<'luxury' | 'family' | 'spiritual' | 'nature' | 'corporate'>('family');
  const [isGenerating, setIsGenerating] = useState(false);
  const [saveAsPreset, setSaveAsPreset] = useState(false);
  const [generatedResult, setGeneratedResult] = useState<AiItineraryResult | null>(null);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setTargetDayNumber(initialDayNumber);
      if (initialMode === 'day_wise') {
        setPrompt(`Day ${initialDayNumber}: `);
      }
    }
  }, [isOpen, initialMode, initialDayNumber]);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error('Please enter a tour prompt or click one of the quick suggestions below.');
      return;
    }

    setIsGenerating(true);
    try {
      const token = localStorage.getItem('auth_token') || localStorage.getItem('token');
      const res = await fetch('/api/admin/quotations/ai-itinerary', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          prompt: prompt.trim(),
          mode,
          dayNumber: targetDayNumber,
          durationDays,
          tourStyle,
          pickupDate: pickupDatePart
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setGeneratedResult(data);
        toast.success(
          data.aiEngineUsed === 'gemini'
            ? '✨ Gemini Gen AI generated itinerary successfully!'
            : '✨ Royal AI Smart Engine generated itinerary successfully!'
        );
      } else {
        toast.error(data.error || 'Failed to generate itinerary. Please try again.');
      }
    } catch (err) {
      console.error('AI Itinerary Generation Error:', err);
      toast.error('Network error during AI itinerary generation.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleApply = async () => {
    if (!generatedResult) return;
    try {
      await onApplyItinerary(generatedResult, saveAsPreset);
      onClose();
    } catch (e) {
      console.error('Failed to apply itinerary:', e);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto animate-fade-in font-sans">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 rounded-2xl shadow-md shadow-amber-500/20">
              <Sparkles size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base sm:text-lg font-black tracking-tight flex items-center gap-1.5">
                  Gen AI Itinerary Architect
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 text-[10px] font-black uppercase tracking-wider">
                  Odisha &amp; India AI
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">
                Generate tailored full tour packages or specific day-wise itineraries using natural language prompts
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-xl transition-all cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1 bg-slate-50/50">
          {/* Controls Card: Mode, Style & Duration */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs space-y-4">
            {/* Mode Selector Tabs */}
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">
                1. Select Generation Mode:
              </label>
              <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-2xl border border-slate-200/80">
                <button
                  type="button"
                  onClick={() => {
                    setMode('full_package');
                    setGeneratedResult(null);
                  }}
                  className={`py-2.5 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    mode === 'full_package'
                      ? 'bg-white text-indigo-950 shadow-sm border border-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Layers size={14} className={mode === 'full_package' ? 'text-indigo-600' : 'text-slate-400'} />
                  <span>Full Package Itinerary (Multi-Day)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMode('day_wise');
                    setGeneratedResult(null);
                  }}
                  className={`py-2.5 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    mode === 'day_wise'
                      ? 'bg-white text-indigo-950 shadow-sm border border-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Calendar size={14} className={mode === 'day_wise' ? 'text-amber-600' : 'text-slate-400'} />
                  <span>Day-Wise Itinerary (Single Day)</span>
                </button>
              </div>
            </div>

            {/* Sub-Controls: Duration (if full) or Day Number (if day-wise), plus Tour Style */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              {mode === 'full_package' ? (
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">
                    Total Duration (Days):
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      max={15}
                      value={durationDays}
                      onChange={(e) => setDurationDays(Math.max(1, Math.min(15, Number(e.target.value))))}
                      className="w-24 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-black text-xs text-slate-900 focus:outline-none focus:border-indigo-500 font-mono"
                    />
                    <span className="text-xs font-bold text-slate-500">
                      {durationDays} Days / {Math.max(1, durationDays - 1)} Nights
                    </span>
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">
                    Target Day Number:
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={targetDayNumber}
                      onChange={(e) => setTargetDayNumber(Math.max(1, Number(e.target.value)))}
                      className="w-24 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-black text-xs text-slate-900 focus:outline-none focus:border-indigo-500 font-mono"
                    />
                    <span className="text-xs font-bold text-slate-500">
                      Generate itinerary specifically for Day {targetDayNumber}
                    </span>
                  </div>
                </div>
              )}

              {/* Tour Style */}
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">
                  Tour Style &amp; Theme:
                </label>
                <select
                  value={tourStyle}
                  onChange={(e) => setTourStyle(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs text-slate-900 focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  <option value="family">👨‍👩‍👦 Family &amp; Leisure Holiday</option>
                  <option value="luxury">👑 Royal Executive Luxury</option>
                  <option value="spiritual">🛕 Sacred Temple Darshan &amp; Pilgrimage</option>
                  <option value="nature">🌿 Eco Nature &amp; Wildlife Safari</option>
                  <option value="corporate">💼 Corporate &amp; Business Delegation</option>
                </select>
              </div>
            </div>
          </div>

          {/* Prompt Input Box & Quick Chips */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">
                2. Describe Your Tour Plan / Destinations in Plain English:
              </label>
              <button
                type="button"
                onClick={() => setPrompt('')}
                className="text-[10px] font-bold text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                Clear
              </button>
            </div>

            <textarea
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={
                mode === 'full_package'
                  ? 'e.g. 5 Days family vacation from Bhubaneswar: Puri Jagannath Temple darshan, Konark Sun Temple light show, Chilika Lake dolphin cruise, and Dhauli peace pagoda...'
                  : `e.g. Day ${targetDayNumber}: Excursion to Chilika Lake Satapada for dolphin boat safari, fresh seafood, and return to Puri...`
              }
              className="w-full p-3.5 bg-slate-50/70 border border-slate-200 rounded-2xl text-xs font-medium text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white resize-y leading-relaxed"
            />

            {/* Quick Inspiration Prompt Chips */}
            <div>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-1.5">
                ⚡ Quick Popular Circuits:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_PROMPT_PRESETS.map((chip, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setPrompt(chip.prompt);
                      if (mode === 'full_package') {
                        setDurationDays(chip.duration);
                      }
                      setTourStyle(chip.style);
                    }}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-900 text-slate-700 rounded-xl text-[10.5px] font-bold border border-slate-200/80 transition-all cursor-pointer active:scale-95"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Generate Action Button */}
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={handleGenerate}
                disabled={isGenerating}
                className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white rounded-xl text-xs font-black transition-all shadow-md shadow-indigo-600/20 flex items-center gap-2 cursor-pointer active:scale-95 disabled:opacity-60"
              >
                {isGenerating ? (
                  <RefreshCw className="animate-spin" size={14} />
                ) : (
                  <Wand2 size={14} className="text-amber-300" />
                )}
                <span>
                  {isGenerating
                    ? 'AI Architecting Itinerary…'
                    : mode === 'full_package'
                    ? '✨ Generate Full Package Itinerary'
                    : `✨ Generate Day ${targetDayNumber} Itinerary`}
                </span>
              </button>
            </div>
          </div>

          {/* Generated Result Preview */}
          {generatedResult && (
            <div className="bg-white rounded-2xl p-4 sm:p-5 border-2 border-indigo-200/80 shadow-md space-y-4 animate-fade-in">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-[10px] font-black uppercase flex items-center gap-1">
                      <CheckCircle2 size={12} /> AI Itinerary Ready
                    </span>
                    <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-full text-[10px] font-mono font-bold">
                      {generatedResult.mode === 'full_package' ? `${generatedResult.itinerary.length} Days Generated` : `Day ${targetDayNumber} Generated`}
                    </span>
                  </div>
                  <input
                    type="text"
                    value={generatedResult.title}
                    onChange={(e) => setGeneratedResult({ ...generatedResult, title: e.target.value })}
                    className="text-base font-black text-slate-900 w-full bg-transparent border-b border-transparent hover:border-slate-300 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Day-by-day preview cards */}
              <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
                {generatedResult.itinerary.map((day, idx) => (
                  <div
                    key={idx}
                    className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 space-y-2 hover:border-indigo-300 transition-all text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <input
                        type="text"
                        value={day.title}
                        onChange={(e) => {
                          const updated = [...generatedResult.itinerary];
                          updated[idx].title = e.target.value;
                          setGeneratedResult({ ...generatedResult, itinerary: updated });
                        }}
                        className="font-black text-slate-900 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-indigo-500 focus:outline-none flex-1 min-w-[200px]"
                      />
                      <div className="flex items-center gap-2 text-[10.5px] font-mono font-bold text-slate-500">
                        <span className="flex items-center gap-1">
                          <Clock size={11} className="text-orange-500" /> {day.pickupTime} - {day.dropTime}
                        </span>
                        {day.stay && (
                          <span className="flex items-center gap-1 bg-white px-2 py-0.5 rounded-lg border border-slate-200 text-slate-700">
                            <BedDouble size={11} className="text-indigo-600" /> {day.stay}
                          </span>
                        )}
                        {day.meals && (
                          <span className="flex items-center gap-1 bg-white px-2 py-0.5 rounded-lg border border-slate-200 text-slate-700">
                            <Utensils size={11} className="text-emerald-600" /> {day.meals}
                          </span>
                        )}
                      </div>
                    </div>

                    <textarea
                      rows={3}
                      value={day.description}
                      onChange={(e) => {
                        const updated = [...generatedResult.itinerary];
                        updated[idx].description = e.target.value;
                        setGeneratedResult({ ...generatedResult, itinerary: updated });
                      }}
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 leading-relaxed focus:outline-none focus:border-indigo-500 font-medium resize-y"
                    />
                  </div>
                ))}
              </div>

              {/* CRITICAL FEATURE: Save as Reusable Preset Checkbox */}
              <div className="p-3.5 bg-amber-50/80 border border-amber-200/80 rounded-2xl space-y-1.5">
                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={saveAsPreset}
                    onChange={(e) => setSaveAsPreset(e.target.checked)}
                    className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300 cursor-pointer"
                  />
                  <span className="text-xs font-black text-amber-950 flex items-center gap-1.5">
                    💾 Save as Reusable Preset in Library / Dashboard
                  </span>
                </label>

                <p className="text-[10.5px] font-medium text-amber-800 pl-6.5">
                  {saveAsPreset ? (
                    <span className="text-emerald-800 font-bold">
                      ✅ <strong>Active:</strong> This itinerary will be loaded into the current quotation AND permanently saved to your Quotation Presets Library / Dashboard for future reuse.
                    </span>
                  ) : (
                    <span>
                      🔒 <strong>Quotation Only:</strong> This itinerary will be loaded exclusively into this quotation. It will <strong>NOT</strong> clutter or appear in your saved package presets dashboard.
                    </span>
                  )}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-white border-t border-slate-100 flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-100 rounded-xl text-xs font-bold transition-all cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleApply}
            disabled={!generatedResult}
            className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white rounded-xl text-xs font-black transition-all shadow-md shadow-emerald-600/20 flex items-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50"
          >
            <Check size={14} />
            <span>
              {mode === 'full_package'
                ? 'Apply Full Itinerary to Quotation'
                : `Apply Day ${targetDayNumber} to Quotation`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
