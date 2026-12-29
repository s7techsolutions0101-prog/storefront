/** Banner at the top of inner pages. */
export function PageHero({ eyebrow, title, children, image }) {
    return (<section className="relative isolate overflow-hidden bg-forest text-primary-foreground">
      {image ? (<>
          <img src={image} alt="" width={1600} height={900} fetchPriority="high" className="absolute inset-0 -z-20 size-full object-cover"/>
          <div className="absolute inset-0 -z-10 bg-forest/75"/>
        </>) : null}
      <div className="container-page py-16 sm:py-24">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-wheat">{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-semibold text-balance sm:text-5xl">{title}</h1>
        {children ? (<p className="mt-5 max-w-2xl text-base leading-relaxed text-primary-foreground/85 sm:text-lg">
            {children}
          </p>) : null}
      </div>
    </section>);
}
