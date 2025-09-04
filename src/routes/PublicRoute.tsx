//import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { HashLoader } from "react-spinners";

const PublicRoute = ({ children }: { children: React.ReactNode }) => {
    const {  loading } = useAuth();
    //const navigate = useNavigate();

    if(loading){ // -> si le chargement est en cours
        return (
            <div className="flex justify-center items-center h-screen">
                <HashLoader size={120} color={"#123abc"} loading={true} />
            </div>
        ) // Afficher un spinner centré en cours de chargement
    }

    // if(user){ // -> si l'utilisateur est connecté
    //     <div className="flex justify-center items-center h-screen">
    //         <HashLoader size={120} color={"#123abc"} loading={true} />
    //     </div>
    //     //navigate("/home"); // Rediriger vers le tableau de bord
    // }
    
    return <>{children}</>; // -> si l'utilisateur n'est pas connecté, on affiche le composant
};

export default PublicRoute;