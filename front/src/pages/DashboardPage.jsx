import { Navigate } from "react-router-dom";
import { useAuthContext } from "../context/useAuthContext";

export default function DashboardPage() {
    const { user } = useAuthContext();

    if (!user) return null;

    switch (user.role) {
        case "ADMIN":
        case "GERANT":
            return <Navigate to="/analytics" replace />;

        case "RH":
            return <Navigate to="/rh" replace />;

        case "SERVEUR":
            return <Navigate to="/commandes" replace />;

        case "BARMAN":
            // En attendant la création de la page Entrepôt
            return <Navigate to="/bieres" replace />;

        default:
            return <Navigate to="/login" replace />;
    }
}
