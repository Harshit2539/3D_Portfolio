import { useState } from 'react';
import { person } from '../data/portfolio.js';
import Arrow from '../components/Arrow.jsx';

const EMPTY = { name: '', email: '', subject: '', message: '' };

async function post(name, body) {
  const res = await fetch(`/.netlify/functions/${name}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) throw new Error(data.message || 'Request failed');
  return data;
}

export default function Contact() {
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(null);
  const [note, setNote] = useState(null);
  const [copied, setCopied] = useState(false);
  const set = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const draft = async () => {
    if (!form.name.trim() || !form.subject.trim()) {
      setNote({ bad: true, text: 'Add your name and a subject first, then I can draft it.' });
      return;
    }
    setBusy('draft');
    setNote(null);
    try {
      const { message } = await post('generate-message', { name: form.name, subject: form.subject });
      setForm((f) => ({ ...f, message }));
    } catch {
      setNote({ bad: true, text: 'The draft didn’t come through. You can write the message yourself.' });
    }
    setBusy(null);
  };

  const send = async (e) => {
    e.preventDefault();
    setBusy('send');
    setNote(null);
    try {
      await post('contact', form);
      setForm(EMPTY);
      setNote({ text: 'Message sent. A confirmation is on its way to your inbox.' });
    } catch {
      setNote({ bad: true, text: `The message didn’t send. Please email ${person.email} instead.` });
    }
    setBusy(null);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(person.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${person.email}`;
    }
  };

  return (
    <section className="contact" id="contact" data-section="contact" aria-labelledby="contact-h">
      <h2 id="contact-h">Let’s connect</h2>
      <div className="reach">
        <div className="direct" data-rows>
          <a className="mail" href={`mailto:${person.email}`}>{person.email}</a>
          <button type="button" className="btn" onClick={copy}>{copied ? 'Copied' : 'Copy email'}</button>
          <p className="social">
            <a href={person.linkedin} target="_blank" rel="noreferrer">LinkedIn<Arrow /></a>
            <a href={person.github} target="_blank" rel="noreferrer">GitHub<Arrow /></a>
            <a href={person.resume} target="_blank" rel="noreferrer">Resume<Arrow /></a>
          </p>
        </div>
        <form onSubmit={send} data-ui>
          <div className="pair">
            <label>Your name<input name="name" autoComplete="name" required value={form.name} onChange={set} /></label>
            <label>Your email<input name="email" type="email" autoComplete="email" required value={form.email} onChange={set} /></label>
          </div>
          <label>Subject<input name="subject" required value={form.subject} onChange={set} /></label>
          <label>Message<textarea name="message" rows="4" required value={form.message} onChange={set} /></label>
          <div className="actions">
            <button className="btn solid" type="submit" disabled={!!busy}>{busy === 'send' ? 'Sending' : 'Send message'}</button>
            <button className="btn" type="button" onClick={draft} disabled={!!busy}>{busy === 'draft' ? 'Drafting' : 'Draft it with AI'}</button>
          </div>
          <p className={`note${note?.bad ? ' bad' : ''}`} role="status">{note?.text}</p>
        </form>
      </div>
    </section>
  );
}
