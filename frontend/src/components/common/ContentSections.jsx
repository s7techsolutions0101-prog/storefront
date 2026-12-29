export function ContentSections({ sections }) {
  return (
    <div className="container-page grid gap-10 py-16 md:grid-cols-2">
      {sections.map((s) => (
        <section key={s.title}>
          <h2 className="text-2xl font-semibold text-forest">{s.title}</h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">{s.text}</p>
        </section>
      ))}
    </div>
  );
}
