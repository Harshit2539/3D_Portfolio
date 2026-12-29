import { useEffect, useState } from 'react';

const LINKS = [
  ['about', 'About', ['hero', 'about']],
  ['skills', 'Skills', ['skills']],
  ['work', 'Work', ['takeoff', 'campus', 'archive', 'attendance', 'district']],
  ['journey', 'Journey', ['journey', 'credentials']],
  ['practice', 'What I do', ['field']],
  ['contact', 'Contact', ['contact', 'footer']],
];

export default function Nav({ section }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const close = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [open]);

  return (
    <header className={`nav${open ? ' is-open' : ''}`}>
      <a className="mark" href="#top" onClick={() => setOpen(false)}>Harsh Tyagi</a>
      <button className="menu" type="button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
        {open ? 'Close' : 'Menu'}
      </button>
      <nav id="menu" aria-label="Main">
        {LINKS.map(([id, label, scenes]) => (
          <a key={id} href={`#${id}`} aria-current={scenes.includes(section) && section !== 'hero' ? 'true' : undefined} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
      </nav>
    </header>
  );
}
