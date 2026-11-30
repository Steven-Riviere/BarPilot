import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {getGlobalIncome,getIncomeByBar,getTopBeers,getSalesByPeriod,getStockUsage} from "../../api/apiAnalytics";
import GlobalIncomeCard from "./components/GlobalIncomeCard";
import IncomeByChart from "./components/IncomeByChart";
import TopBeersList from "./components/TopBeersList";
import SalesPeriodChart from "./components/SalesPeriodChart";
import StockUsageChart from "./components/StockUsageChart";

export default function AnalyticsPage() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const navigate = useNavigate();

    useEffect(() => {
        const load = async () => {
            try {
                setLoading(true);
                setError(null);

                const today = new Date();

                const start = new Date(
                    today.getFullYear(),
                    today.getMonth(),
                    1
                );

                const end = new Date(today);
                end.setHours(23, 59, 59, 999);

                const [
                    global,
                    byBar,
                    topBeers,
                    sales,
                    stockUsage
                ] = await Promise.all([
                    getGlobalIncome(),
                    getIncomeByBar(),
                    getTopBeers(),
                    getSalesByPeriod(
                        start.toISOString(),
                        end.toISOString()
                    ),
                    getStockUsage()
                ]);

                setData({
                    global,
                    byBar,
                    topBeers,
                    sales,
                    stockUsage
                });
            } catch (err) {
                setError(err.message || "Une erreur est survenue.");
            } finally {
                setLoading(false);
            }
        };

        load();
    }, []);

    if (loading) {
        return (
            <div className="p-6 text-slate-500">
                Chargement des analytics...
            </div>
        );
    }

    if (error) {
        return (
            <div className="m-6 rounded-xl border border-red-200 bg-red-50 p-5 text-red-600">
                <p className="font-semibold">
                    Impossible de charger les analytics
                </p>

                <p className="mt-1 text-sm">{error}</p>

                <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
                >
                    Réessayer
                </button>
            </div>
        );
    }

    if (!data) {
        return (
            <div className="p-6 text-slate-500">
                Aucune donnée disponible
            </div>
        );
    }

    return (
        <div className="space-y-6 p-6">
            <div className="flex items-center justify-between gap-4">
                <button
                    type="button"
                    onClick={() => navigate("/dashboard")}
                    className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
                >
                    ← Admin Hub
                </button>

                <h1 className="text-xl font-bold text-slate-800 sm:text-2xl">
                    Analytics - Gérant
                </h1>

                <div className="w-[110px]" />
            </div>

            <GlobalIncomeCard total={data.global.total} />

            <div className="grid items-stretch gap-6 md:grid-cols-2">
                <IncomeByChart
                    data={data.byBar}
                    onClick={() => navigate("/bars")}
                />

                <TopBeersList
                    data={data.topBeers}
                    onClick={() => navigate("/beers")}
                />
            </div>

            <div className="grid items-stretch gap-6 md:grid-cols-2">
                <SalesPeriodChart
                    data={data.sales}
                    onClick={() => navigate("/orders")}
                />

                <StockUsageChart
                    data={data.stockUsage}
                    onClick={() => navigate("/stock")}
                />
            </div>
        </div>
    );
}