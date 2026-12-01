
import { useEffect, useState } from "react";
import { getIncomeByBar } from "../../api/apiAnalytics";
import EstablishmentsComparison from "./components/establishments/EstablishmentsComparison";
import EstablishmentsRanking from "./components/establishments/EstablishmentsRanking";

const formatCurrency = (value) =>
    new Intl.NumberFormat("fr-FR", {
        style: "currency",
        currency: "EUR",
        maximumFractionDigits: 0
    }).format(Number(value) || 0);

const toDateInput = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

const shiftDate = (dateString, days) => {
    const date = new Date(`${dateString}T12:00:00Z`);
    date.setUTCDate(date.getUTCDate() + days);

    return date.toISOString().slice(0, 10);
};

const shiftYear = (dateString) => {
    const [year, month, day] = dateString.split("-").map(Number);
    const previousYear = year - 1;
    const lastDay = new Date(
        Date.UTC(previousYear, month, 0)
    ).getUTCDate();

    return [
        previousYear,
        String(month).padStart(2, "0"),
        String(Math.min(day, lastDay)).padStart(2, "0")
    ].join("-");
};

const toStartISO = (date) =>
    new Date(`${date}T00:00:00`).toISOString();

const toEndISO = (date) =>
    new Date(`${date}T23:59:59.999`).toISOString();

const formatDate = (date) =>
    new Date(`${date}T12:00:00`).toLocaleDateString("fr-FR");

const getPresetRange = (preset) => {
    const now = new Date();
    const end = toDateInput(now);

    let start;

    switch (preset) {
        case "week": {
            const day = now.getDay() || 7;
            const monday = new Date(now);
            monday.setDate(now.getDate() - day + 1);

            start = toDateInput(monday);

            return {
                start,
                end: shiftDate(start, 6)
            };
        }

        case "month":
            start = toDateInput(
                new Date(now.getFullYear(), now.getMonth(), 1)
            );
            break;

        case "quarter": {
            const firstMonth = Math.floor(now.getMonth() / 3) * 3;

            start = toDateInput(
                new Date(now.getFullYear(), firstMonth, 1)
            );
            break;
        }

        case "year":
            start = toDateInput(
                new Date(now.getFullYear(), 0, 1)
            );
            break;

        default:
            return null;
    }

    return { start, end };
};

