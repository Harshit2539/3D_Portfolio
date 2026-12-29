import { person } from '../data/portfolio.js';

export default function Footer() {
  return (
    <footer className="footer" data-section="footer">
      <div className="base">
        <p>© {new Date().getFullYear()} {person.name}</p>
        <p>{person.base}</p>
        <p><a href="#top">Back to the top</a></p>
      </div>
    </footer>
  );
}
