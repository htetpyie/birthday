import React, { useRef } from 'react';
import { Volume2, VolumeX, Upload, PenLine, Play, Pause } from 'lucide-react';

interface StoryProgressBarProps {
  totalActs: number;
  currentAct: number; // 0 to 4
  actProgress: number; // 0 to 1
  autoPlay: boolean;
  onToggleAutoPlay: () => void;
  onSelectAct: (index: number) => void;
  isMuted: boolean;
  onToggleMute: () => void;
  onUploadMp3: (file: File) => void;
  onOpenCustomize: () => void;
}

export const StoryProgressBar: React.FC<StoryProgressBarProps> = ({
  totalActs,
  currentAct,
  actProgress,
  autoPlay,
  onToggleAutoPlay,
  onSelectAct,
  isMuted,
  onToggleMute,
  onUploadMp3,
  onOpenCustomize,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  return (
    <div
      className="absolute inset-x-0 top-0 z-40 px-3.5 pt-3 pb-2"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Instagram-style segmented story progress bars */}
      <div className="flex items-center gap-1.5">
        {Array.from({ length: totalActs }).map((_, idx) => {
          const widthPct =
            idx < currentAct ? 100 : idx === currentAct ? Math.round(actProgress * 100) : 0;

          return (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectAct(idx)}
              aria-label={`Go to Act ${idx + 1}`}
              className="group relative h-1 flex-1 cursor-pointer overflow-hidden rounded-full bg-[#fff8f0]/25 py-0.5 focus:outline-none"
            >
              <span
                className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#f5d076] via-[#fff3cf] to-[#f5d076] transition-[width] duration-100 ease-linear"
                style={{ width: `${widthPct}%` }}
              />
            </button>
          );
        })}
      </div>

      {/* Top HUD controls row */}
      <div className="mt-2.5 flex items-center justify-between gap-2">
        {/* TikTok Auto-Play Toggle */}
        <button
          type="button"
          onClick={onToggleAutoPlay}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium backdrop-blur-md transition active:scale-95 ${
            autoPlay
              ? 'border-[#f5d076]/70 bg-[#e11d48]/75 text-[#fff8f0] shadow-[0_0_16px_rgba(225,29,72,0.45)]'
              : 'border-[#f5d076]/30 bg-[#140307]/65 text-[#f5d076]'
          }`}
        >
          {autoPlay ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
          <span className="font-cinzel tracking-wider">TikTok Auto-Play</span>
        </button>

        {/* Audio, MP3 Upload & Customize Text actions */}
        <div className="flex items-center gap-1.5">
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/mp3,audio/mpeg,audio/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onUploadMp3(file);
            }}
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Upload custom MP3"
            aria-label="Upload custom MP3"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#f5d076]/30 bg-[#140307]/65 text-[#f5d076] backdrop-blur-md transition hover:border-[#f5d076]/70 active:scale-95"
          >
            <Upload className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            title={isMuted ? 'Unmute music' : 'Mute music'}
            aria-label={isMuted ? 'Unmute music' : 'Mute music'}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#f5d076]/30 bg-[#140307]/65 text-[#f5d076] backdrop-blur-md transition hover:border-[#f5d076]/70 active:scale-95"
          >
            {isMuted ? <VolumeX className="h-3.5 w-3.5 text-[#e11d48]" /> : <Volume2 className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={onOpenCustomize}
            title="Customize Burmese messages"
            aria-label="Customize Burmese messages"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#f5d076]/30 bg-[#140307]/65 text-[#f5d076] backdrop-blur-md transition hover:border-[#f5d076]/70 active:scale-95"
          >
            <PenLine className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
