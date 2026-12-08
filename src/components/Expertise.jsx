import { EXPERTISE } from '../content.js';
import { Icon } from './Icon.jsx';

export function Expertise() {
  return (
    <div className="domain-grid">
      {EXPERTISE.map((domain) => (
        <article className="domain" key={domain.name}>
          <h3 className="domain-name"><Icon name={domain.icon} />{domain.name}</h3>
          <p className="domain-desc">{domain.desc}</p>
          <ul className="tags">
            {domain.tags.map((tag) => <li key={tag}>{tag}</li>)}
          </ul>
        </article>
      ))}
    </div>
  );
}
