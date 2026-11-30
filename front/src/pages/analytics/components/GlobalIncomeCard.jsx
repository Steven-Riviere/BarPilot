const formatCurrency = (value) =>
    new Intl.NumberFormat("fr-FR", {
        style: "currency",
        currency: "EUR",
        maximumFractionDigits: 2
    }).format(Number(value) || 0);

export default function GlobalIncomeCard({ total = 0 }) {
    return (
        <section className="relative overflow-hidden rounded-2xl bg-[#17263A] p-6 text-white shadow-lg shadow-slate-900/10 sm:p-8">
            <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/[0.04]" />
            <div className="absolute -bottom-28 right-28 h-64 w-64 rounded-full border-[35px] border-white/[0.04]" />

            <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                <div>
                    <div className="mb-4 flex items-center gap-3 text-lg font-semibold text-slate-200">
                        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-2xl font-bold text-[#E9AE45]">
                            €
                        </span>
                        Chiffre d'affaires du jour
                    </div>

                    <p className="text-3xl font-bold tracking-tight sm:text-4xl">
                        {formatCurrency(total)}
                    </p>

                    <p className="mt-2 text-sm text-slate-400">
                        Cumul des commandes finalisées aujourd'hui
                    </p>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#E9AE45]/15 text-2xl text-[#E9AE45]">
                        ↗
                    </div>

                    <div>
                        <p className="text-sm font-semibold text-white">
                            Vue financière
                        </p>
                        <p className="text-xs text-slate-400">
                            Performance du jour
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}
