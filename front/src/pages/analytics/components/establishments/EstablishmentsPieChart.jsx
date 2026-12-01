
const COLORS = [
    "#D99B2B",
    "#536B86",
    "#9AA9B9",
    "#B8A18A",
    "#718B75",
    "#8B83A8",
    "#C47D70"
];

const formatCurrency = (value) =>
    new Intl.NumberFormat("fr-FR", {
        style: "currency",
        currency: "EUR",
        maximumFractionDigits: 0
    }).format(Number(value) || 0);

const formatPercentage = (value, total) =>
    total > 0
        ? `${((Number(value || 0) / total) * 100).toFixed(1).replace(".", ",")} %`
        : "0,0 %";

export default function EstablishmentsPieChart({
    data = [],
    n1Data = [],
    compareWithN1 = false
}) {
    const sortedData = [...data].sort(
        (a, b) => Number(b.total) - Number(a.total)
    );

    const total = sortedData.reduce(
        (sum, bar) => sum + Number(bar.total || 0),
        0
    );

    const totalN1 = n1Data.reduce(
        (sum, bar) => sum + Number(bar.total || 0),
        0
    );

    const n1ById = new Map(
        n1Data.map((bar) => [String(bar.barId), Number(bar.total || 0)])
    );

    let accumulated = 0;

    const gradient = sortedData.map((bar, index) => {
        const percentage = total > 0
            ? (Number(bar.total) / total) * 100
            : 0;

        const start = accumulated;
        accumulated += percentage;

        return `${COLORS[index % COLORS.length]} ${start}% ${accumulated}%`;
    }).join(", ");

    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-6">
                <h2 className="text-lg font-bold text-slate-800">
                    Répartition du chiffre d'affaires
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                    Contribution de chaque établissement au CA global
                </p>
            </div>

            {total > 0 ? (
                <div className="flex flex-col items-center gap-8 md:flex-row md:justify-around">
                    <div
                        className="relative flex h-52 w-52 shrink-0 items-center justify-center rounded-full"
                        style={{
                            background: `conic-gradient(${gradient})`
                        }}
                    >
                        <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full bg-white">
                            <span className="text-xs text-slate-400">
                                CA total
                            </span>

                            <span className="mt-1 text-lg font-bold text-slate-800">
                                {formatCurrency(total)}
                            </span>
                        </div>
                    </div>

                    <div className="w-full space-y-4">
                        {compareWithN1 && (
                            <div className="flex items-center justify-end gap-3 pb-2">
                                <span className="text-xs text-right font-semibold text-slate-500">
                                    N-1
                                </span>
                            </div>
                        )}

                        {sortedData.map((bar, index) => {
                            const previousTotal = n1ById.get(
                                String(bar.barId)
                            ) || 0;

                            return (
                                <div
                                    key={bar.barId}
                                    className="flex items-center justify-between gap-3"
                                >
                                    <div className="flex min-w-0 flex-1 items-center gap-2">
                                        <span
                                            className="h-3 w-3 shrink-0 rounded-sm"
                                            style={{
                                                backgroundColor: COLORS[index % COLORS.length]
                                            }}
                                        />

                                        <span className="truncate text-sm font-medium text-slate-700">
                                            {bar.name}
                                        </span>
                                    </div>

                                    <div className={`shrink-0 ${
                                        compareWithN1
                                            ? "grid w-36 grid-cols-2 gap-3"
                                            : ""
                                    }`}>
                                        <span className="text-right text-sm font-medium text-slate-700">
                                            {formatPercentage(bar.total, total)}
                                        </span>

                                        {compareWithN1 && (
                                            <span className="text-right text-sm text-slate-500">
                                                {formatPercentage(previousTotal, totalN1)}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            ) : (
                <p className="py-8 text-center text-sm text-slate-400">
                    Aucune donnée disponible
                </p>
            )}
        </section>
    );
}
