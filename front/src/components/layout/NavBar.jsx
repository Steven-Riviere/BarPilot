
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import apiFetch from "../../api/apiClient.js";

import {
    ROUTE_BARS,
    ROUTE_BEERS,
    ROUTE_ORDERS,
    ROUTE_PAYMENTS,
    ROUTE_TABLES,
    ROUTE_USERS
} from "../../constante.js";

export default function NavBar({ user, onLogout }) {
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);

    if (!user) return null;

    const handleLogout = async () => {
        try {
            await apiFetch("/auth/logout", { method: "POST" });
        } catch (err) {
            console.error(err);
        }

        onLogout(null);
        navigate("/login");
    };

    const navigationByRole = {
        ADMIN: [
            { label: "Vue d'ensemble", icon: "⌂", path: "/dashboard" },
            { label: "Analytics", icon: "▥", path: "/analytics" },
            { label: "Établissements", icon: "▣", path: ROUTE_BARS },
            { label: "Entrepôt", icon: "▤", path: "/stock" },
            { label: "Catalogue", icon: "🍺", path: ROUTE_BEERS },
            { label: "RH & Équipe", icon: "♙", path: "/rh" }
        ],
        GERANT: [
            { label: "Analytics", icon: "▥", path: "/analytics" },
            { label: "Établissements", icon: "▣", path: ROUTE_BARS },
            { label: "Entrepôt", icon: "▤", path: "/stock" },
            { label: "Catalogue", icon: "🍺", path: ROUTE_BEERS },
            { label: "Commandes", icon: "▤", path: ROUTE_ORDERS }
        ],
        RH: [
            { label: "Vue d'ensemble", icon: "⌂", path: "/dashboard" },
            { label: "RH & Équipe", icon: "♙", path: ROUTE_USERS }
        ],
        SERVEUR: [
            { label: "Commandes", icon: "▤", path: ROUTE_ORDERS },
            { label: "Tables", icon: "▦", path: ROUTE_TABLES },
            { label: "Paiements", icon: "€", path: ROUTE_PAYMENTS }
        ],
        BARMAN: [
            { label: "Entrepôt", icon: "▤", path: "/stock" },
            { label: "Catalogue", icon: "🍺", path: ROUTE_BEERS }
        ]
    };

    const navigation = navigationByRole[user.role] || [];

    const linkClass = ({ isActive }) =>
        `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
            isActive
                ? "bg-[#E9AE45]/15 text-[#F2BD59]"
                : "text-slate-300 hover:bg-white/10 hover:text-white"
        }`;

    return (
        <>
            {/* Barre mobile */}
            <div className="fixed left-0 right-0 top-0 z-50 flex h-16 items-center justify-between bg-[#17263A] px-5 shadow-md md:hidden">
                <span className="text-lg font-bold tracking-wide text-white">
                    BarPilot <span className="text-[#E9AE45]">🍺</span>
                </span>

                <button
                    type="button"
                    onClick={() => setMenuOpen(!menuOpen)}
                    className="rounded-lg px-3 py-2 text-xl text-white transition hover:bg-white/10"
                    aria-label="Ouvrir le menu"
                >
                    {menuOpen ? "✕" : "☰"}
                </button>
            </div>

            {/* Fond mobile */}
            {menuOpen && (
                <button
                    type="button"
                    onClick={() => setMenuOpen(false)}
                    className="fixed inset-0 z-40 bg-black/50 md:hidden"
                    aria-label="Fermer le menu"
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed bottom-0 left-0 top-0 z-50 flex w-64 flex-col bg-[#17263A] shadow-xl transition-transform duration-300 md:translate-x-0 ${
                    menuOpen ? "translate-x-0" : "-translate-x-full"
                }`}
            >
                {/* Logo */}
                <div className="flex h-20 items-center border-b border-white/10 px-6">
                    <span className="text-xl font-bold tracking-wide text-white">
                        BarPilot <span className="text-[#E9AE45]">🍺</span>
                    </span>
                </div>

                {/* Navigation */}
                <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-6">
                    <p className="mb-4 px-4 text-xs font-semibold uppercase tracking-widest text-slate-500">
                        Menu principal
                    </p>

                    {navigation.map((item) => (
                        <NavLink
                            key={item.label}
                            to={item.path}
                            end={item.path === "/dashboard"}
                            onClick={() => setMenuOpen(false)}
                            className={linkClass}
                        >
                            <span className="flex h-6 w-6 items-center justify-center text-lg">
                                {item.icon}
                            </span>

                            <span>{item.label}</span>
                        </NavLink>
                    ))}
                </nav>

                {/* Profil utilisateur */}
                <div className="border-t border-white/10 p-4">
                    <div className="mb-4 flex items-center gap-3 rounded-xl bg-white/5 p-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E9AE45] font-bold text-[#17263A]">
                            {user.name?.charAt(0)?.toUpperCase() || "U"}
                        </div>

                        <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-white">
                                {user.name}
                            </p>

                            <p className="text-xs text-slate-400">
                                {user.role}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-300 transition hover:bg-red-500/10 hover:text-red-400"
                    >
                        <span className="text-lg">↪</span>
                        Déconnexion
                    </button>
                </div>
            </aside>
        </>
    );
}
