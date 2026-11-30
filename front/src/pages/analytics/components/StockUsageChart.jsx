
const STOCK_ALERT_THRESHOLD = 100;

export default function StockUsageChart({ data = [], onClick }) {
    const lowStockItems = [...data]
        .filter((item) => Number(item.stock) < STOCK_ALERT_THRESHOLD)
        .sort((a, b) => Number(a.stock) - Number(b.stock));

    const stockItems = lowStockItems.slice(0, 3);
    const hasMoreAlerts = lowStockItems.length > 3;

    return (
            <section className="flex h-[600px] min-h-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">            <div className="mb-6 flex items-center justify-between gap-4">
                <div>
                    <h2 className="text-lg font-bold text-slate-800">
                        Aperçu des stocks
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        {hasMoreAlerts
                            ? "Plus de 3 produits sous le seuil d'alerte"
                            : "Stocks inférieurs à 100 unités"}
                    </p>
                </div>

                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-2xl">
                    📦
                </span>
            </div>

            <div className="min-h-0 flex-1 pb-6">
                {stockItems.length > 0 ? (
                    <div className="space-y-4">
                        {stockItems.map((item) => (
                            <div
                                key={`${item.barId}-${item.biereId}`}
                                className="rounded-xl bg-slate-50 p-3"
                            >
                                <div className="flex items-center justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-semibold text-slate-700">
                                            {item.beer_name}
                                        </p>

                                        <p className="mt-0.5 truncate text-xs text-slate-400">
                                            {item.bar_name}
                                        </p>
                                    </div>

                                    <span className="shrink-0 whitespace-nowrap text-sm font-bold text-amber-700">
                                        {Number(item.stock) || 0} unités
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="py-8 text-center text-sm text-slate-400">
                        Aucun stock sous le seuil d'alerte
                    </p>
                )}
            </div>

            <div className="mt-auto border-t border-slate-100 pt-4">
                <button
                    type="button"
                    onClick={onClick}
                    className="text-sm font-semibold text-[#A87519] transition hover:text-[#805713]"
                >
                    Accéder à la gestion des stocks →
                </button>
            </div>
        </section>
    );
}
