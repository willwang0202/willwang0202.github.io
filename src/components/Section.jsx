/* Every section shares one structure on the reed grid: its
   name and line in the left reeds, the content to the right. */
export function Section({ id, label, title, children, className = '' }) {
  return (
    <section className={`section ${className}`.trim()} id={id} aria-labelledby={`${id}-title`}>
      <header className="section-head">
        <h2 className="section-title" id={`${id}-title`}>{label}</h2>
        <p className="section-line">{title}</p>
      </header>
      <div className="section-body">{children}</div>
    </section>
  );
}
