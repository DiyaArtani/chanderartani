import { useState, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowRight, BookOpen, Film } from 'lucide-react';
import { soundscape } from '../utils/soundscape.js';

export default function OpeningBook({ onOpen, onStartSound }) {
  const [stage, setStage] = useState('closed'); // 'closed' | 'opening' | 'flipping' | 'entering'
  const stageRef = useRef('closed');
  const containerRef = useRef(null);

  // Subtle 3D mouse-tracking tilt on the closed book
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springConfig = { stiffness: 120, damping: 20, mass: 0.6 };
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-10, 10]), springConfig);
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [8, -8]), springConfig);
  const sheenX = useSpring(useTransform(mouseX, [-0.5, 0.5], [0, 100]), springConfig);

  const handleMouseMove = (e) => {
    if (stageRef.current !== 'closed' || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const openBook = () => {
    if (stageRef.current !== 'closed') return;
    stageRef.current = 'opening';
    setStage('opening');
    mouseX.set(0);
    mouseY.set(0);

    soundscape.playPageTurn();
    if (onStartSound) onStartSound();

    window.setTimeout(() => {
      stageRef.current = 'flipping';
      setStage('flipping');
      soundscape.playPageTurn();
    }, 650);

    window.setTimeout(() => {
      stageRef.current = 'entering';
      setStage('entering');
      soundscape.playProjectorTick();
    }, 1650);

    window.setTimeout(() => {
      onOpen();
    }, 2300);
  };

  const isOpening = stage !== 'closed';
  const isFlipping = stage === 'flipping' || stage === 'entering';
  const isEntering = stage === 'entering';

  return (
    <motion.main
      ref={containerRef}
      className={`opening-screen ${isEntering ? 'is-entering' : ''}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } }}
    >
      <div className="paper-grain" />
      <div className="opening-vignette" />

      <motion.div
        className="opening-top"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: isEntering ? 0 : 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.15 }}
      >
        <span>AN ARCHIVE OF A LIFE · REEL 00</span>
        <span>VOL. 50 · 1976 — 2026</span>
      </motion.div>

      <div className="opening-layout">
        <motion.div
          className="book-area"
          initial={{ opacity: 0, y: 28, scale: 0.96 }}
          animate={{
            opacity: isEntering ? 0 : 1,
            y: 0,
            scale: isEntering ? 1.55 : isOpening ? 1.06 : 1,
          }}
          transition={{ duration: isEntering ? 0.75 : 1.0, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.div
            className="book-shadow"
            animate={{
              scale: isOpening ? 1.18 : 1,
              opacity: isEntering ? 0 : isOpening ? 0.55 : 0.85,
            }}
            transition={{ duration: 0.9 }}
          />

          <motion.div
            className={`storybook ${isOpening ? 'is-opening' : ''} ${isFlipping ? 'is-flipping' : ''}`}
            style={{
              rotateX: isOpening ? 0 : rotateX,
              rotateY: isOpening ? 0 : rotateY,
            }}
            onClick={openBook}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && openBook()}
            aria-label="Open Chander's 50th birthday book"
            whileHover={isOpening ? {} : { y: -6 }}
            transition={{ type: 'spring', stiffness: 200, damping: 22 }}
          >
            {/* Book thickness: spine & gilded page edges */}
            <div className="book-spine" aria-hidden="true" />
            <div className="book-pages-edge" aria-hidden="true" />

            {/* Back / Base inside page */}
            <div className="book-back">
              <div className="inside-page">
                <span className="inside-kicker">REEL I · PROLOGUE</span>
                <span>THE STORY OF</span>
                <strong>CHANDER</strong>
                <div className="inside-divider" />
                <i>1976 — 2026</i>
                <p className="inside-quote">“Fifty years of quiet strength, laughter, and love.”</p>
                <small>MADE WITH LOVE, BY HIS FAMILY</small>
              </div>
            </div>

            {/* Inner turning vellum/memory pages */}
            <div className="book-leaf leaf-2" aria-hidden="true">
              <div className="leaf-inner">
                <span>1990s — 2026</span>
                <p>Through every season, every mile, every home you built.</p>
                <b>✳</b>
              </div>
            </div>

            <div className="book-leaf leaf-1" aria-hidden="true">
              <div className="leaf-inner">
                <span>30 DECEMBER 1976</span>
                <p>Every great film begins with a single frame.</p>
                <b>01</b>
              </div>
            </div>

            {/* Front embossed cloth cover */}
            <div className="book-front">
              <motion.div
                className="cover-sheen"
                style={{
                  background: useTransform(
                    sheenX,
                    (v) =>
                      `linear-gradient(115deg, transparent ${v - 30}%, rgba(232, 214, 178, 0.14) ${v}%, transparent ${v + 30}%)`
                  ),
                }}
              />
              <div className="cover-frame">
                <span className="cover-kicker">A PERSONAL HISTORY</span>
                <div className="cover-name">
                  Chander<span>.</span>
                </div>
                <div className="cover-sub">
                  A Life in
                  <br />
                  <i>Chapters</i>
                </div>
                <div className="cover-emblem">✳</div>
                <div className="cover-bottom">
                  <span>THE FIRST</span>
                  <b>50</b>
                  <span>1976 — 2026</span>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.span
            className="book-caption"
            animate={{ opacity: isOpening ? 0 : 1 }}
            transition={{ duration: 0.4 }}
          >
            A BOOK OF MEMORIES · EST. 1976
          </motion.span>
        </motion.div>

        <motion.div
          className="opening-copy"
          initial={{ opacity: 0, x: 24 }}
          animate={{
            opacity: isEntering ? 0 : 1,
            x: isEntering ? 20 : 0,
          }}
          transition={{ duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="eyebrow">30 DECEMBER 1976 — 30 DECEMBER 2026</p>
          <h1>
            Some stories
            <br />
            deserve to be
            <br />
            <i>held close.</i>
          </h1>
          <p className="opening-description">
            Fifty years. Countless memories.
            <br />
            A photo film &amp; heirloom book of one extraordinary life.
          </p>
          <button className="open-button" onClick={openBook} disabled={isOpening}>
            {isOpening ? <Film size={17} className="spin-slow" /> : <BookOpen size={17} />}
            <span>
              {stage === 'closed' && 'OPEN THE STORY'}
              {stage === 'opening' && 'OPENING THE COVER…'}
              {stage === 'flipping' && 'THREADING THE REEL…'}
              {stage === 'entering' && 'ROLLING FILM…'}
            </span>
            <ArrowRight size={16} />
          </button>
          <span className="opening-footnote">A little something, made with love.</span>
        </motion.div>
      </div>

      <motion.p
        className="opening-hint"
        animate={{ opacity: isOpening ? 0 : [0.45, 0.95, 0.45] }}
        transition={{ duration: 2.8, repeat: isOpening ? 0 : Infinity, ease: 'easeInOut' }}
      >
        CLICK THE BOOK OR THE BUTTON TO BEGIN
      </motion.p>
    </motion.main>
  );
}
