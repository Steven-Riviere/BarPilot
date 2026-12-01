import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {getGlobalIncome,getIncomeByBar,getTopBeers,getSalesByPeriod,getStockUsage} from "../../api/apiAnalytics";
import GlobalIncomeCard from "./components/homeAnalytics/GlobalIncomeCard";
import IncomeByChart from "./components/homeAnalytics/IncomeByChart";
import TopBeersList from "./components/homeAnalytics/TopBeersList";
import SalesPeriodChart from "./components/homeAnalytics/SalesPeriodChart";
import StockUsageChart from "./components/homeAnalytics/StockUsageChart";
import {ROUTE_ANALYTICS_ESTABLISHMENTS} from "../../constante.js";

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
        <div className="mx-auto max-w-7xl space-y-6 p-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-800">
                    Suivi de l'activité
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                    Consultez les indicateurs clés et suivez l'activité de vos établissements.
                </p>
            </div>

            <GlobalIncomeCard total={data.global.total} />

            <div className="grid items-stretch gap-6 md:grid-cols-2">
                <IncomeByChart
                    data={data.byBar}
                    onClick={() => navigate(ROUTE_ANALYTICS_ESTABLISHMENTS)}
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