import { Link } from 'react-router-dom';

const RESOURCES = [
  'Seminar Hall 1', 'Seminar Hall 2', 'Ragam Hall', 'Geetham Hall', 'HPC Lab',
  'NMS Lab', 'Oracle Lab', 'Hall 360', 'Auditorium',
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <h1>Book campus halls and labs without clashes.</h1>
        <p>
          Pick a hall or lab, hold a time slot for 2 minutes and confirm it.
          While you hold it, nobody else can take it.
        </p>
        <div className="hero-actions">
          <Link to="/book" className="btn-link">Book a slot</Link>
          <Link to="/about" className="btn-link outline">How it works</Link>
        </div>
      </section>

      <section className="section">
        <h2>How booking works</h2>
        <div className="steps">
          <div className="step"><h3>1. Choose</h3><p>Select a hall or lab and see its live availability.</p></div>
          <div className="step"><h3>2. Hold</h3><p>Hold a free slot. It is reserved for you for 2 minutes.</p></div>
          <div className="step"><h3>3. Confirm</h3><p>Confirm before the timer ends. Otherwise the slot is released.</p></div>
        </div>
      </section>

      <section className="section">
        <h2>Available resources</h2>
        <div className="chips-row">
          {RESOURCES.map((r) => <span key={r} className="chip-tag">{r}</span>)}
        </div>
      </section>
    </>
  );
}