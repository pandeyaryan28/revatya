import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import { Pause, Play } from 'lucide-react';
import './background-film.css';

type Connection = EventTarget & { saveData?: boolean };

export function BackgroundFilm({ menuOpen }: { menuOpen: boolean }) {
  const { pathname } = useLocation();
  const video = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);
  const [allowed, setAllowed] = useState(false);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const connection = (navigator as Navigator & { connection?: Connection }).connection;
    const check = () => setAllowed(!motion.matches && !connection?.saveData);
    check();
    motion.addEventListener('change', check);
    connection?.addEventListener('change', check);
    return () => {
      motion.removeEventListener('change', check);
      connection?.removeEventListener('change', check);
    };
  }, []);

  useEffect(() => {
    // The full-screen homepage and city galleries already have their own artwork.
    const section = document.querySelector('.home-story, .orbital-explorer')
      ?? document.getElementById('main-content');
    if (!section || typeof IntersectionObserver !== 'function') return;
    const hero = document.querySelector('.orbit-hero');
    let onScreen = false;
    const check = () => setVisible(onScreen && !document.hidden && !hero?.querySelector('.film'));
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      check();
    }, { rootMargin: '0px 0px -80px' });
    observer.observe(section);
    const dialog = new MutationObserver(check);
    if (hero) dialog.observe(hero, { childList: true });
    document.addEventListener('visibilitychange', check);
    return () => {
      observer.disconnect();
      dialog.disconnect();
      document.removeEventListener('visibilitychange', check);
      setVisible(false);
    };
  }, [pathname]);

  const active = allowed && visible && !menuOpen && !failed;
  const playing = active && !paused;
  useEffect(() => {
    const player = video.current;
    if (!player || !playing) return;
    let current = true;
    player.play().catch(() => {
      if (current) setPaused(true);
    });
    return () => {
      current = false;
      player.pause();
    };
  }, [playing]);

  if (!allowed || failed) return null;
  const label = paused ? 'Play background video' : 'Pause background video';
  return (
    <>
      {/* Keep a single decoder across pages, outside the filtered navigation bar. */}
      {(active || ready) && createPortal(
        <div className="background-film" data-ready={ready} aria-hidden="true">
          <video ref={video} src="/video/orbit-ambient.mp4" muted playsInline loop
            preload="none" disablePictureInPicture tabIndex={-1}
            onPlaying={() => setReady(true)} onError={() => setFailed(true)} />
        </div>,
        document.body,
      )}
      {active && (
        <button type="button" className="round-button background-toggle"
          aria-label={label} title={label} onClick={() => setPaused(value => !value)}>
          {paused ? <Play size={15} /> : <Pause size={15} />}
        </button>
      )}
    </>
  );
}
