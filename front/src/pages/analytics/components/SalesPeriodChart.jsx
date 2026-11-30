const formatCurrency = (value) =>
    new Intl.NumberFormat("fr-FR", {
        style: "currency",
        currency: "EUR",
        maximumFractionDigits: 2
    }).format(Number(value) || 0);

export default function SalesPeriodChart({ data, onClick }) {
    if (!data) {
        return (
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-400">
                    Aucune donnée disponible
                </p>
            </section>
        );
    }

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
                        Activité commerciale
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Résultats du mois en cours
                    </p>
                </div>

                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-lg text-blue-600">
                    📈
                </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs font-medium text-slate-500">
                        Chiffre d'affaires
                    </p>
                    <p className="mt-2 text-xl font-bold tracking-tight text-slate-800">
                        {formatCurrency(data.total)}
                    </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs font-medium text-slate-500">
                        Commandes finalisées
                    </p>
                    <p className="mt-2 text-xl font-bold tracking-tight text-slate-800">
                        {Number(data.count) || 0}
                    </p>
                </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                <span className="text-xs text-slate-400">
                    Du {new Date(data.start).toLocaleDateString("fr-FR")} au{" "}
                    {new Date(data.end).toLocaleDateString("fr-FR")}
                </span>

                <span className="text-sm font-semibold text-[#A87519]">
                    Analyser les ventes →
                </span>
            </div>
        </section>
    );
}