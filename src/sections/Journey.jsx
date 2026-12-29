import { journey } from '../data/portfolio.js';

export default function Journey() {
  return (
    <section className="scene journey" id="journey" data-section="journey" aria-labelledby="journey-h">
      <div className="stage">
        <h2 id="journey-h">The climb so far</h2>
        <ol>
          {journey.map((s, i) => (
            <li className={`stop ${i % 2 ? 'left' : 'right'}`} key={s.title}>
              <p className="when">{s.when}</p>
              <h3>{s.title}</h3>
              <p className="role">{s.role}, {s.where}</p>
              <ul>{s.points.map((p) => <li key={p}>{p}</li>)}</ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
