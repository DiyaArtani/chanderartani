import { useState, useRef, useEffect, useCallback } from 'react';
import { AnimatePresence, motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { ArrowDown, Camera, ChevronLeft, ChevronRight, Heart, Play, X } from 'lucide-react';
import { chapters, photos } from './data/content.js';
import OpeningBook from './components/OpeningBook.jsx';
import { Header, CinemaReelHUD } from './components/CinemaHUD.jsx';
import FilmReelStrip from './components/FilmReelStrip.jsx';
import { soundscape } from './utils/soundscape.js';

function Hero({ onStartFilm }) {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  const photoScale = useTransform(smoothProgress, [0, 1], [1.02, 1.2]);
  const photoY = useTransform(smoothProgress, [0, 1], ['0%', '12%']);
  const contentY = useTransform(smoothProgress, [0, 1], ['0px', '90px']);
  const contentOpacity = useTransform(smoothProgress, [0, 0.75], [1, 0]);
  const flareX = useTransform(smoothProgress, [0, 1], ['-10%', '35%']);

  return (
    <section ref={heroRef} className="hero" id="top">
      <motion.div className="hero-photo" style={{ scale: photoScale, y: photoY }} />
      <div className="hero-shade" />
      <motion.div className="hero-light-leak" style={{ x: flareX }} aria-hidden="true" />

      {/* Subtle cinema letterbox bars */}
      <div className="letterbox-bar top" aria-hidden="true" />
      <div className="letterbox-bar bottom" aria-hidden="true" />

      <motion.div className="hero-content" style={{ y: contentY, opacity: contentOpacity }}>
        <motion.p
          className="eyebrow"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          A FILM &amp; ARCHIVE OF A LIFE WELL LIVED
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.0, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          Chander<span>.</span>
          <br />
          <i>The first 50.</i>
        </motion.h1>
        <motion.p
          className="hero-meta"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.55 }}
        >
          1976 — 2026 &nbsp; · &nbsp; A LIFE IN CHAPTERS
        </motion.p>

        <motion.div
          className="hero-actions"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.7 }}
        >
          <a href="#journey" className="discover-link">
            DISCOVER THE JOURNEY <ArrowDown size={15} />
          </a>
          <button type="button" className="hero-play-film" onClick={onStartFilm}>
            <Play size={13} />
            <span>WATCH AS A FILM</span>
          </button>
        </motion.div>
      </motion.div>

      <span className="hero-side">VOLUME 50 / AN ARCHIVE OF LOVE</span>
    </section>
  );
}

function QuoteBand() {
  return (
    <motion.div
      className="quote-band"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, amount: 0.35 }}
      transition={{ duration: 0.8 }}
    >
      <motion.div
        className="quote-rule"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.span
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.15 }}
      >
        “
      </motion.span>
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.85, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
      >
        Some lives are measured in years.
        <br />
        <i>Yours is measured in the lives you've touched.</i>
      </motion.p>
      <motion.small
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, delay: 0.4 }}
      >
        — WITH LOVE, FROM ALL OF US
      </motion.small>
    </motion.div>
  );
}

