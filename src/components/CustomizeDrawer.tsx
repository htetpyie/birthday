import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, RotateCcw, Check } from 'lucide-react';
import { DEFAULT_STORY_TEXTS, type StoryTexts } from '../types/story';

interface CustomizeDrawerProps {
  open: boolean;
  texts: StoryTexts;
  onChange: (next: StoryTexts) => void;
  onClose: () => void;
}

const FIELDS: Array<{ key: keyof StoryTexts; label: string; multiline?: boolean }> = [
  { key: 'lockTitle', label: 'Lock Screen Heading' },
  { key: 'act1Title', label: 'Act 1 • Shwedagon Heading' },
  { key: 'act1Body', label: 'Act 1 • Shwedagon Message', multiline: true },
  { key: 'act2Title', label: 'Act 2 • 12 Roses Heading' },
  { key: 'act2Body', label: 'Act 2 • 12 Roses Message', multiline: true },
  { key: 'act3Title', label: 'Act 3 • Cake & Gift Heading' },
  { key: 'act3GiftCue', label: 'Act 3 • Zero-Spoiler Real-Life Gift Cue', multiline: true },
  { key: 'act4Title', label: 'Act 4 • Sky Lantern Heading' },
  { key: 'act4Body', label: 'Act 4 • Sky Lantern Message', multiline: true },
  { key: 'act5Heading', label: 'Act 5 • Royal Card Heading' },
  { key: 'act5Name', label: 'Act 5 • Honoree Name' },
  { key: 'act5Letter', label: 'Act 5 • Birthday Love Letter', multiline: true },
  { key: 'act5Signature', label: 'Act 5 • Signature' },
];

export const CustomizeDrawer: React.FC<CustomizeDrawerProps> = ({
  open,
  texts,
  onChange,
  onClose,
}) => {
  const handleFieldChange = (key: keyof StoryTexts, value: string) => {
    onChange({ ...texts, [key]: value });
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 280, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[82dvh] w-full max-w-[460px] flex-col rounded-t-[28px] border-t border-x border-[#f5d076]/45 bg-[#1a050a] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#f5d076]/20 px-5 py-4">
              <div>
                <h3 className="font-cinzel text-sm font-semibold tracking-wider text-[#f5d076]">
                  CUSTOMIZE TEXT
                </h3>
                <p className="font-padauk text-xs text-[#fff8f0]/70">
                  မြန်မာစာသားများကို စိတ်ကြိုက်ပြင်ဆင်နိုင်ပါတယ်
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#f5d076]/30 text-[#f5d076] hover:bg-[#f5d076]/10"
                aria-label="Close drawer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Fields */}
            <div className="drawer-scroll flex-1 space-y-4 px-5 py-4">
              {FIELDS.map((field) => (
                <div key={field.key} className="space-y-1.5">
                  <label className="block font-cinzel text-[10px] tracking-[0.18em] text-[#f5d076]/85">
                    {field.label}
                  </label>
                  {field.multiline ? (
                    <textarea
                      rows={3}
                      value={texts[field.key]}
                      onChange={(e) => handleFieldChange(field.key, e.target.value)}
                      className="w-full rounded-xl border border-[#f5d076]/25 bg-[#140307] px-3.5 py-2.5 font-padauk text-sm leading-relaxed text-[#fff8f0] focus:border-[#f5d076] focus:outline-none select-text"
                    />
                  ) : (
                    <input
                      type="text"
                      value={texts[field.key]}
                      onChange={(e) => handleFieldChange(field.key, e.target.value)}
                      className="w-full rounded-xl border border-[#f5d076]/25 bg-[#140307] px-3.5 py-2 font-padauk text-sm text-[#fff8f0] focus:border-[#f5d076] focus:outline-none select-text"
                    />
                  )}
                </div>
              ))}
            </div>

            {/* Footer Actions */}
            <div className="flex items-center gap-3 border-t border-[#f5d076]/20 px-5 py-3.5">
              <button
                type="button"
                onClick={() => onChange(DEFAULT_STORY_TEXTS)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#f5d076]/30 px-3.5 py-2.5 font-padauk text-xs text-[#f5d076] transition hover:bg-[#f5d076]/10 active:scale-95"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>မူလအတိုင်း</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#9f1239] via-[#e11d48] to-[#9f1239] px-4 py-2.5 font-padauk text-xs font-bold text-[#fff8f0] shadow-[0_0_20px_rgba(225,29,72,0.4)] transition active:scale-95"
              >
                <Check className="h-4 w-4" />
                <span>သိမ်းဆည်းပြီး ပိတ်မယ်</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
