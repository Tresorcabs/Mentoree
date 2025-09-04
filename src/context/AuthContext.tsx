import { createContext, useState, useEffect, type ReactNode, useContext } from "react";
import api from "@/lib/axios";

type User = {
    id: string;
    username: string;
    first_name: string;
    last_name: string;
    city: string;
    phone: string;
    date_of_birth: string;
    bio: string;
    profile_picture: string | null;
    is_active: boolean;
    is_profile_complete: boolean;
    email: string;
    role: string;
};

type AuthContextType = {
    user: User | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<void>;
    logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({children}: {children: ReactNode}) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const response = await api.get("/auth/me/");
                setUser(response.data);
                console.log("Fetched user:", response.data);
            } catch (error) {
                console.error("Error fetching user:", error);
            } finally {
                setLoading(false);
            }
        };

        // Vérifier si le profil de l'utilisateur est complet via la route /profile_complete
        const checkProfileCompletion = async () => {
            try {
                const response = await api.get("/profile/check/");
                if (response.data && response.data.profile_complete === false) {
                    window.location.href = "/profile-completion";
                }
            } catch (error) {
                console.error("Error checking profile completion:", error);
            }
        }

        fetchUser();
        checkProfileCompletion();
    }, []);

    const login = async (email: string, password: string) => {
        try {
            await api.post("/auth/login", { email, password });
            const response = await api.get("/auth/me");
            setUser(response.data);
        } catch (error) {
            console.error("Error logging in:", error);
            throw error;
        }
    };

    const logout = async () => {
        try {
            await api.post("/auth/logout");
            setUser(null);
        } catch (error) {
            console.error("Error logging out:", error);
            throw error;
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};


// useAuth est un hook qui permet de récupérer le contexte de l'authentification
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        // ici, on vérifie si le contexte est bien initialisé
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};
    