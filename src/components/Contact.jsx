import { CONTACTS, PROFILE } from '../content.js';
import { Icon } from './Icon.jsx';

export function Contact() {
  return (
    <>
      <p className="contact-intro">
        Have a role or project in data science, applied AI, or automation? Let’s talk.
        Based in San Diego; {PROFILE.languages}.
      </p>
      <ul className="contact-list">
        {CONTACTS.map((item) => (
          <li key={item.href}>
            <a
              className="contact"
              href={item.href}
              {...(item.external ? { target: '_blank', rel: 'noopener' } : {})}
            >
              <span className="contact-key">{item.key}</span>
              <span className="contact-val">
                {item.breakAfter ? (
                  <>{item.breakAfter}<wbr />{item.value.slice(item.breakAfter.length)}</>
                ) : item.value}
              </span>
              <Icon name="arrow-up-right" className="icon icon--go" />
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
