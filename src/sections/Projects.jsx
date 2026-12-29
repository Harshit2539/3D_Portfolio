import { projects } from '../data/portfolio.js';
import { ROOMS } from '../world/rooms.js';
import Arrow from '../components/Arrow.jsx';

export default function Projects() {
  return (
    <div className="work">
      {projects.map((p, i) => (
        <section className={`scene project ${p.id}`} id={i === 0 ? 'work' : p.id} data-section={p.id} key={p.id} aria-labelledby={`${p.id}-h`}>
          <div className="stage">
            {p.id === 'takeoff' && (
              <div className="rooms" aria-hidden="true">
                {ROOMS.map((r, n) => <span key={n} data-room>{r.name}<b>{r.area} m²</b></span>)}
              </div>
            )}
            <div className="head">
              {i === 0 && <h2>Selected work</h2>}
              <h3 id={`${p.id}-h`}>{p.title}</h3>
            </div>
            <div className="body">
              <div className="swap">
                <div className="sum">
                  <p className="full">{p.full}</p>
                  <p>{p.line}</p>
                </div>
                <ul className="more">{p.details.map((d) => <li key={d}>{d}</li>)}</ul>
              </div>
              <div className="meta">
                <p className="stack">{p.stack.join(', ')}</p>
                <p className="links">
                  {p.live && <a href={p.live} target="_blank" rel="noreferrer">Open the app<Arrow /></a>}
                  <a href={p.code} target="_blank" rel="noreferrer">View the code<Arrow /></a>
                </p>
              </div>
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}
