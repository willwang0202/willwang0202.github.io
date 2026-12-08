import { useEffect, useState } from 'react';
import { PROFILE } from '../content.js';
import { FEED_URL, parseDays, summarize, groupIntoWeeks, monthLabels, describeDay } from '../lib/contributions.js';
import { Icon } from './Icon.jsx';

const DAY_NAMES = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

export function Activity() {
  const [feed, setFeed] = useState({ status: 'loading' });
  const [focusDay, setFocusDay] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 10000);

    fetch(FEED_URL, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Feed responded ${response.status}`);
        return response.json();
      })
      .then((payload) => {
        const days = parseDays(payload);
        if (!days.length) throw new Error('Feed returned no usable days');
        if (!cancelled) setFeed({ status: 'ready', days });
      })
      .catch((error) => {
        if (cancelled) return;
        console.error('[contributions] feed failed:', error);
        setFeed({ status: 'error' });
      })
      .finally(() => window.clearTimeout(timer));

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, []);

  const ready = feed.status === 'ready';
  const stats = ready ? summarize(feed.days) : null;
  const weeks = ready ? groupIntoWeeks(feed.days) : [];
  const months = monthLabels(weeks);

  const figures = [
    { key: 'Contributions', value: stats ? String(stats.total) : '—' },
    { key: 'Current streak', value: stats ? `${stats.streak} days` : '—' },
    { key: 'Busiest day', value: stats ? String(stats.peak) : '—' },
    { key: 'Active days', value: stats ? `${stats.active} of ${stats.span}` : '—' }
  ];

  /* The status line is announced; the hover readout is not,
     so pointing around the calendar stays quiet. */
  let status;
  if (feed.status === 'loading') status = 'Loading GitHub contributions…';
  else if (feed.status === 'error') status = 'Activity is unavailable right now. The full history is on GitHub.';
  else status = 'Live from GitHub. Point at a day to see its count.';

  const pickDay = (event) => {
    const index = event.target.closest?.('[data-day]')?.dataset.day;
    if (index !== undefined && ready) setFocusDay(feed.days[Number(index)]);
  };

  let dayIndex = 0;

  return (
    <>
      <div className="activity-top">
        <a className="text-link" href={PROFILE.github} target="_blank" rel="noopener">
          <Icon name="github" />
          {PROFILE.githubUser}
          <Icon name="arrow-up-right" className="icon icon--go" />
        </a>
        <span className="muted">GitHub contributions, trailing 12 months</span>
      </div>

      <dl className="figures">
        {figures.map(({ key, value }) => (
          <div key={key}>
            <dt>{key}</dt>
            <dd className="figure">{value}</dd>
          </div>
        ))}
      </dl>

      <div
        className="calendar"
        tabIndex={0}
        role="region"
        aria-label="GitHub contribution calendar; scroll horizontally to see all months"
      >
        <div className="calendar-frame" data-state={feed.status}>
          <div className="calendar-days" aria-hidden="true">
            {DAY_NAMES.map((name, i) => <span key={i}>{name}</span>)}
          </div>
          <div className="calendar-months" aria-hidden="true">
            {months.map((label, i) => <span key={i}>{label}</span>)}
          </div>
          <div className="calendar-grid" onMouseOver={pickDay} onMouseLeave={() => setFocusDay(null)}>
            {weeks.map((week, w) => (
              <div className="calendar-week" key={w}>
                {week.map((day, d) => {
                  if (!day) return <span className="day day--pad" key={d} />;
                  const index = dayIndex++;
                  const label = describeDay(day);
                  return (
                    <span
                      className="day"
                      key={d}
                      data-level={day.level}
                      data-day={index}
                      title={label}
                      role="img"
                      aria-label={label}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="calendar-foot">
        <p className="calendar-note" data-state={feed.status}>
          <Icon name={feed.status === 'error' ? 'alert' : 'activity'} />
          <span role="status" className={focusDay ? 'visually-hidden' : undefined}>{status}</span>
          {focusDay && <span aria-hidden="true">{describeDay(focusDay)}</span>}
        </p>
        <p className="calendar-key" aria-hidden="true">
          Less
          <span className="day" />
          <span className="day" data-level="1" />
          <span className="day" data-level="2" />
          <span className="day" data-level="3" />
          <span className="day" data-level="4" />
          More
        </p>
      </div>
    </>
  );
}
