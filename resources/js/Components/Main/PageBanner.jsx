import BackLink from "@/Components/Main/BackLink";

/**
 * Top band of the inner public list pages: the logo's arcs, a "Voltar" link, the page title in
 * the display font and a subtitle.
 *
 * Props: title (string), subtitle (node, optional), back ({ href, label }).
 */
export default function PageBanner({ title, subtitle, back }) {
    return (
        <header className="relative overflow-hidden bg-primary-950 pt-32 pb-14 px-6">
            {/* The three arcs of the logo, decorative */}
            <div aria-hidden="true" className="hidden md:block absolute -right-20 -top-10 z-0 w-[24rem] h-48 overflow-hidden opacity-50">
                <div className="absolute inset-x-0 top-0 h-[24rem] rounded-full border-[12px] border-accent"></div>
                <div className="absolute inset-x-8 top-8 h-[20rem] rounded-full border-[12px] border-secondary"></div>
                <div className="absolute inset-x-16 top-16 h-[16rem] rounded-full border-[12px] border-primary-300"></div>
            </div>

            <div className="relative z-10 max-w-6xl mx-auto">
                <BackLink href={back.href} onDark>
                    {back.label}
                </BackLink>
                <h1 className="font-display text-4xl md:text-5xl font-bold text-white leading-tight mb-3">
                    {title}
                </h1>
                {subtitle && (
                    <div className="text-lg text-primary-200 max-w-2xl">
                        {subtitle}
                    </div>
                )}
            </div>
        </header>
    );
}
