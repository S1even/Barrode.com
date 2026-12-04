import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { updatePicture } from "../../store/sessionSlice";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 5 * 1024 * 1024; // 5 Mo, comme l'API

/** Changement de la photo de profil, avec aperçu avant l'envoi. */
const UploadImg = () => {
  const [file, setFile] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const dispatch = useDispatch();

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    setError("");
    if (!selectedFile) return;

    // Vérifications rapides côté navigateur ; l'API revérifie de toute façon le contenu du fichier.
    if (!ACCEPTED_TYPES.includes(selectedFile.type)) {
      setError("Format non autorisé. Utilisez une image JPG, PNG ou WebP.");
      return;
    }
    if (selectedFile.size > MAX_SIZE) {
      setError("L'image est trop lourde (5 Mo maximum).");
      return;
    }

    setFile(selectedFile);
    setPreviewImage(URL.createObjectURL(selectedFile));
  };

  const handlePicture = async (e) => {
    e.preventDefault();
    if (!file) return;

    setIsLoading(true);
    try {
      await dispatch(updatePicture(file)).unwrap();
      setFile(null);
      setPreviewImage(null);
      e.target.reset();
    } catch (message) {
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handlePicture} className="upload-pic">
      <label htmlFor="file" className="file-label">
        Changer d'image
      </label>
      <input
        type="file"
        id="file"
        name="file"
        accept=".jpg, .jpeg, .png, .webp"
        onChange={handleFileChange}
        className="file-input"
      />

      {previewImage && (
        <div className="preview-container">
          <h4>Aperçu :</h4>
          <img
            src={previewImage}
            alt="Aperçu"
            className="preview-image"
            style={{ maxWidth: "200px", maxHeight: "200px" }}
          />
        </div>
      )}

      {error && (
        <div className="error-container">
          <p className="error" role="alert">
            {error}
          </p>
        </div>
      )}

      <input
        type="submit"
        value={isLoading ? "Envoi en cours..." : "Envoyer"}
        disabled={!file || isLoading}
        className="submit-button"
      />
    </form>
  );
};

export default UploadImg;