function TimelineChapter({ chapter, index, onSelectImage }) {
  const itemRef = useRef(null);
  const slides = chapter.images && chapter.images.length > 0 ? chapter.images : [chapter.image];
  const [slideIndex, setSlideIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % slides.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  const { scrollYProgress } = useScroll({
    target: itemRef,
    offset: ['start end', 'end start'],
  });

  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 22 });
  const imgScale = useTransform(smooth, [0, 0.5, 1], [1.12, 1.02, 1.0]);
  const imgY = useTransform(smooth, [0, 1], ['-4%', '4%']);
  const copyY = useTransform(smooth, [0, 1], ['24px', '-24px']);

  const currentSrc = slides[slideIndex];

  return (
    <motion.article
      ref={itemRef}
      className={`timeline-item ${index % 2 ? 'reverse' : ''}`}
      initial={{ opacity: 0, y: 42 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="timeline-image">
        <div
          className="timeline-image-frame"
          onClick={() => {
            if (!onSelectImage) return;
            const list = slides.map((src, i) => ({
              id: `${chapter.id}-${i}`,
              image: src,
              caption: chapter.title,
              year: chapter.years,
              category: chapter.eyebrow,
            }));
            onSelectImage({ list, index: slideIndex });
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && onSelectImage) {
              const list = slides.map((src, i) => ({
                id: `${chapter.id}-${i}`,
                image: src,
                caption: chapter.title,
                year: chapter.years,
                category: chapter.eyebrow,
              }));
              onSelectImage({ list, index: slideIndex });
            }
          }}
          aria-label={`View ${chapter.title} photo`}
        >
          <AnimatePresence mode="wait">
            <motion.img
              key={currentSrc}
              src={currentSrc}
              alt={`Memory for ${chapter.title}`}
              loading="lazy"
              style={{ scale: imgScale, y: imgY }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
            />
          </AnimatePresence>
          <div className="film-frame-vignette" />
        </div>

        <span>
          REEL {chapter.number} · {chapter.years}
          {slides.length > 1 ? ` · ${slideIndex + 1}/${slides.length}` : ''}
        </span>

        {slides.length > 1 && (
          <div className="timeline-slide-controls" aria-label="Chapter photos">
            {slides.map((src, i) => (
              <button
                key={src}
                type="button"
                className={`timeline-slide-dot ${i === slideIndex ? 'active' : ''}`}
                onClick={() => setSlideIndex(i)}
                aria-label={`Show photo ${i + 1} of ${slides.length}`}
              />
            ))}
          </div>
        )}
      </div>

      <motion.div className="timeline-copy" style={{ y: copyY }}>
        <span className="chapter-years">
          CHAPTER {chapter.number} / {chapter.years}
        </span>
        <p className="eyebrow">{chapter.eyebrow}</p>
        <h3>{chapter.title}</h3>
        <p className="chapter-subtitle">{chapter.subtitle}</p>
        <p className="chapter-description">{chapter.description}</p>
        <motion.span
          className="hand-note"
          initial={{ opacity: 0, x: index % 2 ? -14 : 14 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.7, delay: 0.2 }}
        >
          “{chapter.note}”
        </motion.span>
      </motion.div>
    </motion.article>
  );
}

function Timeline({ onSelectImage }) {
  const listRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ['start center', 'end center'],
  });
  const lineScaleY = useSpring(scrollYProgress, { stiffness: 100, damping: 25 });

  return (
    <section className="timeline-section section-wrap" id="journey">
      <motion.div
        className="section-intro"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.75 }}
      >
        <div>
          <p className="eyebrow">A LIFE, IN MOMENTS</p>
          <h2>
            Every chapter
            <br />
            <i>left its mark.</i>
          </h2>
        </div>
        <p className="side-note">
          A journey through the years, the people, and the moments that made him who he is.
        </p>
      </motion.div>

      <div ref={listRef} className="timeline-list">
        <div className="timeline-track-bg" aria-hidden="true">
          <motion.div className="timeline-track-fill" style={{ scaleY: lineScaleY }} />
        </div>
        {chapters.map((chapter, index) => (
          <TimelineChapter
            key={chapter.id}
            chapter={chapter}
            index={index}
            onSelectImage={onSelectImage}
          />
        ))}
      </div>
    </section>
  );
}

function DaughterLetter() {
  const paragraphs = [
    'Dear Papa,',
    "There are a thousand little things I could thank you for, and probably a thousand more that I haven't found the words for yet.",
    "Thank you for being part of every chapter of my life. This one is for you — for all that you are, all that you've done, and all the memories still waiting for us.",
  ];

  return (
    <section className="daughter-section section-wrap">
      <div className="daughter-label">
        <span>THE MOST PERSONAL CHAPTER</span>
        <Heart size={17} />
      </div>

      <motion.div
        className="daughter-paper"
        initial={{ opacity: 0, y: 36 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.div
          className="wax-seal"
          initial={{ scale: 0.7, rotate: -18, opacity: 0 }}
          whileInView={{ scale: 1, rotate: -8, opacity: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.7, delay: 0.2, type: 'spring', stiffness: 160 }}
          aria-hidden="true"
        >
          <span>50</span>
        </motion.div>

        <p className="eyebrow">TO MY FIRST HERO</p>
        <h2>
          Through
          <br />
          <i>my eyes.</i>
        </h2>

        <div className="letter-body">
          {paragraphs.map((text, idx) => (
            <motion.p
              key={idx}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 0.7, delay: 0.15 + idx * 0.14 }}
            >
              {text}
            </motion.p>
          ))}
          <motion.p
            className="signature"
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.7, delay: 0.6 }}
          >
            With all my love,
            <br />
            <i>Your daughter</i>
          </motion.p>
          <VoiceNotePlayer src={daughterAudio} label="VOICE NOTE · FROM YOUR DAUGHTER" variant="paper" />
        </div>
        <small className="edit-note">PERSONALISE THIS LETTER IN src/App.jsx WHEN YOU'RE READY</small>
      </motion.div>
    </section>
  );
}

