import { credentials, person } from '../data/portfolio.js';
import Arrow from '../components/Arrow.jsx';

export default function Credentials() {
  return (
    <section className="credentials" id="credentials" data-section="credentials" aria-labelledby="cred-h">
      <h2 id="cred-h" data-rise>Research and certificates</h2>
      <ul data-rows>
        {credentials.map((c) => {
          const body = <><span className="t">{c.title}</span><span className="by">{c.by}</span></>;
          return (
            <li key={c.title}>
              {c.href ? <a href={c.href} target="_blank" rel="noreferrer">{body}<Arrow /></a> : <div>{body}</div>}
            </li>
          );
        })}
      </ul>
      <a className="btn" href={person.resume} target="_blank" rel="noreferrer">Read the full resume</a>
    </section>
  );
}
