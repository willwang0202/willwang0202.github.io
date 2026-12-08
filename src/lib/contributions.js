/* Shaping for the GitHub contribution feed. A third-party feed,
   so every field is treated as untrusted. */

export const FEED_URL = 'https://github-contributions-api.jogruber.de/v4/willwang0202?y=last';
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS_PER_WEEK = 7;

/* Keeps only well-formed day records, so one malformed entry
   cannot break the whole render. */
export function parseDays(payload) {
  if (!payload || !Array.isArray(payload.contributions)) return [];
  return payload.contributions.filter((day) =>
    day &&
    typeof day.date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(day.date) &&
    Number.isFinite(day.count) &&
    Number.isFinite(day.level));
}

export function summarize(days) {
  let streak = 0;
  for (let i = days.length - 1; i >= 0 && days[i].count > 0; i--) streak++;
  return {
    total: days.reduce((sum, day) => sum + day.count, 0),
    streak,
    peak: days.reduce((max, day) => Math.max(max, day.count), 0),
    active: days.filter((day) => day.count > 0).length,
    span: days.length
  };
}

/* Pads the first partial week so weekdays line up in rows. */
export function groupIntoWeeks(days) {
  if (!days.length) return [];
  const first = new Date(`${days[0].date}T00:00:00`);
  const cells = new Array(first.getDay()).fill(null).concat(days);
  const weeks = [];
  for (let start = 0; start < cells.length; start += DAYS_PER_WEEK) {
    weeks.push(cells.slice(start, start + DAYS_PER_WEEK));
  }
  return weeks;
}

/* A month is named above the first column that starts inside
   it (first real day on the 1st to 7th), so exactly one column
   per month qualifies and labels never collide. */
export function monthLabels(weeks) {
  let last = -1;
  return weeks.map((week) => {
    const first = week.find(Boolean);
    if (!first) return '';
    const date = new Date(`${first.date}T00:00:00`);
    const month = date.getMonth();
    if (month !== last && date.getDate() <= DAYS_PER_WEEK) {
      last = month;
      return MONTHS[month];
    }
    return '';
  });
}

export function describeDay(day) {
  const date = new Date(`${day.date}T00:00:00`);
  const noun = day.count === 1 ? 'contribution' : 'contributions';
  return `${day.count} ${noun} on ${MONTHS[date.getMonth()]} ${date.getDate()}`;
}
