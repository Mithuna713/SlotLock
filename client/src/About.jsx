export default function About() {
  return (
    <div className="book">
      <div className="page-head">
        <h1>About SlotLock</h1>
        <p>A booking system built so two people can never get the same slot.</p>
      </div>

      <div className="panel">
        <h3>The problem</h3>
        <p className="text">
          When two people try to book the same hall at the same moment, a normal system can give it to both.
          SlotLock prevents this by checking and updating the slot in one atomic database operation.
        </p>
      </div>

      <div className="panel">
        <h3>How it works</h3>
        <p className="text">
          A free slot can be held for 2 minutes. Only the person who holds it can confirm it, and only before the
          hold expires. An expired hold counts as available again.
        </p>
      </div>

      <div className="panel">
        <h3>Built with</h3>
        <div className="chips-row">
          {['React', 'Node.js', 'Express', 'MongoDB', 'Mongoose'].map((t) => (
            <span key={t} className="chip-tag">{t}</span>
          ))}
        </div>
      </div>
    </div>
  );
}