import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Gift, Printer, Sparkles } from 'lucide-react';
import { soundscape } from '../utils/soundscape.js';

const CONFETTI = Array.from({ length: 24 }, (_, i) => {
  const angle = (i / 24) * Math.PI * 2;
  const distance = 90 + (i % 4) * 45;
  return {
    id: i,
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance - 30,
    rotate: (i % 2 ? 1 : -1) * (120 + i * 18),
    color: i % 4 === 0 ? '#bd956a' : i % 4 === 1 ? '#8e623b' : i % 4 === 2 ? '#efe7de' : '#edf2f5',
    size: 5 + (i % 3) * 2.5,
  };
});

export default function SurpriseFinale({ surprise }) {
  const [revealed, setRevealed] = useState(false);

  const handleReveal = () => {
    if (revealed) return;
    setRevealed(true);
    soundscape.playCelebrationChime();
  };

  return (
    <div className="surprise-finale">
      <AnimatePresence mode="wait">
        {!revealed ? (
          <motion.button
            key="trigger"
            type="button"
            className="surprise-trigger"
            onClick={handleReveal}
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.98 }}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <Gift size={16} />
            <span>OPEN YOUR 50TH SURPRISE</span>
            <Sparkles size={14} />
          </motion.button>
        ) : (
          <motion.div
            key="card"
            className="surprise-card-wrap"
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Golden confetti burst */}
            <div className="confetti-burst" aria-hidden="true">
              {CONFETTI.map((p) => (
                <motion.span
                  key={p.id}
                  className="confetti-dot"
                  style={{
                    backgroundColor: p.color,
                    width: p.size,
                    height: p.size,
                  }}
                  initial={{ x: 0, y: 0, opacity: 1, scale: 0 }}
                  animate={{
                    x: p.x,
                    y: p.y,
                    rotate: p.rotate,
                    opacity: [1, 1, 0],
                    scale: [0.5, 1.2, 0.7],
                  }}
                  transition={{ duration: 1.45, ease: [0.16, 1, 0.3, 1] }}
                />
              ))}
            </div>

            <div className="surprise-card">
              <span className="surprise-kicker">{surprise.kicker}</span>
              <h3>{surprise.title}</h3>
              <p>{surprise.description}</p>
              <div className="surprise-actions">
                <button
                  type="button"
                  className="keepsake-print-btn"
                  onClick={() => window.print()}
                >
                  <Printer size={13} />
                  <span>SAVE AS KEEPSAKE PDF</span>
                </button>
              </div>
              <small className="surprise-edit-hint">
                EDIT THIS SURPRISE IN src/data/content.js WHEN YOU'RE READY
              </small>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
