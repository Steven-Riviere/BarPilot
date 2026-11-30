
const formatCurrency = (value) =>
    new Intl.NumberFormat("fr-FR", {
        style: "currency",
        currency: "EUR",
        maximumFractionDigits: 2
    }).format(Number(value) || 0);

export default function SalesPeriodChart({ data, onClick }) {
    return (
        <section className="flex h-[600px] min-h-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">            <div className="mb-6 flex items-center justify-between gap-4">
                <div>
                    <h2 className="text-lg font-bold text-slate-800">
                        Activité commerciale
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Résultats sur la période sélectionnée
                    </p>
                </div>

                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-2xl text-blue-600">
                    📈
                </span>
            </div>

            <div className="min-h-0 flex-1 pb-6">
                {data ? (
                    <div className="space-y-4">
                        <div className="rounded-xl bg-slate-50 p-3">
                            <p className="text-xs font-medium text-slate-500">
                                Période analysée
                            </p>

                            <p className="mt-1 text-sm font-semibold text-slate-700">
                                Du {new Date(data.start).toLocaleDateString("fr-FR")} au{" "}
                                {new Date(data.end).toLocaleDateString("fr-FR")}
                            </p>
                        </div>

                        <div className="rounded-xl bg-slate-50 p-3">
                            <p className="text-xs font-medium text-slate-500">
                                Chiffre d'affaires
                            </p>

                            <p className="mt-1 text-sm font-bold text-slate-800">
                                {formatCurrency(data.total)}
                            </p>
                        </div>

                        <div className="rounded-xl bg-slate-50 p-3">
                            <p className="text-xs font-medium text-slate-500">
                                Commandes finalisées
                            </p>

                            <p className="mt-1 text-sm font-bold text-slate-800">
                                {Number(data.count) || 0}
                            </p>
                        </div>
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
                    Analyser les ventes →
                </button>
            </div>
        </section>
    );
}
