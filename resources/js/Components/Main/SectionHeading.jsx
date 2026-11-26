/**
 * Shared heading of the public sections: a small wine label, the title in the
 * display font and an optional subtitle.
 *
 * Props: eyebrow (string, optional), title (string), subtitle (string, optional),
 * align ('center' | 'left', default 'center').
 */
export default function SectionHeading({ eyebrow, title, subtitle, align = 'center' }) {
    const alignment = align === 'left' ? 'text-left' : 'text-center mx-auto';

    return (
        <div className={`max-w-3xl mb-12 ${alignment}`}>
            {eyebrow && (
                <span className="inline-block mb-3 text-xs font-bold uppercase tracking-widest text-secondary dark:text-secondary-300">
                    {eyebrow}
                </span>
            )}
            <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold leading-tight text-primary dark:text-primary-300">
                {title}
            </h2>
            {subtitle && (
                <p className="mt-4 text-lg text-ink-muted dark:text-ink-dark-muted">
                    {subtitle}
                </p>
            )}
        </div>
    );
}
