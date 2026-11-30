import { useNavigate } from "react-router-dom";

const Card = ({ title, description, onClick }) => (
    <button
        type="button"
        onClick={onClick}
        className="w-full rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-md"
    >
        <h3 className="font-semibold text-slate-800">
            {title}
        </h3>

        <p className="mt-1 text-sm text-slate-500">
            {description}
        </p>
    </button>
);

export default function AdminHub() {
    const navigate = useNavigate();

    return (
        <div className="mx-auto max-w-6xl space-y-8 p-6 text-left">

            {/* En-tête */}
            <header>
                <h1 className="text-3xl font-bold text-slate-800">
                    Admin Hub
                </h1>

                <p className="mt-1 text-slate-500">
                    Accès global à toutes les interfaces métier
                </p>
            </header>

            {/* Interfaces de gestion */}
            <div className="grid gap-5 md:grid-cols-2">

                <section className="space-y-3">
                    <h2 className="text-lg font-bold text-slate-800">
                        Gérant
                    </h2>

                    <Card
                        title="Analytics"
                        description="CA, ventes et performance globale"
                        onClick={() => navigate("/analytics")}
                    />
                </section>

                <section className="space-y-3">
                    <h2 className="text-lg font-bold text-slate-800">
                        RH
                    </h2>

                    <Card
                        title="Gestion RH"
                        description="Utilisateurs, rôles et permissions"
                        onClick={() => navigate("/rh")}
                    />
                </section>

            </div>

            {/* Opérations */}
            <section className="space-y-3">
                <h2 className="text-lg font-bold text-slate-800">
                    Opérations
                </h2>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Card
                        title="Bars"
                        description="Gestion des établissements"
                        onClick={() => navigate("/bars")}
                    />

                    <Card
                        title="Bières"
                        description="Catalogue produits"
                        onClick={() => navigate("/beers")}
                    />

                    <Card
                        title="Commandes"
                        description="Suivi des ventes"
                        onClick={() => navigate("/orders")}
                    />

                    <Card
                        title="Stock"
                        description="Mouvements et inventaire"
                        onClick={() => navigate("/stock")}
                    />
                </div>
            </section>

        </div>
    );
}
