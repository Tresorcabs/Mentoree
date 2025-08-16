import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
    const { user, loading } = useAuth();

    if(loading){ //-> si le chargement est en cours
        return <div>Loading...</div>;
    }

    if(!user){ //-> si l'utilisateur n'est pas connecté
        return <Navigate to="/login" />;
    }
    
    return <>{children}</>; // -> si l'utilisateur est connecté, on affiche le composant
};

export default PrivateRoute;

    