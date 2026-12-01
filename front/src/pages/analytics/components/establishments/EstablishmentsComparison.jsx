
import { useEffect, useState } from "react";
import EstablishmentsPieChart from "./EstablishmentsPieChart";

export default function EstablishmentsComparison({
    data = [],
    n1Data = [],
    compareWithN1 = false
}) {
    const [selectedIds, setSelectedIds] = useState([]);

    useEffect(() => {
        const availableIds = new Set(
            data.map((bar) => String(bar.barId))
        );

        setSelectedIds((current) => {
            const validSelection = current.filter((id) =>
                availableIds.has(id)
            );

            if (validSelection.length) return validSelection;

            return [...data]
                .sort((a, b) => Number(b.total) - Number(a.total))
                .slice(0, 3)
                .map((bar) => String(bar.barId));
        });
    }, [data]);

    const selectedData = data.filter((bar) =>
        selectedIds.includes(String(bar.barId))
    );

    const selectedN1Data = n1Data.filter((bar) =>
        selectedIds.includes(String(bar.barId))
    );

    const handleToggle = (id) => {
        setSelectedIds((current) =>
            current.includes(id)
                ? current.filter((item) => item !== id)
                : [...current, id]
        );
    };

    return (
        <section className="space-y-5">
            <div>
                <p className="mt-1 text-xs text-slate-500">
                    Sélectionnez les établissements à comparer.
                </p>
            </div>

            <div className="flex flex-wrap gap-2">
                {[...data]
                    .sort((a, b) => Number(b.total) - Number(a.total))
                    .map((bar) => {
                        const id = String(bar.barId);
                        const checked = selectedIds.includes(id);

                        return (
                            <label
                                key={id}
                                className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm transition ${
                                    checked
                                        ? "border-amber-300 bg-amber-50 text-amber-800"
                                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                                }`}
                            >
                                <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => handleToggle(id)}
                                    className="accent-amber-600"
                                />

                                <span className="font-medium">
                                    {bar.name}
                                </span>
                            </label>
                        );
                    })}
            </div>

            <EstablishmentsPieChart
                data={selectedData}
                n1Data={selectedN1Data}
                compareWithN1={compareWithN1}
            />
        </section>
    );
}
