const formatCurrency = (value) =>
    new Intl.NumberFormat("fr-FR", {
        style: "currency",
        currency: "EUR",
        maximumFractionDigits: 0
    }).format(Number(value) || 0);

export default function IncomeByChart({ data = [], onClick }) {
    const topBars = [...data]
        .sort((a, b) => Number(b.total) - Number(a.total))
        .slice(0, 3);

    const maxTotal = Math.max(
        ...topBars.map((bar) => Number(bar.total) || 0),
        1
    );

    return (
            <section className="flex h-[600px] min-h-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">            <div className="mb-6 flex items-center justify-between gap-4">
                <div>
                    <h2 className="text-lg font-bold text-slate-800">
                        CA par établissement
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Les trois meilleures performances
                    </p>
                </div>

                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-2xl font-bold text-amber-600">
                    ↗
                </span>
            </div>

            <div className="min-h-0 flex-1 pb-6">
                {topBars.length ? (
                    <div className="space-y-4">
                        {topBars.map((bar, index) => {
                            const percentage =
                                ((Number(bar.total) || 0) / maxTotal) * 100;

                            return (
                                <div
                                    key={bar.barId || bar.bar_id}
                                    className="rounded-xl bg-slate-50 p-3"
                                >
                                    <div className="mb-2 flex items-center justify-between gap-3">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-sm font-bold text-slate-600">
                                                {index + 1}
                                            </span>

                                            <span className="truncate text-sm font-semibold text-slate-700">
                                                {bar.name}
                                            </span>
                                        </div>

                                        <span className="shrink-0 text-sm font-bold text-slate-800">
                                            {formatCurrency(bar.total)}
                                        </span>
                                    </div>

                                    <div className="h-2 overflow-hidden rounded-full bg-white">
                                        <div
                                            className={`h-full rounded-full transition-all ${
                                                index === 0
                                                    ? "bg-[#D99B2B]"
                                                    : index === 1
                                                        ? "bg-[#536B86]"
                                                        : "bg-[#9AA9B9]"
                                            }`}
                                            style={{ width: `${percentage}%` }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <p className="py-8 text-center text-sm text-slate-400">
                        Aucune donnée disponible
                    </p>
                )}
            </div>

            <div className="mt-auto border-t border-slate-100 pt-4">
                <button
                    type="button"
                    onClick={onClick}
                    className="text-sm font-semibold text-[#A87519] transition hover:text-[#805713]"
                >
                    Voir l'analyse des établissements →
                </button>
            </div>
        </section>
    );
}