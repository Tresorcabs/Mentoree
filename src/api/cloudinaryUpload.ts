import axios from "axios";

export const uploadToCloudinary = async (file: File) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", "mentoree-preset"); // le preset que tu as créé

  
  console.log("File : " + file.name )
  try {
    const response = await axios.post(
      "https://api.cloudinary.com/v1_1/dl4pdx7ic/upload", 
      formData
    );
    return response.data.secure_url; // l’URL du fichier en ligne
  } catch (error) {
    console.error("Erreur d'upload Cloudinary:", error);
    throw error;
  }
};
