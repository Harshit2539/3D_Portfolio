import { useEffect, useRef, useState } from 'react';
import Nav from './components/Nav.jsx';
import HoldButton from './components/HoldButton.jsx';
import Hero from './sections/Hero.jsx';
import About from './sections/About.jsx';
import Skills from './sections/Skills.jsx';
import Projects from './sections/Projects.jsx';
import Journey from './sections/Journey.jsx';
import Credentials from './sections/Credentials.jsx';
import Practice from './sections/Practice.jsx';
import Contact from './sections/Contact.jsx';
import Footer from './sections/Footer.jsx';
import { startExperience } from './experience/index.js';

export default function App() {
  const root = useRef(null);
  const canvas = useRef(null);
  const [step, setStep] = useState({ floor: 0, relief: 0, section: 'hero' });
  const [api, setApi] = useState(null);

  useEffect(() => {
    const patch = (next) => setStep((s) => (Object.keys(next).every((k) => s[k] === next[k]) ? s : { ...s, ...next }));
    const experience = startExperience({ root: root.current, canvas: canvas.current, onStep: patch });
    setApi(experience);
    return () => experience.destroy();
  }, []);

  const go = (id, at) => api?.go(id, at);

  return (
    <div ref={root}>
      <a className="skip" href="#work">Skip to projects</a>
      <canvas ref={canvas} className="world" aria-hidden="true" />
      <Nav section={step.section} go={go} />
      <main>
        <Hero />
        <About />
        <Skills active={step.floor} go={go} />
        <Projects />
        <Journey />
        <Credentials />
        <Practice active={step.relief} go={go} />
        <Contact />
      </main>
      <Footer go={go} />
      <HoldButton hold={(on) => api?.hold(on)} />
    </div>
  );
}
