import apiFetch from "./apiClient";

export const getGlobalIncome = () =>
    apiFetch("/analytics/income/global");

export const getIncomeByBar = (start, end) => {
    const params = new URLSearchParams();

    if (start) params.set("start", start);
    if (end) params.set("end", end);

    const query = params.toString();

    return apiFetch(
        `/analytics/income/by-bar${query ? `?${query}` : ""}`
    );
};

export const getTopBeers = (limit = 5) =>
    apiFetch(`/analytics/beers/top?limit=${limit}`);

export const getSalesByPeriod = (start, end) =>
    apiFetch(
        `/analytics/sales/period?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`
    );

export const getStockUsage = () =>
    apiFetch("/analytics/stock/usage");