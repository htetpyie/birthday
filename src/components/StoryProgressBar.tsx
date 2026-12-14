import React from 'react';
import { Volume2, VolumeX, Play, Pause, Eye, EyeOff } from 'lucide-react';

interface StoryProgressBarProps {
  totalActs: number;
  currentAct: number;
  actProgress: number;
  autoPlay: boolean;
  onToggleAutoPlay: () => void;
  onSelectAct: (index: number) => void;
  isMuted: boolean;
  onToggleMute: () => void;
  photoFocus: boolean;
  onTogglePhotoFocus: () => void;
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
  photoFocus,
  onTogglePhotoFocus,
}) => {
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

        {/* Photo Focus & Music Mute controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onTogglePhotoFocus}
            title={photoFocus ? 'Show story text' : 'Hide text to view full photo'}
            aria-label={photoFocus ? 'Show story text' : 'Hide text to view full photo'}
            className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border backdrop-blur-md transition active:scale-95 ${
              photoFocus
                ? 'border-[#f5d076] bg-[#f5d076]/25 text-[#fff8f0]'
                : 'border-[#f5d076]/30 bg-[#140307]/65 text-[#f5d076] hover:border-[#f5d076]/70'
            }`}
          >
            {photoFocus ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            title={isMuted ? 'Unmute music' : 'Mute music'}
            aria-label={isMuted ? 'Unmute music' : 'Mute music'}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#f5d076]/30 bg-[#140307]/65 text-[#f5d076] backdrop-blur-md transition hover:border-[#f5d076]/70 active:scale-95"
          >
            {isMuted ? (
              <VolumeX className="h-3.5 w-3.5 text-[#e11d48]" />
            ) : (
              <Volume2 className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
