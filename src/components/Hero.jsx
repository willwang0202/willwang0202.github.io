import { useEffect, useState } from 'react';
import { PROFILE } from '../content.js';
import { Icon } from './Icon.jsx';

const TIME_ZONE = 'America/Los_Angeles';

/* His local time, so a reader knows whether a reply is likely
   today. Rendered after hydration; the prerendered page shows
   the time zone instead of a time that would be wrong. */
function LocalTime() {
  const [text, setText] = useState('Pacific time');

  useEffect(() => {
    let formatter;
    try {
      formatter = new Intl.DateTimeFormat('en-US', {
        timeZone: TIME_ZONE,
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
        timeZoneName: 'short'
      });
    } catch {
      return undefined;
    }
    const tick = () => setText(formatter.format(new Date()));
    tick();
    const id = window.setInterval(tick, 15000);
    return () => window.clearInterval(id);
  }, []);

  return <span className="figure">{text}</span>;
}

/* Elapsed share of the degree's calendar time, not credits. */
function DegreeMeter() {
  const [percent, setPercent] = useState(null);

  useEffect(() => {
    const start = Date.parse(PROFILE.degreeStart);
    const end = Date.parse(PROFILE.degreeEnd);
    const fraction = Math.min(1, Math.max(0, (Date.now() - start) / (end - start)));
    setPercent(Math.round(fraction * 100));
  }, []);

  return (
    <div className="meter-row">
      <div
        className="meter"
        role="progressbar"
        aria-label="Elapsed degree timeline"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent ?? undefined}
      >
        <span className="meter-fill" style={{ width: `${percent ?? 0}%` }} />
      </div>
      <span className="figure">{percent === null ? '—' : `${percent}%`}</span>
    </div>
  );
}

export function Hero() {
  return (
    <section className="hero" data-hero aria-labelledby="hero-name">
      <div className="hero-copy">
        <div className="hero-copy-inner" data-shade="copy">
        <p className="availability"><span className="pulse" aria-hidden="true" />{PROFILE.availability}</p>
        <h1 className="hero-name" id="hero-name">{PROFILE.name}</h1>
        <p className="hero-role">{PROFILE.role}</p>
        <p className="hero-intro">{PROFILE.intro}</p>
        <div className="hero-actions">
          <a className="btn btn--primary" href="#experience">
            Explore my experience
            <Icon name="arrow-down" />
          </a>
          <a className="btn btn--quiet" href={PROFILE.github} target="_blank" rel="noopener">
            <Icon name="github" />
            GitHub
          </a>
        </div>
        </div>
      </div>

      <dl className="hero-facts" aria-label="Profile at a glance">
        <div className="fact">
          <dt>Based in {PROFILE.location}</dt>
          <dd><LocalTime /></dd>
        </div>
        <div className="fact">
          <dt>{PROFILE.school}</dt>
          <dd>{PROFILE.degree}<span className="fact-sub">{PROFILE.degreeSpan}</span></dd>
        </div>
        <div className="fact">
          <dt>Degree timeline</dt>
          <dd><DegreeMeter /></dd>
        </div>
      </dl>
    </section>
  );
}
