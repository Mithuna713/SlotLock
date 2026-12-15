import { useState } from 'react';

const ITEMS = [
  ['How long can I hold a slot?', 'A held slot is reserved for you for 2 minutes. If you do not confirm in that time, it becomes available again.'],
  ['What if two people click the same slot together?', 'Only one of them gets it. The booking is checked and saved in one atomic database step, so the other person is told the slot was just taken.'],
  ['Who can confirm a held slot?', 'Only the person who holds it, and only before the hold expires.'],
  ['Can I see my bookings?', 'Yes. Open My bookings to see the slots you have held or booked.'],
  ['Which halls and labs can I book?', 'Seminar Hall 1 and 2, Ragam Hall, Geetham Hall, HPC Lab, NMS Lab, Oracle Lab, Hall 360 and the Auditorium.'],
];

export default function FAQ() {
  const [open, setOpen] = useState(0);
  return (
    <div className="book">
      <div className="page-head">
        <h1>Frequently asked questions</h1>
        <p>Quick answers about holding and booking slots.</p>
      </div>
      <div className="faq">
        {ITEMS.map(([q, a], i) => (
          <div key={q} className={`faq-item ${open === i ? 'open' : ''}`}>
            <button className="faq-q" onClick={() => setOpen(open === i ? -1 : i)}>
              <span>{q}</span>
              <span className="faq-icon">{open === i ? '−' : '+'}</span>
            </button>
            {open === i && <p className="faq-a">{a}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}