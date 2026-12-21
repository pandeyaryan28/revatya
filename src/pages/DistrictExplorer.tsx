import { ArrowRight, ArrowUpRight, ChevronDown, List, Map, Plus } from 'lucide-react';
import { useRef, useState, type CSSProperties } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { APPLICATIONS_LIST, CITY_DISTRICTS, HOME_CONTENT, RESEARCH_PROGRAMMES, type CityDistrict } from '../data/siteContent';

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

function DistrictNotes({ district }: { district: CityDistrict }) {
  const application = APPLICATIONS_LIST.find(item => item.id === district.relatedApplicationId);
  const related = RESEARCH_PROGRAMMES.filter(item => district.relatedResearchIds.includes(item.id));

  return (
    <>
      <details className="orbital-notes">
        <summary>Systems and dependencies <Plus size={19} /></summary>
        <h3 className="orbital-kicker">Proposed systems</h3>
        <ul>{district.keySystems.map(item => <li key={item}>{item}</li>)}</ul>
        <h3 className="orbital-kicker">Shared infrastructure</h3>
        <ul>{district.dependencies.map(item => <li key={item}>{item}</li>)}</ul>
      </details>
      <details className="orbital-notes">
        <summary>Who it could serve <Plus size={19} /></summary>
        <p>{district.potentialCommercialRole}</p>
        <ul>{district.potentialUsers.map(item => <li key={item}>{item}</li>)}</ul>
        {application && <Link className="orbital-text-link" to={`/applications#${application.id}`}>{application.cardLinkLabel} <ArrowUpRight size={17} /></Link>}
      </details>
      <details className="orbital-notes">
        <summary>Research priorities <Plus size={19} /></summary>
        <ul>{district.engineeringQuestions.map(item => <li key={item}>{item}</li>)}</ul>
        {related.map(item => <Link className="orbital-text-link" key={item.id} to={`/research#${item.id}`}>{item.title} <ArrowUpRight size={17} /></Link>)}
      </details>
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
  const selected = Math.max(0, CITY_DISTRICTS.findIndex(district => district.id === hash.slice(1)));
  const district = CITY_DISTRICTS[selected];
  const select = (id: string) => {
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
      <div id={district.id} className="orbital-explorer__grid">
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
                  aria-controls="district-info"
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
        <article id="district-info" className="orbital-district" ref={panel}>
          <div aria-live="polite">
            <DistrictPhoto image={district.image} />
            <div className="orbital-district__intro" key={district.id}>
              <span className="orbital-kicker">District 0{selected + 1} / 08</span>
              <h2>{district.shortTitle}</h2>
              <p>{guides[district.id]}</p>
            </div>
          </div>
          <DistrictNotes key={district.id} district={district} />
        </article>
      </div>
      <Link className="orbital-next" data-reveal to="/applications">Life and work in orbit <ArrowUpRight strokeWidth={1.3} /></Link>
    </section>
  );
}
