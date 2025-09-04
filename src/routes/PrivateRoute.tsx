import { Outlet, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { HashLoader } from "react-spinners";

const PrivateRoute = () => {
    const { user, loading } = useAuth();

    if (loading) {
    return (
        <div className="flex justify-center items-center h-screen">
        <HashLoader size={200} color={"#123abc"} loading={true} />
        </div>
    );
    }

    if (!user) {
    return <Navigate to="/login" replace />;
    }

    return <Outlet />;
};

export default PrivateRoute;
