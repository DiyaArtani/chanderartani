import { useRef } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { Film } from 'lucide-react';

export default function FilmReelStrip({ photos, onSelectPhoto }) {
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 24,
    mass: 0.4,
  });

  // Scrub the horizontal filmstrip as the user scrolls vertically
  const trackX = useTransform(smoothProgress, [0, 1], ['6vw', '-58vw']);
  const sprocketX = useTransform(smoothProgress, [0, 1], ['0px', '-320px']);
  const beamOpacity = useTransform(smoothProgress, [0, 0.2, 0.8, 1], [0.25, 0.7, 0.7, 0.25]);
  const reelRotation = useTransform(smoothProgress, [0, 1], [0, 540]);

  return (
    <section ref={sectionRef} className="filmreel-section" id="reel">
      <div className="filmreel-sticky">
        <motion.div className="projector-beam" style={{ opacity: beamOpacity }} aria-hidden="true" />

        <div className="filmreel-header">
          <div>
            <p className="eyebrow">REEL 02 · MOVING PICTURES</p>
            <h2>
              A life in <i>motion.</i>
            </h2>
          </div>
          <div className="reel-badge">
            <motion.span className="reel-icon" style={{ rotate: reelRotation }}>
              <Film size={16} />
            </motion.span>
            <span>35MM ARCHIVE · SCROLL TO PROJECT</span>
          </div>
        </div>

        {/* Perforated 35mm Filmstrip */}
        <div className="celluloid-stage">
          <motion.div className="sprocket-row top" style={{ x: sprocketX }} aria-hidden="true" />

          <motion.div className="film-track" style={{ x: trackX }}>
            {/* Leader Slate */}
            <div className="film-slate">
              <span>KODAK 50 · 1976</span>
              <strong>CHANDER</strong>
              <small>ROLL 01 / 50 YEARS</small>
            </div>

            {photos.map((photo, index) => (
              <motion.button
                key={photo.id}
                type="button"
                className="film-frame-card"
                onClick={() => onSelectPhoto({ list: photos, index })}
                whileHover={{ scale: 1.03, y: -4 }}
                transition={{ duration: 0.3 }}
              >
                <div className="film-frame-meta">
                  <span>STAGE {String(index + 1).padStart(2, '0')}</span>
                  <span>{photo.year}</span>
                </div>
                <div className="film-frame-img-wrap">
                  <img src={photo.image} alt={photo.caption} loading="lazy" />
                  <div className="film-frame-vignette" />
                </div>
                <div className="film-frame-caption">
                  <b>{photo.caption}</b>
                  <small>{photo.category}</small>
                </div>
              </motion.button>
            ))}

            {/* End Slate */}
            <div className="film-slate end">
              <span>TO BE CONTINUED</span>
              <strong>2026+</strong>
              <small>THE BEST IS YET TO COME</small>
            </div>
          </motion.div>

          <motion.div className="sprocket-row bottom" style={{ x: sprocketX }} aria-hidden="true" />
        </div>

        <div className="filmreel-footer">
          <div className="reel-scrubber-track">
            <motion.div className="reel-scrubber-fill" style={{ scaleX: smoothProgress }} />
          </div>
          <span>KEEP SCROLLING TO ADVANCE THE FILM · CLICK ANY FRAME TO ENLARGE</span>
        </div>
      </div>
    </section>
  );
}
