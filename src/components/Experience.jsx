import { EXPERIENCE, TRAINING } from '../content.js';

export function Experience() {
  return (
    <>
      <ol className="timeline">
        {EXPERIENCE.map((item) => (
          <li className="entry" key={`${item.role}-${item.dates}`}>
            <p className="entry-date figure">{item.dates}</p>
            <div className="entry-head">
              <h3 className="entry-role">{item.role}</h3>
              <p className="entry-org">{item.org}</p>
            </div>
            <p className="entry-desc">{item.desc}</p>
          </li>
        ))}
      </ol>

      <div className="training">
        <h3 className="sub-title">Training and certification</h3>
        <ul className="training-list">
          {TRAINING.map((item) => (
            <li key={item.title}>
              <span className="figure">{item.year}</span>
              <span><strong>{item.title}</strong> <span className="muted">{item.detail}</span></span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
