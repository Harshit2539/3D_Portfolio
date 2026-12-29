import { skills, projects } from '../data/portfolio.js';

// Where each skill was put to work, read from the project stacks.
const usedIn = (item) => projects.filter((p) => p.stack.some((s) => s === item || (item === 'Laravel' && s.startsWith('Laravel')))).map((p) => p.title);

export default function Skills({ active, go }) {
  return (
    <section className="scene skills" id="skills" data-section="skills" aria-labelledby="skills-h">
      <div className="stage">
        <h2 id="skills-h">Six floors of skills</h2>
        <ul className="floors">
          {skills.map((s, i) => (
            <li key={s.name} className={i === active ? 'on' : ''}>
              <button type="button" aria-expanded={i === active} onClick={() => go('skills', (i + 0.5) / skills.length)}>{s.name}</button>
              <div className="shelf" inert={i !== active}>
                <ul>
                  {s.items.map((item) => {
                    const used = usedIn(item);
                    return (
                      <li key={item} className={used.length ? 'used' : ''} tabIndex={used.length ? 0 : undefined} data-ui={used.length ? '' : undefined}>
                        {item}
                        {used.length > 0 && <span className="used-in">Used in {used.join(', ')}</span>}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