export default function EstablishmentsAnalyticsPage() {
    const initialPeriod = getPresetRange("week");

    const [startDate, setStartDate] = useState(initialPeriod.start);
    const [endDate, setEndDate] = useState(initialPeriod.end);

    const [activePreset, setActivePreset] = useState("week");
    const [compareWithN1, setCompareWithN1] = useState(false);

    const [data, setData] = useState([]);
    const [n1Data, setN1Data] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const n1Period = {
        start: shiftYear(startDate),
        end: shiftYear(endDate)
    };

    useEffect(() => {
        if (!startDate || !endDate || startDate > endDate) {
            setLoading(false);
            setError("La période sélectionnée est invalide.");
            return;
        }

        let cancelled = false;

        const loadData = async () => {
            try {
                setLoading(true);
                setError(null);

                const currentRequest = getIncomeByBar(
                    toStartISO(startDate),
                    toEndISO(endDate)
                );

                const n1Request = compareWithN1
                    ? getIncomeByBar(
                        toStartISO(n1Period.start),
                        toEndISO(n1Period.end)
                    )
                    : Promise.resolve([]);

                const [current, previousYear] = await Promise.all([
                    currentRequest,
                    n1Request
                ]);

                if (cancelled) return;

                setData(current || []);
                setN1Data(previousYear || []);
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.message || "Impossible de charger les analyses."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        loadData();

        return () => {
            cancelled = true;
        };
    }, [startDate, endDate, compareWithN1]);

    const totalIncome = data.reduce(
        (sum, bar) => sum + Number(bar.total || 0),
        0
    );

    const n1Income = n1Data.reduce(
        (sum, bar) => sum + Number(bar.total || 0),
        0
    );

    const averageIncome = data.length
        ? totalIncome / data.length
        : 0;

    const bestEstablishment = [...data].sort(
        (a, b) => Number(b.total) - Number(a.total)
    )[0];

    const evolution = compareWithN1 && n1Income > 0
        ? ((totalIncome - n1Income) / n1Income) * 100
        : null;

    const handlePreset = (preset) => {
        const period = getPresetRange(preset);

        if (!period) return;

        setStartDate(period.start);
        setEndDate(period.end);
        setActivePreset(preset);
    };

    const presets = [
        { label: "Cette semaine", value: "week" },
        { label: "Ce mois-ci", value: "month" },
        { label: "Ce trimestre", value: "quarter" },
        { label: "Cette année", value: "year" }
    ];

    return (
        <div className="mx-auto max-w-7xl space-y-4 p-4">
            <header>
                <h1 className="text-xl font-bold text-slate-800">
                    Analyse des établissements
                </h1>
            </header>

            {/* Filtres temporels */}
            <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="mb-3">
                    <h2 className="text-sm font-bold text-slate-700">
                        Période d'analyse
                    </h2>

                    <p className="mt-0.5 text-xs text-slate-400">
                        Sélectionnez la période à étudier.
                    </p>
                </div>

                <div className="mb-3 flex flex-wrap gap-2">
                    {presets.map((preset) => {
                        const isActive = activePreset === preset.value;

                        return (
                            <button
                                key={preset.value}
                                type="button"
                                aria-pressed={isActive}
                                onClick={() => handlePreset(preset.value)}
                                className={
                                    isActive
                                        ? "rounded-lg border border-amber-400 bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-800 shadow-sm"
                                        : "rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700"
                                }
                            >
                                {preset.label}
                            </button>
                        );
                    })}
                </div>

                <div className="flex flex-wrap items-end gap-3">
                    <label className="flex flex-col gap-1 text-xs font-semibold text-slate-600">
                        Date de début
                        <input
                            type="date"
                            value={startDate}
                            max={endDate}
                            onChange={(e) => {
                                setStartDate(e.target.value);
                                setActivePreset(null);
                            }}
                            className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-normal text-slate-700 outline-none focus:border-amber-400"
                        />
                    </label>

                    <label className="flex flex-col gap-1 text-xs font-semibold text-slate-600">
                        Date de fin
                        <input
                            type="date"
                            value={endDate}
                            min={startDate}
                            onChange={(e) => {
                                setEndDate(e.target.value);
                                setActivePreset(null);
                            }}
                            className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-normal text-slate-700 outline-none focus:border-amber-400"
                        />
                    </label>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-3">
                    <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
                        <input
                            type="checkbox"
                            checked={compareWithN1}
                            onChange={(e) => setCompareWithN1(e.target.checked)}
                            className="accent-amber-600"
                        />
                        Comparer avec N-1
                    </label>

                    {compareWithN1 && (
                        <div className="mt-2 rounded-lg bg-slate-50 px-3 py-2">
                            <p className="text-xs font-medium text-slate-500">
                                Période de comparaison
                            </p>

                            <p className="mt-1 text-sm font-semibold text-slate-700">
                                Du {formatDate(n1Period.start)} au {formatDate(n1Period.end)}
                            </p>

                            <p className="mt-0.5 text-xs text-slate-400">
                                Mêmes dates, année précédente.
                            </p>
                        </div>
                    )}
                </div>
            </section>

            {/* Chargement et erreurs */}
            {loading ? (
                <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
                    <p className="text-sm text-slate-500">
                        Chargement des performances...
                    </p>
                </div>
            ) : error ? (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                </div>
            ) : (
                <>
                    {/* Indicateurs */}
                    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
                            <p className="text-xs font-medium text-slate-500">
                                Chiffre d'affaires total
                            </p>

                            <p className="mt-1.5 text-xl font-bold text-slate-800">
                                {formatCurrency(totalIncome)}
                            </p>

                            {compareWithN1 && (
                                <p className={`mt-1 text-xs font-semibold ${
                                    evolution === null
                                        ? "text-slate-400"
                                        : evolution > 0
                                            ? "text-emerald-600"
                                            : evolution < 0
                                                ? "text-red-600"
                                                : "text-slate-500"
                                }`}>
                                    {evolution !== null
                                        ? `${evolution > 0 ? "+" : ""}${evolution.toFixed(1).replace(".", ",")} % vs N-1`
                                        : "Pas de CA en N-1"}
                                </p>
                            )}
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
                            <p className="text-xs font-medium text-slate-500">
                                Établissements
                            </p>

                            <p className="mt-1.5 text-xl font-bold text-slate-800">
                                {data.length}
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                                Établissements analysés
                            </p>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
                            <p className="text-xs font-medium text-slate-500">
                                Meilleure performance
                            </p>

                            <p className="mt-1.5 truncate text-lg font-bold text-slate-800">
                                {bestEstablishment?.name || "—"}
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                                {formatCurrency(bestEstablishment?.total || 0)}
                            </p>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
                            <p className="text-xs font-medium text-slate-500">
                                CA moyen
                            </p>

                            <p className="mt-1.5 text-xl font-bold text-slate-800">
                                {formatCurrency(averageIncome)}
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                                Par établissement
                            </p>
                        </div>
                    </section>

                    {/* Performances : carte conservée */}
                    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                        <h2 className="mb-4 text-base font-bold text-slate-800">
                            Performances des établissements
                        </h2>

                        <EstablishmentsComparison
                            data={data}
                            n1Data={n1Data}
                            compareWithN1={compareWithN1}
                        />
                    </section>

                    {/* Classement indépendant */}
                    <EstablishmentsRanking data={data} />
                </>
            )}
        </div>
    );
}
