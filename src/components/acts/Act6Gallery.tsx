import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, Download, RotateCcw } from 'lucide-react';
import type { StoryTexts } from '../../types/story';
import { audioEngine } from '../../utils/audioEngine';

interface Act6GalleryProps {
  texts: StoryTexts;
  onReplay: () => void;
}

const GALLERY_PHOTOS = [
  { src: '/images/0.jpeg', file: '01-Shwedagon-Morning.jpg' },
  { src: '/images/pagoda_offering.jpg', file: '02-Friday-Corner-Prayer.jpg' },
  { src: '/images/1.jpeg', file: '03-Nine-Eternal-Roses.jpg' },
  { src: '/images/cake.jpg', file: '04-Birthday-Cake-Wish.jpg' },
  { src: '/images/2.jpeg', file: '05-Mystery-Present.jpg' },
  { src: '/images/3.jpeg', file: '06-Sky-Lantern-Night.jpg' },
  { src: '/images/royal.jpg', file: '07-Royal-Birthday-Night.jpg' },
];

const SLIDE_INTERVAL_MS = 4200;

export const Act6Gallery: React.FC<Act6GalleryProps> = ({ texts, onReplay }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % GALLERY_PHOTOS.length);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [playing, activeIndex]);

  const handleSelectPhoto = useCallback((idx: number) => {
    audioEngine.playSparkChime(1 + (idx % 4) * 0.05);
    setActiveIndex(idx);
  }, []);

  const handleSavePhoto = useCallback(() => {
    const current = GALLERY_PHOTOS[activeIndex];
    const link = document.createElement('a');
    link.href = current.src;
    link.download = current.file;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [activeIndex]);

  const currentPhoto = GALLERY_PHOTOS[activeIndex];
  const caption = texts.galleryCaptions?.[activeIndex] ?? '';

  return (
    <div
      className="relative z-20 flex h-full w-full flex-col justify-between bg-[#140307] pt-18 pb-4"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Clean Full-Bleed Slideshow Stage (Zero text covering your faces!) */}
      <div
        className="relative mx-3 flex-1 overflow-hidden rounded-[24px] border border-[#f5d076]/35 bg-[#140307] shadow-[0_12px_40px_rgba(0,0,0,0.65)]"
        onClick={() => setActiveIndex((prev) => (prev + 1) % GALLERY_PHOTOS.length)}
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={currentPhoto.src}
            src={currentPhoto.src}
            alt={caption}
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="h-full w-full object-cover object-[50%_20%] select-none"
            draggable={false}
          />
        </AnimatePresence>

        {/* Subtle bottom caption pill inside frame edge */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#140307]/85 via-[#140307]/30 to-transparent px-4 pt-8 pb-3 text-center">
          <motion.p
            key={`cap-${activeIndex}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="font-padauk text-xs text-[#fff8f0] [text-shadow:0_1px_8px_rgba(0,0,0,0.9)]"
          >
            {caption}
          </motion.p>
        </div>

        {/* Slide counter pill top-right */}
        <span className="font-cinzel pointer-events-none absolute top-3 right-3 rounded-full border border-[#f5d076]/35 bg-[#140307]/65 px-2.5 py-0.5 text-[10px] tracking-widest text-[#f5d076] backdrop-blur-md">
          {activeIndex + 1} / {GALLERY_PHOTOS.length}
        </span>
      </div>

      {/* Bottom 7-Thumbnail Strip + Slideshow Controls */}
      <div className="mt-3 flex flex-col gap-2.5 px-3">
        {/* 7 Golden-Framed Thumbnails */}
        <div className="grid grid-cols-7 gap-1.5">
          {GALLERY_PHOTOS.map((photo, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={photo.src}
                type="button"
                onClick={() => handleSelectPhoto(idx)}
                aria-label={`View photo ${idx + 1}`}
                className={`relative aspect-[3/4] cursor-pointer overflow-hidden rounded-lg border transition ${
                  isActive
                    ? 'scale-105 border-[#f5d076] shadow-[0_0_12px_rgba(245,208,118,0.65)]'
                    : 'border-[#f5d076]/25 opacity-60 hover:opacity-95'
                }`}
              >
                <img
                  src={photo.src}
                  alt=""
                  className="h-full w-full object-cover object-top"
                  draggable={false}
                />
              </button>
            );
          })}
        </div>

        {/* Slideshow Play/Pause + Save Photo + Replay */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#f5d076]/45 bg-[#140307]/80 text-[#f5d076] transition hover:border-[#f5d076] active:scale-95"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={handleSavePhoto}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#f5d076]/60 bg-gradient-to-r from-[#9f1239]/85 via-[#e11d48]/85 to-[#9f1239]/85 px-3.5 py-2 font-padauk text-xs font-bold text-[#fff8f0] shadow-[0_0_18px_rgba(225,29,72,0.38)] transition active:scale-95"
          >
            <Download className="h-3.5 w-3.5 text-[#fff3cf]" />
            <span>{texts.gallerySavePhoto}</span>
          </button>

          <button
            type="button"
            onClick={onReplay}
            className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#f5d076]/35 bg-[#140307]/80 px-3.5 py-2 font-padauk text-xs text-[#f5d076] transition hover:border-[#f5d076]/70 active:scale-95"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{texts.act5ReplayButton}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