function Gallery({ onSelectPhoto }) {
  return (
    <section className="gallery-section section-wrap" id="gallery">
      <motion.div
        className="section-heading"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.75 }}
      >
        <p className="eyebrow">THE FAMILY ARCHIVE · VOL. 01</p>
        <h2>
          A life in <i>frames.</i>
        </h2>
        <p>A little collection of the moments we wish we could live twice.</p>
      </motion.div>

      <div className="photo-grid">
        {photos.map((photo, index) => (
          <motion.button
            className={`photo-card photo-${index + 1}`}
            key={photo.id}
            onClick={() => onSelectPhoto({ list: photos, index })}
            whileHover={{ y: -8, scale: 1.015 }}
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{ duration: 0.6, delay: (index % 3) * 0.06, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="photo-img-wrap">
              <img src={photo.image} alt={photo.caption} loading="lazy" />
            </div>
            <span className="frame-tag">FRAME {String(photo.id).padStart(2, '0')}</span>
            <span className="photo-caption">
              <b>{photo.caption}</b>
              <small>
                {photo.year} · {photo.category}
              </small>
            </span>
          </motion.button>
        ))}
      </div>

      <p className="gallery-note">
        <Camera size={15} /> Click any frame to enlarge · Every memory in motion.
      </p>
    </section>
  );
}

