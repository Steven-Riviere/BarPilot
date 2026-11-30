export default function StockUsageChart({ data = [], onClick }) {
    const stockItems = [...data]
        .sort((a, b) => Number(a.stock) - Number(b.stock))
        .slice(0, 5);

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
                        Aperçu des stocks
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Niveaux de stock les plus bas
                    </p>
                </div>

                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-lg">
                    📦
                </span>
            </div>

            {stockItems.length ? (
                <div className="space-y-3">
                    {stockItems.map((item) => (
                        <div
                            key={`${item.barId}-${item.biereId}`}
                            className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3 last:border-0 last:pb-0"
                        >
                            <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-slate-700">
                                    {item.beer_name}
                                </p>
                                <p className="mt-0.5 truncate text-xs text-slate-400">
                                    {item.bar_name}
                                </p>
                            </div>

                            <span className="shrink-0 rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-bold text-slate-700">
                                {Number(item.stock) || 0} unités
                            </span>
                        </div>
                    ))}
                </div>
            ) : (
                <p className="py-8 text-center text-sm text-slate-400">
                    Aucun stock enregistré
                </p>
            )}

            <div className="mt-6 border-t border-slate-100 pt-4">
                <span className="text-sm font-semibold text-[#A87519]">
                    Accéder à la gestion des stocks →
                </span>
            </div>
        </section>
    );
}