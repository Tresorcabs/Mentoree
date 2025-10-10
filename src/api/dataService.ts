import api from "@/lib/axios";
import {uploadToCloudinary} from "@/api/cloudinaryUpload"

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
        return error;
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

// Fonction de mise à jour du profil utilisateur ================================
export const updateUserProfile = async (userData: any) => {
  try {
    const formData = new FormData();
    let profilePictureUrl = null;

    // Handle profile picture upload to Cloudinary if present
    if (userData.profile_picture && userData.profile_picture instanceof File) {
      try {
        profilePictureUrl = await uploadToCloudinary(userData.profile_picture);
        formData.append('profile_picture', profilePictureUrl);
      } catch (error) {
        console.log("Erreur d'upload Cloudinary:", error);
        throw new Error('Erreur lors de l\'upload de l\'image');
      }
    }

    // Add other text fields
    Object.keys(userData).forEach(key => {
      if (key !== 'profile_picture') { // Skip profile_picture as it's handled above
        const value = userData[key];
        if (value !== null && value !== undefined && value !== '') {
          if (Array.isArray(value)) {
            // Handle arrays like expertise and interests
            value.forEach(item => {
              formData.append(`${key}[]`, item);
            });
          } else {
            formData.append(key, value.toString());
          }
        }
      }
    });

    const response = await api.patch("current-user/update/", formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    if (response.status === 200) {
      return response.data;
    }
  } catch (error) {
    console.error("Erreur de mise à jour du profil :", error);
    throw error;
  }
};
// ===========================================================================

// Fonction pour compléter le profil =========================================
export interface ProfileData {
  date_of_birth: string;
  bio: string;
  education_level: string;
  expertise: string[];
  interests: string[];
  profile_picture?: File | null;
  cv?: File | null;
}

export const completeProfile = async (profileData: ProfileData) => {
  try {
    const formData = new FormData();
    let profilePictureUrl = null;

    // Upload profile picture to Cloudinary first
    if (profileData.profile_picture) {
      try {
        profilePictureUrl = await uploadToCloudinary(profileData.profile_picture);
        formData.append('profile_picture', profilePictureUrl);
      } catch (error) {
        console.log("Erreur d'upload Cloudinary:", error);
        throw new Error('Erreur lors de l\'upload de l\'image');
      }
    }

    // Add text fields
    if (profileData.date_of_birth) {
      formData.append('date_of_birth', profileData.date_of_birth);
    }
    if (profileData.bio) {
      formData.append('bio', profileData.bio);
    }
    if (profileData.education_level) {
      formData.append('education_level', profileData.education_level);
    }

    // Add arrays properly
    if (profileData.expertise && profileData.expertise.length > 0) {
      profileData.expertise.forEach((item) => {
        formData.append('expertise[]', item);
      });
    }

    if (profileData.interests && profileData.interests.length > 0) {
      profileData.interests.forEach((item) => {
        formData.append('interests[]', item);
      });
    }

    // Handle CV if present
    if (profileData.cv) {
      formData.append('cv', profileData.cv);
    }

    console.log("Sending FormData to backend : " + formData);

    const response = await api.post('profile/complete/', formData);

    if (response.status === 200 || response.status === 201) {
      return response.data;
    }

    throw new Error('Erreur lors de la mise à jour du profil');
  } catch (error) {
    console.error('Erreur lors de la complétion du profil :', error);
    throw error;
  }
};

// export const completeProfile = async (profileData: ProfileData) => {
//   try {
//     let profilePictureUrl = null;
//     let cvUrl = null;

//     // upload si fichiers présents
//     if (profileData.profile_picture) {
//       profilePictureUrl = await uploadToCloudinary(profileData.profile_picture);
//     }
//     if (profileData.cv) {
//       cvUrl = await uploadToCloudinary(profileData.cv);
//     }

//     // envoi au backend uniquement les URLs
//     const response = await api.post("profile/complete/", {
//       date_of_birth: profileData.date_of_birth,
//       bio: profileData.bio,
//       education_level: profileData.education_level,
//       expertise: profileData.expertise,
//       interests: profileData.interests,
//       profile_picture: profilePictureUrl,
//       cv: cvUrl,
//     });

//     if (response.status === 200 || response.status === 201) {
//       return response.data;
//     }

//     throw new Error("Erreur lors de la mise à jour du profil");
//   } catch (error) {
//     console.error("Erreur lors de la complétion du profil :", error);
//     throw error;
//   }
// };
// ===========================================================================

// Fonction pour mettre à jour le profil mentor ================================
export const updateMentorProfile = async (mentorData: any) => {
  try {
    const response = await api.patch("profiles/mentor-profile/update/", mentorData);
    if (response.status === 200) {
      return response.data;
    }
  } catch (error) {
    console.error("Erreur de mise à jour du profil mentor :", error);
    throw error;
  }
};
// ===========================================================================

// Fonction pour mettre à jour le profil mentee ================================
export const updateMenteeProfile = async (menteeData: any) => {
  try {
    const response = await api.patch("profiles/mentee-profile/update/", menteeData);
    if (response.status === 200) {
      return response.data;
    }
  } catch (error) {
    console.error("Erreur de mise à jour du profil mentee :", error);
    throw error;
  }
};
// ===========================================================================

// Fonction pour récupérer les demandes de mentorat pour un mentor ===========
export const getMentorRequests = async (filters?: { status?: string, search?: string }) => {
  try {
    let url = "profiles/mentorship-requests/mentor_requests/";
    
    // Add query parameters if filters are provided
    if (filters) {
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      if (filters.search) params.append('search', filters.search);
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }
    }
    
    const response = await api.get(url);
    if (response.status === 200) {
      return response.data;
    }
  } catch (error) {
    console.error("Erreur lors de la récupération des demandes de mentorat :", error);
    throw error;
  }
};
// ===========================================================================

// Fonction pour mettre à jour le statut d'une demande de mentorat ===========
export const updateMentorshipRequestStatus = async (requestId: number, status: string) => {
  try {
    const response = await api.post(`profiles/mentorship-requests/${requestId}/update_status/`, {
      status
    });
    if (response.status === 200) {
      return response.data;
    }
  } catch (error) {
    console.error("Erreur lors de la mise à jour du statut de la demande :", error);
    throw error;
  }
};
// ===========================================================================

// Fonction pour envoyer un message à un mentee ==============================
export const sendMessageToMentee = async (requestId: number, message: string) => {
  try {
    const response = await api.post(`profiles/mentorship-requests/${requestId}/send_message/`, {
      message
    });
    if (response.status === 200) {
      return response.data;
    }
  } catch (error) {
    console.error("Erreur lors de l'envoi du message :", error);
    throw error;
  }
};
// ===========================================================================

// Fonction pour récupérer tous les mentors ================================
export const getMentors = async () => {
  try {
    const response = await api.get("mentors/");
    if (response.status === 200) {
      return response.data;
    }
  } catch (error) {
    console.error("Erreur lors de la récupération des mentors :", error);
    throw error;
  }
};
// ===========================================================================

// Fonction pour récupérer tous les mentorés ================================
export const getMentees = async () => {
  try {
    const response = await api.get("mentees/");
    if (response.status === 200) {
      return response.data;
    }
  } catch (error) {
    console.error("Erreur lors de la récupération des mentorés :", error);
    throw error;
  }
};
// ===========================================================================