import { about } from '../data/portfolio.js';

export default function About() {
  return (
    <section className="scene about" id="about" data-section="about" aria-labelledby="about-h">
      <div className="stage">
        <h2 id="about-h" className="sr">About</h2>
        <div className="beats">
          {about.beats.map((b) => <p className="beat" key={b}>{b}</p>)}
        </div>
        <dl className="facts">
          {about.facts.map(([k, v]) => (
            <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
      </div>
    </section>
  );
}
