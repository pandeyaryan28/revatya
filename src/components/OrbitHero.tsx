import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowLeft, ArrowRight, Play, X } from 'lucide-react';
import { HOME_CONTENT } from '../data/siteContent';
import './OrbitHero.css';

const scenes = [
  {
    image: HOME_CONTENT.hero.imageSrc,
    alt: HOME_CONTENT.hero.imageAlt,
    label: 'Humanity’s next frontier',
    title: ['A city', 'beyond Earth.'],
    body: HOME_CONTENT.hero.body,
    href: '/vision', cta: 'Explore the vision',
  },
  {
    image: '/images/hero/gallery.webp',
    alt: 'An imagined public gallery overlooking Earth from the city’s habitat ring.',
    label: 'Inside the city',
    title: ['A home', 'in orbit.'],
    body: 'From private rooms to shared gardens, explore how eight connected districts could support daily life in space.',
    href: '/city', cta: 'Explore the city',
  },
  {
    image: '/images/hero/tide.webp',
    alt: 'An underwater habitat concept with a diver approaching the observation windows.',
    label: 'Underwater research',
    title: ['Beneath', 'the surface.'],
    body: 'An underwater habitat could help us test how people live together and recycle air and water in a sealed environment.',
    href: '/roadmap#stage-02', cta: 'See the roadmap',
  },
];

function Film({ onDismiss }: { onDismiss: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);
  return (
    <dialog ref={dialog} className="film" aria-labelledby="film-title"
      onCancel={onDismiss} onClick={event => { if (event.target === event.currentTarget) onDismiss(); }}>
      <div className="film-screen">
        <div className="film-bar">
          <h2 id="film-title">Revatya <span> / </span> A city beyond Earth</h2>
          <button type="button" onClick={onDismiss} className="round-button" aria-label="Close film"><X size={20} /></button>
        </div>
        {error ? <p className="film-error">The film couldn’t load. <Link to="/city">View the city gallery instead</Link></p> :
          <video aria-label="Silent concept film of an observation deck, a docking spacecraft and the orbital city above Earth"
            controls autoPlay playsInline src={HOME_CONTENT.hero.videoSrc} poster="/images/background/orbital-city-scroll-poster.webp"
            onError={() => setError(true)} />}
      </div>
    </dialog>
  );
}

export function OrbitHero() {
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const playerButton = useRef<HTMLButtonElement>(null);
  const scene = scenes[current];
  function dismissFilm() {
    setPlaying(false);
    requestAnimationFrame(() => playerButton.current?.focus({ preventScroll: true }));
  }
  const start = useRef<{x: number, y: number} | null>(null);
  const go = (step: number) => setCurrent(index => (index + step + scenes.length) % scenes.length);

  return (
    <section className="orbit-hero" aria-label="Revatya’s vision" aria-roledescription="carousel"
      onKeyDown={e => {
        if (playing) return;
        if (e.key === 'ArrowRight') go(1);
        if (e.key === 'ArrowLeft') go(-1);
      }}
      onTouchStart={e => {
        const t = e.touches[0];
        start.current = { x: t.clientX, y: t.clientY };
      }}
      onTouchEnd={e => {
        if (!start.current || playing) return;
        const t = e.changedTouches[0];
        const dx = t.clientX - start.current.x;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(t.clientY - start.current.y) * 1.6) go(dx > 0 ? -1 : 1);
        start.current = null;
      }}>
      <div className="scene-back">
        {scenes.map((item, i) => (
          <img key={item.image} className={`scene scene-${i}${current === i ? ' is-active' : ''}`}
            src={item.image} alt={item.alt} aria-hidden={current !== i}
            fetchPriority={i === 0 ? 'high' : 'low'} />
        ))}
      </div>
      <div className="scene-foreground">
        <div className="scene-copy" aria-live="polite" aria-atomic="true">
          <div key={current} className="scene-words">
            <p className="scene-label">{scene.label}</p>
            <h1><span>{scene.title[0]}</span> <br /><span>{scene.title[1]}</span></h1>
            <p className="scene-description">{scene.body}</p>
          </div>
        </div>
        <div className="scene-actions">
          <Link to={scene.href} className="pill">{scene.cta} <ArrowRight size={19} /></Link>
          <button ref={playerButton} className="play-film" onClick={() => setPlaying(true)} type="button" aria-haspopup="dialog">
            <span><Play size={15} fill="currentColor" strokeWidth={1} /></span>Watch film
          </button>
        </div>
      </div>
      <div className="scene-controls">
        <Link className="discover" to="#overview" state={{ scrollToSection: true }}><ArrowDown size={19} /> <span>Scroll to explore</span></Link>
        <div className="scene-stepper">
          <div className="scene-count" aria-label={`View ${current + 1} of ${scenes.length}`}>
            <span>0{current+1}</span>
            <i><b style={{ transform: `translateX(${current * 100}%)` }} /></i>
            <span>0{scenes.length}</span>
          </div>
          <button className="round-button" type="button" onClick={() => go(-1)} aria-label="Previous view"><ArrowLeft size={19} /></button>
          <button className="round-button" type="button" onClick={() => go(1)} aria-label="Next view"><ArrowRight size={19} /></button>
        </div>
      </div>
      {playing && <Film onDismiss={dismissFilm} />}
    </section>
  );
}
