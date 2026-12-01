
const formatCurrency = (value) =>
    new Intl.NumberFormat("fr-FR", {
        style: "currency",
        currency: "EUR",
        maximumFractionDigits: 0
    }).format(Number(value) || 0);

const formatPercentage = (value) =>
    `${(Number(value) || 0).toFixed(1).replace(".", ",")} %`;

export default function EstablishmentsRanking({ data = [] }) {
    const total = data.reduce(
        (sum, bar) => sum + Number(bar.total || 0),
        0
    );

    const sortedData = [...data].sort(
        (a, b) => Number(b.total) - Number(a.total)
    );

    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-3">
                <h2 className="text-base font-bold text-slate-800">
                    Classement des établissements
                </h2>

                <p className="mt-0.5 text-xs text-slate-500">
                    Performances financières sur la période sélectionnée
                </p>
            </div>

            {sortedData.length ? (
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[560px] text-left">
                        <thead>
                            <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wide text-slate-400">
                                <th className="pb-2 pr-3">Rang</th>
                                <th className="pb-2 pr-3">Établissement</th>
                                <th className="pb-2 pr-3 text-right">CA</th>
                                <th className="pb-2 pr-3 text-right">Commandes</th>
                                <th className="pb-2 text-right">Part du CA</th>
                            </tr>
                        </thead>

                        <tbody>
                            {sortedData.map((bar, index) => {
                                const percentage = total > 0
                                    ? (Number(bar.total) / total) * 100
                                    : 0;

                                return (
                                    <tr
                                        key={bar.barId}
                                        className="border-b border-slate-50 last:border-0"
                                    >
                                        <td className="py-2 pr-3">
                                            <span className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold ${
                                                index === 0
                                                    ? "bg-amber-50 text-amber-600"
                                                    : "bg-slate-100 text-slate-600"
                                            }`}>
                                                {index + 1}
                                            </span>
                                        </td>

                                        <td className="py-2 pr-3 text-sm font-semibold text-slate-700">
                                            {bar.name}
                                        </td>

                                        <td className="py-2 pr-3 text-right text-sm font-bold text-slate-800">
                                            {formatCurrency(bar.total)}
                                        </td>

                                        <td className="py-2 pr-3 text-right text-sm text-slate-600">
                                            {bar.orderCount || 0}
                                        </td>

                                        <td className="py-2 text-right text-sm font-medium text-slate-600">
                                            {formatPercentage(percentage)}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            ) : (
                <p className="py-5 text-center text-sm text-slate-400">
                    Aucune donnée disponible
                </p>
            )}
        </section>
    );
}
