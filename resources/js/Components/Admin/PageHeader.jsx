import BackLink from "@/Components/Main/BackLink";

/**
 * Heading of an admin panel screen.
 *
 * Props: title (string); subtitle (string, optional); icon (Lucide component, optional);
 * back ({ href, label }, optional — only on screens reached through another one: create/edit forms);
 * actions (node, optional — the screen's main button, on the right; stacks under the title below md).
 */
export default function PageHeader({ title, subtitle, icon: Icon, back, actions }) {
    return (
        <div className="mb-8">
            {back && <BackLink href={back.href}>{back.label}</BackLink>}
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="font-display text-3xl font-bold text-primary dark:text-ink-dark flex items-center gap-3">
                        {Icon && <Icon className="w-8 h-8 text-accent shrink-0" aria-hidden="true" />}
                        {title}
                    </h1>
                    {subtitle && (
                        <p className="mt-2 text-ink-muted dark:text-ink-dark-muted">{subtitle}</p>
                    )}
                </div>
                {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
            </div>
        </div>
    );
}
