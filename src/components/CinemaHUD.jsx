import { useEffect, useState, useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { Film, Menu, Pause, Play, Volume2, VolumeX, X } from 'lucide-react';

export function Header({ isPlaying, onTogglePlay, soundEnabled, onToggleSound }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 24, restDelta: 0.001 });

  return (
    <header className="site-header">
      <motion.div className="film-progress-bar" style={{ scaleX }} aria-hidden="true" />
      <a className="wordmark" href="#top">
        CHANDER<span>.</span>
      </a>

      <nav className={menuOpen ? 'nav-links show' : 'nav-links'}>
        <a href="#journey" onClick={() => setMenuOpen(false)}>
          THE JOURNEY
        </a>
        <a href="#reel" onClick={() => setMenuOpen(false)}>
          THE FILM REEL
        </a>
        <a href="#gallery" onClick={() => setMenuOpen(false)}>
          THE ALBUM
        </a>
        <button
          type="button"
          className={`header-play-btn ${isPlaying ? 'playing' : ''}`}
          onClick={() => {
            onTogglePlay();
            setMenuOpen(false);
          }}
          aria-label={isPlaying ? 'Pause auto-play film' : 'Play story as a film'}
        >
          {isPlaying ? <Pause size={12} /> : <Play size={12} />}
          <span>{isPlaying ? 'PAUSE FILM' : 'PLAY FILM'}</span>
        </button>
        <button
          type="button"
          className={`header-play-btn ${soundEnabled ? 'playing' : ''}`}
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Mute soundtrack' : 'Play soundtrack'}
          title={soundEnabled ? 'Mute soundtrack' : 'Play soundtrack'}
        >
          {soundEnabled ? <Volume2 size={12} /> : <VolumeX size={12} />}
        </button>
      </nav>

      <div className="mobile-header-actions">
        <button
          type="button"
          className={`header-play-btn mobile-only ${soundEnabled ? 'playing' : ''}`}
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Mute soundtrack' : 'Play soundtrack'}
          title={soundEnabled ? 'Mute soundtrack' : 'Play soundtrack'}
        >
          {soundEnabled ? <Volume2 size={12} /> : <VolumeX size={12} />}
        </button>
        <button
          type="button"
          className={`header-play-btn mobile-only ${isPlaying ? 'playing' : ''}`}
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'Pause auto-play film' : 'Play story as a film'}
        >
          {isPlaying ? <Pause size={12} /> : <Play size={12} />}
          <span>{isPlaying ? 'PAUSE' : 'PLAY'}</span>
        </button>
        <button
          className="menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}

export function CinemaReelHUD({ isPlaying, onTogglePlay }) {
  const rafRef = useRef(null);

  // Smooth cinematic auto-scroll when "Play Film" is active
  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }

    const startTime = performance.now();
    let lastTime = startTime;
    let exactY = window.scrollY;
    const targetSpeed = 100; // smooth, readable film pace (px/sec)

    const step = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (exactY >= maxScroll - 2) {
        onTogglePlay(false);
        return;
      }
      // Gentle ease-in over the first 1.2s so playback starts smoothly
      const ramp = Math.min(1, (now - startTime) / 1200);
      const easedRamp = ramp * (2 - ramp);
      exactY = Math.min(maxScroll, exactY + targetSpeed * easedRamp * dt);
      window.scrollTo({ top: exactY, behavior: 'instant' });
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);

    // Pause automatically if user manually interacts with wheel or touch
    const stopOnUserScroll = () => onTogglePlay(false);
    window.addEventListener('wheel', stopOnUserScroll, { passive: true });
    window.addEventListener('touchstart', stopOnUserScroll, { passive: true });

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener('wheel', stopOnUserScroll);
      window.removeEventListener('touchstart', stopOnUserScroll);
    };
  }, [isPlaying, onTogglePlay]);

  return null;
}
