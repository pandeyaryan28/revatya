import { ArrowRight, ArrowUpRight, ChevronDown, List, Map } from 'lucide-react';
import { useRef, useState, type CSSProperties } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useScrollSection } from '../hooks/useScrollSection';
import { CITY_DISTRICTS, HOME_CONTENT, RESEARCH_PROGRAMMES, type CityDistrict } from '../data/siteContent';

// Percentages of the atlas's 1.36:1 crop, aligned to the ring and the docking hub.
const locations: Record<string, [number, number]> = {
  habitation: [70, 12],
  'orbital-port': [56, 46],
  research: [26, 30],
  manufacturing: [16, 57],
  'energy-thermal': [80, 34],
  'life-support': [49, 79],
  'construction-maintenance': [88, 52],
  'shared-environments': [25, 77],
};

const guides: Record<string, string> = {
  habitation: 'A quiet room and a regular sleep cycle matter as much in orbit as on Earth. Private quarters could sit close to medical support and a sheltered place to ride out a solar storm.',
  'orbital-port': 'A ship arrives with new crew and supplies. A separate cargo route could move experiments into cold storage while people pass through to the living quarters.',
  research: 'A docking manoeuvre could disturb a delicate experiment. A laboratory isolated from vibration would let scientists on Earth run studies alongside a small crew in orbit.',
  manufacturing: 'A workshop in orbit could grow crystals or draw optical fibre. Its power demand, waste heat and safety needs would shape where it sits in the city.',
  'energy-thermal': 'Solar panels would collect energy in daylight. Batteries could keep essential systems running in Earth’s shadow, while radiator panels release heat into space.',
  'life-support': 'Every breath and every glass of water would depend on this district. The design explores how to recover water, replenish oxygen and isolate a fault before it spreads.',
  'construction-maintenance': 'Robotic arms and inspection cameras could help crews find a damaged panel, replace a shield or attach a new module without shutting down neighbouring districts.',
  'shared-environments': 'A place to eat together, exercise or simply watch Earth could give residents a break from work and help them stay connected during long stays.',
};

function DistrictStory({ index, map = false }: { index: number; map?: boolean }) {
  const district = CITY_DISTRICTS[index];
  const research = RESEARCH_PROGRAMMES.find(item => item.id === district.relatedResearchIds[0]);

  return (
    <>
      {map ? <DistrictPhoto image={district.image} /> : (
        <div className="orbital-district__photo">
          <img className="orbital-district__image" src={district.image.src} alt={district.image.alt} loading="lazy" />
        </div>
      )}
      <div className="orbital-district__intro" key={district.id} data-reveal={map ? undefined : 'sequence'}>
        <span className="orbital-kicker">District 0{index + 1} / 08</span>
        <h2 id={district.id + '-heading'}>{district.shortTitle}</h2>
        <p>{guides[district.id]}</p>
        {research && (
          <Link className="orbital-text-link" to={`/research#${research.id}`}>
            {research.title} <ArrowUpRight size={17} />
          </Link>
        )}
      </div>
    </>
  );
}

function DistrictPhoto({ image }: { image: CityDistrict['image'] }) {
  // Keep the decoded image mounted while the next one loads, even on a quick A → B → A change.
  const [ready, setReady] = useState<{ image: CityDistrict['image']; key: number }[]>([]);
  const last = ready.at(-1);
  const loading = last?.image !== image;
  const layers = loading ? [...ready.slice(-1), { image, key: (last?.key ?? 0) + 1 }] : ready;
  return (
    <div className="orbital-district__photo" data-reveal="image">
      {layers.map(({ image: layer, key }) => (
        <img
          key={key + layer.src}
          className="orbital-district__image"
          src={layer.src}
          alt={layer === image ? layer.alt : ''}
          loading="lazy"
          onLoad={layer === image && loading ? () => setReady(layers) : undefined}
          onError={layer === image && loading ? () => setReady([{ image, key }]) : undefined}
          data-pending={layer === image && loading}
        />
      ))}
    </div>
  );
}

