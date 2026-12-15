import { useState } from 'react';

export default function CookieBanner() {
  const [choice, setChoice] = useState(localStorage.getItem('slotlock-cookies'));

  const decide = (value) => {
    localStorage.setItem('slotlock-cookies', value);
    setChoice(value);
  };

  if (choice) return null;

  return (
    <div className="cookie" role="dialog" aria-label="Cookie consent">
      <div>
        <b>We use cookies</b>
        <p>
          SlotLock uses essential cookies to keep you signed in and remember your preferences.
          You can accept or decline optional cookies.
        </p>
      </div>
      <div className="cookie-actions">
        <button className="btn-outline" onClick={() => decide('declined')}>Decline</button>
        <button onClick={() => decide('accepted')}>Accept</button>
      </div>
    </div>
  );
}