import api from "@/lib/axios";


// Fonction de register ========================================================
export const register = async (formData: any) => {
    console.log("Registering user with data:", formData);
    try {
        const response = await api.post("register/", { ...formData });
        
        if (response.status === 200) {
        return response.data;
        }
    } catch (error) {
        console.error("Erreur de register :", error);
        throw error;
    }
}
// ===========================================================================

// Fonction de login ========================================================
export const login = async (email: string, password: string) => {
  try {
    const response = await api.post("login/", { email, password });

    if (response.status === 200 ) {
      const { access, refresh } = response.data;
      localStorage.setItem("access", access);
      localStorage.setItem("refresh", refresh);
      //console.log("Login successful, tokens stored." + access + " " + refresh);
      return response.data;
    }
  } catch (error) {
    console.error("Erreur de login :", error);
    throw error;
  }
};
// ===========================================================================

// Fonction de logout ========================================================
export const logout = async () => {
  try {
    await api.post("logout/");
    localStorage.removeItem("token");
    localStorage.removeItem("refresh");
  } catch (error) {
    console.error("Erreur de logout :", error);
    throw error;
  }
};
// ===========================================================================