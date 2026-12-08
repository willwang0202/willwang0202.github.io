import { FEATURED, PROJECTS } from '../content.js';
import { Icon } from './Icon.jsx';

function Featured() {
  return (
    <article className="pane">
      <header className="pane-head">
        <div>
          {/* Lowercase i is part of the product name. */}
          <h3 className="pane-name">{FEATURED.name}</h3>
          <p className="pane-tagline">{FEATURED.tagline}</p>
        </div>
        <p className="status"><span className="pulse" aria-hidden="true" />{FEATURED.status}</p>
      </header>

      <p className="pane-desc">{FEATURED.desc}</p>

      <div className="pane-cols">
        <ul className="checklist">
          {FEATURED.features.map((feature) => (
            <li key={feature}><Icon name="check" /><span>{feature}</span></li>
          ))}
        </ul>

        <div className="pane-side">
          <h4 className="sub-title">Tech stack</h4>
          <ul className="stack">
            {FEATURED.stack.map((tech) => <li key={tech}>{tech}</li>)}
          </ul>
          <div className="pane-actions">
            <a className="btn btn--primary" href={FEATURED.app} target="_blank" rel="noopener">
              Launch app
              <Icon name="arrow-up-right" />
            </a>
            <a className="btn btn--quiet" href={FEATURED.source} target="_blank" rel="noopener">
              <Icon name="github" />
              Source
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}

function Project({ project }) {
  const heading = (
    <h3 className="project-name">
      <Icon name={project.icon} />
      {project.name}
      {project.href && <Icon name="arrow-up-right" className="icon icon--go" />}
    </h3>
  );

  return (
    <article className="project">
      {project.href ? (
        <a className="project-link" href={project.href} target="_blank" rel="noopener">{heading}</a>
      ) : heading}
      <p className="project-desc">{project.desc}</p>
      <ul className="tags">
        {project.tags.map((tag) => <li key={tag}>{tag}</li>)}
      </ul>
    </article>
  );
}

export function Projects() {
  return (
    <>
      <Featured />
      <div className="project-grid">
        {PROJECTS.map((project) => <Project key={project.name} project={project} />)}
      </div>
    </>
  );
}
