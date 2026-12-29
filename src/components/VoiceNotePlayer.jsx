import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Mic, Pause, Play } from 'lucide-react';
import { soundscape } from '../utils/soundscape.js';

const WAVE_BARS = [0.35, 0.7, 0.5, 0.95, 0.6, 0.8, 0.4, 0.9, 0.65, 0.5, 0.85, 0.45, 0.75, 0.55, 0.9, 0.4, 0.65, 0.35];

export default function VoiceNotePlayer({ src, label = 'PRESS TO LISTEN', variant = 'paper' }) {
  const [playing, setPlaying] = useState(false);
  const [missingFile, setMissingFile] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef(null);
  const previewTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (previewTimerRef.current) {
        window.clearTimeout(previewTimerRef.current);
      }
    };
  }, []);

  const stopPlaying = () => {
    setPlaying(false);
    setProgress(0);
    soundscape.duckForVoiceNote(false);
    if (previewTimerRef.current) {
      window.clearTimeout(previewTimerRef.current);
      previewTimerRef.current = null;
    }
  };

  const togglePlay = async () => {
    if (playing) {
      if (audioRef.current) audioRef.current.pause();
      stopPlaying();
      return;
    }

    soundscape.duckForVoiceNote(true);
    setPlaying(true);

    try {
      const check = await fetch(src, { method: 'HEAD' });
      const ct = check.headers.get('content-type') || '';
      if (!check.ok || ct.includes('text/html')) {
        throw new Error('Audio file not added yet');
      }

      if (!audioRef.current) {
        const audio = new Audio(src);
        audio.addEventListener('timeupdate', () => {
          if (audio.duration) setProgress(audio.currentTime / audio.duration);
        });
        audio.addEventListener('ended', stopPlaying);
        audioRef.current = audio;
      }
      setMissingFile(false);
      await audioRef.current.play();
    } catch {
      // Graceful preview when user hasn't dropped the MP3 into public/audio/ yet
      setMissingFile(true);
      soundscape.playCelebrationChime();
      previewTimerRef.current = window.setTimeout(stopPlaying, 2400);
    }
  };

  return (
    <div className={`voice-note ${variant} ${playing ? 'is-playing' : ''}`}>
      <button
        type="button"
        className="voice-play-btn"
        onClick={togglePlay}
        aria-label={playing ? `Pause ${label}` : `Play ${label}`}
      >
        {playing ? <Pause size={13} /> : <Play size={13} />}
      </button>

      <div className="voice-body">
        <div className="voice-meta">
          <span className="voice-label">
            <Mic size={10} />
            {label}
          </span>
          {missingFile && (
            <span className="voice-hint">ADD {src.replace(/^\//, 'public/')}</span>
          )}
        </div>

        <div className="voice-waveform" aria-hidden="true">
          {WAVE_BARS.map((height, i) => {
            const activeThreshold = progress > 0 && i / WAVE_BARS.length <= progress;
            return (
              <motion.span
                key={i}
                className={`wave-bar ${activeThreshold ? 'filled' : ''}`}
                animate={
                  playing
                    ? {
                        scaleY: [height * 0.45, height * 1.15, height * 0.55, height],
                      }
                    : { scaleY: height * 0.6 }
                }
                transition={
                  playing
                    ? {
                        duration: 0.75 + (i % 4) * 0.14,
                        repeat: Infinity,
                        repeatType: 'reverse',
                        delay: i * 0.04,
                      }
                    : { duration: 0.25 }
                }
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