function DistrictMap({ active, select }: { active: string; select: (id: string) => void }) {
  const exterior = HOME_CONTENT.cityConcept.perspectives[0];
  return (
    <div className="orbital-map">
      <div className="orbital-map__image">
        <img src={exterior.src} alt={exterior.alt} />
        {CITY_DISTRICTS.map(({ id, shortTitle }, index) => {
          const [x, y] = locations[id];
          return (
            <button
              type="button"
              key={id}
              aria-label={shortTitle}
              aria-pressed={active === id}
              aria-controls="district-info"
              style={{ left: `${x}%`, top: `${y}%` }}
              onClick={() => select(id)}
            >
              <span>0{index + 1}</span>
              <span aria-hidden="true">{shortTitle}</span>
            </button>
          );
        })}
      </div>
      <p>Concept rendering. Select a numbered point to explore a district.</p>
    </div>
  );
}

export function DistrictExplorer({ map = false }: { map?: boolean }) {
  const { hash } = useLocation();
  const navigate = useNavigate();
  const panel = useRef<HTMLElement>(null);
  const stories = useRef<HTMLDivElement>(null);
  const initial = Math.max(0, CITY_DISTRICTS.findIndex(district => district.id === hash.slice(1)));
  const { current: visible } = useScrollSection(stories, initial);
  const selected = map ? initial : visible;
  const district = CITY_DISTRICTS[selected];
  const select = (id: string) => {
    if (!map) {
      navigate('#' + id, { state: { scrollToSection: true } });
      return;
    }
    const top = panel.current?.getBoundingClientRect().top ?? 0;
    const preserveDistrictView = top >= 74 && top < window.innerHeight * .72;
    navigate(`#${id}`, { replace: true, state: { preserveDistrictView } });
  };
  const Heading = map ? 'h1' : 'h2';

  return (
    <section className={`orbital-explorer${map ? ' orbital-explorer--map' : ''}`}>
      <div className="orbital-explorer__intro" id="districts">
        <div className={map ? 'page-intro' : undefined} data-reveal={map ? undefined : ''}>
          <span className="orbital-kicker">{map ? 'Interactive map' : 'City plan'}</span>
          <Heading>{map ? 'City atlas.' : 'Eight districts.'}</Heading>
        </div>
        <Link className="pill pill--line" to={`${map ? '/city' : '/city-atlas'}#${district.id}`}>
          {map ? <><List size={18} /> District list</> : <><Map size={18} /> City atlas</>}
        </Link>
      </div>
      <div id={map ? district.id : undefined} className="orbital-explorer__grid">
        <div className="orbital-explorer__nav">
          {map ? (
            <DistrictMap active={district.id} select={select} />
          ) : (
            <div className="orbital-index" data-reveal="sequence" role="group" aria-label="Select a district">
              {CITY_DISTRICTS.map(({ id, shortTitle }, i) => (
                <button
                  key={id}
                  type="button"
                  style={{ '--district-order': i } as CSSProperties}
                  aria-pressed={i === selected}
                  aria-controls={id}
                  onClick={() => select(id)}
                >
                  <span className="orbital-kicker">0{i + 1}</span>
                  {shortTitle}
                  <ArrowRight size={20} />
                </button>
              ))}
            </div>
          )}
          <div className="orbital-picker">
            <select aria-label="Choose a district" value={district.id} onChange={event => select(event.target.value)}>
              {CITY_DISTRICTS.map(({ id, shortTitle }, i) => (
                <option value={id} key={id}>0{i + 1}　{shortTitle}</option>
              ))}
            </select>
            <ChevronDown aria-hidden="true" size={18} />
          </div>
        </div>
        {map ? (
          <article id="district-info" className="orbital-district" ref={panel} aria-live="polite">
            <DistrictStory index={selected} map />
          </article>
        ) : (
          <div className="district-stories" ref={stories}>
            {CITY_DISTRICTS.map(({ id }, index) => (
              <article key={id} id={id} className="orbital-district" aria-labelledby={id + '-heading'}>
                <DistrictStory index={index} />
              </article>
            ))}
          </div>
        )}
      </div>
      <Link className="orbital-next" data-reveal to="/applications">Life and work in orbit <ArrowUpRight strokeWidth={1.3} /></Link>
    </section>
  );
}
