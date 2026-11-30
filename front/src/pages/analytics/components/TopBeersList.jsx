export default function TopBeersList({ data = [], onClick }) {
    const topBeers = [...data]
        .sort((a, b) => Number(b.quantity_sold) - Number(a.quantity_sold))
        .slice(0, 3);

    const medals = ["🥇", "🥈", "🥉"];

    return (
        <section
            onClick={onClick}
            className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md ${
                onClick ? "cursor-pointer hover:-translate-y-0.5" : ""
            }`}
        >
            <div className="mb-6 flex items-start justify-between">
                <div>
                    <h2 className="text-base font-bold text-slate-800">
                        Top des bières
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Les trois références les plus vendues
                    </p>
                </div>

                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-lg">
                    🍺
                </span>
            </div>

            {topBeers.length ? (
                <div className="space-y-3">
                    {topBeers.map((beer, index) => (
                        <div
                            key={beer.biereId}
                            className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3"
                        >
                            <div className="flex min-w-0 items-center gap-3">
                                <span className="text-xl">
                                    {medals[index]}
                                </span>

                                <span className="truncate text-sm font-semibold text-slate-700">
                                    {beer.name}
                                </span>
                            </div>

                            <div className="shrink-0 text-right">
                                <p className="text-base font-bold text-slate-800">
                                    {Number(beer.quantity_sold) || 0}
                                </p>
                                <p className="text-xs text-slate-400">
                                    unités
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <p className="py-8 text-center text-sm text-slate-400">
                    Aucune vente enregistrée
                </p>
            )}

            <div className="mt-6 border-t border-slate-100 pt-4">
                <span className="text-sm font-semibold text-[#A87519]">
                    Voir l'analyse des produits →
                </span>
            </div>
        </section>
    );
}