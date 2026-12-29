import { practice } from '../data/portfolio.js';

export default function Practice({ active, go }) {
  return (
    <section className="scene practice" id="practice" data-section="field" aria-labelledby="practice-h">
      <div className="stage">
        <h2 id="practice-h">What I do</h2>
        <ul>
          {practice.map((c, i) => (
            <li key={c.title} className={i === active ? 'on' : ''}>
              <button type="button" aria-expanded={i === active} onClick={() => go('field', (i + 0.5) / practice.length)}>{c.title}</button>
              <div className="shelf"><p>{c.text}</p></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
