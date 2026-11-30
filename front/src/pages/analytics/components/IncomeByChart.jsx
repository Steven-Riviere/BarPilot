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
        <section
            onClick={onClick}
            className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md ${
                onClick ? "cursor-pointer hover:-translate-y-0.5" : ""
            }`}
        >
            <div className="mb-6 flex items-start justify-between">
                <div>
                    <h2 className="text-base font-bold text-slate-800">
                        CA par établissement
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Les trois meilleures performances
                    </p>
                </div>

                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-lg text-amber-600">
                    ↗
                </span>
            </div>

            {topBars.length ? (
                <div className="space-y-5">
                    {topBars.map((bar, index) => {
                        const percentage =
                            ((Number(bar.total) || 0) / maxTotal) * 100;

                        return (
                            <div key={bar.barId || bar.bar_id}>
                                <div className="mb-2 flex items-center justify-between gap-3">
                                    <div className="flex min-w-0 items-center gap-3">
                                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-600">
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

                                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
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

            <div className="mt-6 border-t border-slate-100 pt-4">
                <span className="text-sm font-semibold text-[#A87519]">
                    Voir l'analyse des établissements →
                </span>
            </div>
        </section>
    );
}