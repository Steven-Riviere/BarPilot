export default function TopBeersList({ data = [], onClick }) {
    const topBeers = [...data]
        .sort((a, b) => Number(b.quantity_sold) - Number(a.quantity_sold))
        .slice(0, 3);

    const medals = ["🥇", "🥈", "🥉"];

    return (
        <section className="flex h-[600px] min-h-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">            <div className="mb-6 flex items-center justify-between gap-4">
                <div>
                    <h2 className="text-lg font-bold text-slate-800">
                        Top des bières
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Les trois références les plus vendues
                    </p>
                </div>

                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-2xl">
                    🍺
                </span>
            </div>

            <div className="min-h-0 flex-1 pb-6">
                {topBeers.length ? (
                    <div className="space-y-3">
                        {topBeers.map((beer, index) => (
                            <div
                                key={beer.biereId}
                                className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3"
                            >
                                <div className="flex min-w-0 items-center gap-3">
                                    <span className="text-2xl">
                                        {medals[index]}
                                    </span>

                                    <span className="truncate text-sm font-semibold text-slate-700">
                                        {beer.name}
                                    </span>
                                </div>

                                <p className="shrink-0 mb-0 whitespace-nowrap text-sm font-bold text-slate-800">
                                    {Number(beer.quantity_sold) || 0}{" "}
                                    <span className="font-medium text-slate-400">
                                        unités
                                    </span>
                                </p>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="py-8 text-center text-sm text-slate-400">
                        Aucune vente enregistrée
                    </p>
                )}
            </div>

            <div className="mt-auto border-t border-slate-100 pt-4">
                <button
                    type="button"
                    onClick={onClick}
                    className="text-sm font-semibold text-[#A87519] transition hover:text-[#805713]"
                >
                    Voir l'analyse des produits →
                </button>
            </div>
        </section>
    );
}