function CinemaLightbox({ active, onClose, onPrev, onNext, currentIndex, total }) {
  useEffect(() => {
    if (!active) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [active, onClose, onPrev, onNext]);

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          className="lightbox"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={onClose}
        >
          <button className="lightbox-close" onClick={onClose} aria-label="Close photo">
            <X />
          </button>

          <button
            className="lightbox-nav prev"
            onClick={(e) => {
              e.stopPropagation();
              onPrev();
            }}
            aria-label="Previous photo"
          >
            <ChevronLeft size={26} />
          </button>

          <motion.div
            className="lightbox-stage"
            key={active.id}
            initial={{ opacity: 0, scale: 0.94, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <img src={active.image} alt={active.caption} />
            <div className="lightbox-caption">
              <small>
                FRAME {String(currentIndex + 1).padStart(2, '0')} OF {String(total).padStart(2, '0')} · {active.year} ·{' '}
                {active.category}
              </small>
              <h3>{active.caption}</h3>
            </div>
          </motion.div>

          <button
            className="lightbox-nav next"
            onClick={(e) => {
              e.stopPropagation();
              onNext();
            }}
            aria-label="Next photo"
          >
            <ChevronRight size={26} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Messages() {
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const cardRotate = useTransform(scrollYProgress, [0, 1], [-8, -2]);
  const cardY = useTransform(scrollYProgress, [0, 1], [24, -24]);

  return (
    <section ref={sectionRef} className="messages-section" id="letters">
      <div className="letter-illustration">
        <motion.div className="letter-card" style={{ rotate: cardRotate, y: cardY }}>
          <small>DEAR CHANDER,</small>
          <p>
            Some things are
            <br />
            better said
            <br />
            <i>from the heart.</i>
          </p>
          <Heart size={20} />
          <span>WITH LOVE, ALWAYS</span>
        </motion.div>
      </div>

      <div className="messages-copy">
        <p className="eyebrow">WORDS THAT STAY</p>
        <h2>
          More loved
          <br />
          <i>than you know.</i>
        </h2>
        <p className="messages-intro">
          Fifty years means fifty years of stories — and a lifetime of people who are grateful to know you. Here's a
          little space for their words.
        </p>
        <div className="message-list">
          {messages.map((message, index) => (
            <motion.article
              className="message-card"
              key={message.name}
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.65, delay: index * 0.12 }}
            >
              <small>
                0{index + 1} — {message.relation}
              </small>
              <p>“{message.text}”</p>
              <b>{message.name}</b>
              {message.audio && (
                <VoiceNotePlayer
                  src={message.audio}
                  label={`LISTEN · ${message.relation.toUpperCase()}`}
                  variant="dark"
                />
              )}
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Footer({ onReplay }) {
  return (
    <footer className="closing">
      <motion.span
        className="closing-star"
        animate={{ rotate: 360 }}
        transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
      >
        ✳
      </motion.span>
      <p className="eyebrow">END OF REEL · AND THE STORY CONTINUES</p>
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.8 }}
      >
        Fifty years behind you.
        <br />
        <i>A lifetime ahead.</i>
      </motion.h2>
      <p className="closing-copy">
        The best chapters are never really behind us. They're the ones we haven't written yet.
      </p>
      <div className="closing-rule" />
      <strong>HAPPY 50TH BIRTHDAY, PAPA.</strong>
      <small>30 · 12 · 2026</small>
      <a
        href="#top"
        onClick={(e) => {
          e.preventDefault();
          onReplay();
        }}
      >
        REPLAY THE FILM ↑
      </a>
      <span className="made-with">DIRECTED BY LOVE · STARRING CHANDER · EST. 1976</span>
    </footer>
  );
}

function Story({ soundEnabled, onToggleSound }) {
  const [lightboxState, setLightboxState] = useState(null); // { list, index }
  const [isPlaying, setIsPlaying] = useState(false);

  const togglePlay = useCallback((forcedState) => {
    setIsPlaying((prev) => (typeof forcedState === 'boolean' ? forcedState : !prev));
  }, []);

  const activePhoto = lightboxState ? lightboxState.list[lightboxState.index] : null;
  const currentIndex = lightboxState ? lightboxState.index : -1;
  const totalInList = lightboxState ? lightboxState.list.length : 0;

  const handlePrev = useCallback(() => {
    setLightboxState((prev) => {
      if (!prev || prev.list.length === 0) return prev;
      return { ...prev, index: (prev.index - 1 + prev.list.length) % prev.list.length };
    });
  }, []);

  const handleNext = useCallback(() => {
    setLightboxState((prev) => {
      if (!prev || prev.list.length === 0) return prev;
      return { ...prev, index: (prev.index + 1) % prev.list.length };
    });
  }, []);

  const handleReplay = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <motion.div
      className="story"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="global-film-grain" aria-hidden="true" />
      <Header
        isPlaying={isPlaying}
        onTogglePlay={togglePlay}
        soundEnabled={soundEnabled}
        onToggleSound={onToggleSound}
      />
      <Hero onStartFilm={() => togglePlay(true)} />
      <Timeline onSelectImage={setLightboxState} />
      <FilmReelStrip
        photos={chapters.map((c) => ({
          id: `stage-${c.id}`,
          year: c.years,
          caption: c.title,
          category: c.eyebrow,
          image: c.image,
        }))}
        onSelectPhoto={setLightboxState}
      />
      <Gallery onSelectPhoto={setLightboxState} />
      <Footer onReplay={handleReplay} />
      <CinemaReelHUD
        isPlaying={isPlaying}
        onTogglePlay={togglePlay}
        soundEnabled={soundEnabled}
        onToggleSound={onToggleSound}
        totalFrames={photos.length}
      />
      <CinemaLightbox
        active={activePhoto}
        onClose={() => setLightboxState(null)}
        onPrev={handlePrev}
        onNext={handleNext}
        currentIndex={currentIndex}
        total={totalInList}
      />
    </motion.div>
  );
}

export default function App() {
  const [opened, setOpened] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);

  const handleStartSound = useCallback(() => {
    soundscape.startSoundtrack();
    setSoundEnabled(true);
  }, []);

  const handleToggleSound = useCallback(() => {
    const next = soundscape.toggleSoundtrack();
    setSoundEnabled(next);
  }, []);

  return (
    <AnimatePresence mode="wait">
      {opened ? (
        <Story key="story" soundEnabled={soundEnabled} onToggleSound={handleToggleSound} />
      ) : (
        <OpeningBook key="opening" onOpen={() => setOpened(true)} onStartSound={handleStartSound} />
      )}
    </AnimatePresence>
  );
}
