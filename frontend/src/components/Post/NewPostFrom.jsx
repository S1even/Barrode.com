import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { NavLink } from "react-router-dom";
import styled from "styled-components";
import { createPost } from "../../store/postsSlice";
import { selectCurrentUser } from "../../store/sessionSlice";
import { avatarOf, dateParser } from "../Utils";
import MapModal from "../MapModal";
import 'leaflet/dist/leaflet.css';

const MAX_PICTURE_SIZE = 5 * 1024 * 1024; // 5 Mo, comme l'API

/** Formulaire de publication : message, photo facultative et tracé GPS facultatif. */
const NewPostForm = () => {
  const [message, setMessage] = useState("");
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [showMap, setShowMap] = useState(false);
  const [gpsPoints, setGpsPoints] = useState([]);
  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);

  const userData = useSelector(selectCurrentUser);
  const dispatch = useDispatch();

  const cancelPost = () => {
    setMessage("");
    setFile(null);
    setPreviewUrl("");
    setGpsPoints([]);
    setError("");
  };

  const handlePost = async () => {
    if (!message.trim()) {
      setError("Veuillez entrer un message.");
      return;
    }

    setError("");
    setIsSending(true);
    try {
      // La carte fournit des points { lat, lng } ; l'API attend [latitude, longitude].
      const path = gpsPoints.map((point) => [point.lat, point.lng]);
      await dispatch(createPost({ message, picture: file, path })).unwrap();
      cancelPost();
    } catch (errorMessage) {
      setError(errorMessage);
    } finally {
      setIsSending(false);
    }
  };

  const handlePicture = (e) => {
    const selectedFile = e.target.files[0];
    e.target.value = ""; // permet de rechoisir le même fichier plus tard
    if (!selectedFile) return;

    if (selectedFile.size > MAX_PICTURE_SIZE) {
      setError("L'image est trop lourde (5 Mo maximum).");
      return;
    }
    setError("");
    setFile(selectedFile);
    setPreviewUrl(URL.createObjectURL(selectedFile));
  };

  const hasDraft = message || previewUrl || gpsPoints.length > 0;

  return (
    <PostContainer>
      <div className="post-container">
        <NavLink to="/profil">
          <div className="user-info">
            <img src={avatarOf(userData)} alt="Mon profil" />
          </div>
        </NavLink>
        <div className="post-form">
          <textarea
            name="message"
            id="message"
            aria-label="Votre message"
            placeholder="Quoi de neuf ?"
            maxLength={500}
            onChange={(e) => setMessage(e.target.value)}
            value={message}
          />

          {hasDraft && (
            <li className="card-container">
              <div className="card-left">
                <img src={avatarOf(userData)} alt="" />
              </div>
              <div className="card-right">
                <div className="card-header">
                  <div className="pseudo">
                    <h3>{userData.pseudo}</h3>
                  </div>
                  <span>{dateParser(Date.now())}</span>
                </div>
                <div className="content">
                  <p>{message}</p>
                  {previewUrl && <img src={previewUrl} alt="Aperçu" />}
                  {gpsPoints.length > 0 && (
                    <p className="trace-info">Tracé : {gpsPoints.length} point(s)</p>
                  )}
                </div>
              </div>
            </li>
          )}

          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}

          <div className="footer-form">
            <div className="icon-group">
              <label className="icon" htmlFor="file-upload" title="Ajouter une photo" style={{ cursor: "pointer" }}>
                <svg xmlns="http://www.w3.org/2000/svg" className="icon icon-tabler icon-tabler-photo" width="36" height="36" viewBox="0 0 24 24" strokeWidth="1.5" stroke="#2c3e50" fill="none" strokeLinecap="round" strokeLinejoin="round">
                  <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                  <line x1="15" y1="8" x2="15.01" y2="8" />
                  <rect x="4" y="4" width="16" height="16" rx="3" />
                  <path d="M4 15l4 -4a3 5 0 0 1 3 0l5 5" />
                  <path d="M14 14l1 -1a3 5 0 0 1 3 0l2 2" />
                </svg>
                <input
                  type="file"
                  id="file-upload"
                  name="file"
                  accept=".jpg, .jpeg, .png, .webp"
                  onChange={handlePicture}
                  style={{ display: "none" }}
                />
              </label>

              <button
                type="button"
                className="icon map-button"
                title="Dessiner un tracé"
                onClick={() => setShowMap(true)}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="icon icon-tabler icon-tabler-map" width="44" height="44" viewBox="0 0 24 24" strokeWidth="1.5" stroke="#2c3e50" fill="none" strokeLinecap="round" strokeLinejoin="round">
                  <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
                  <polyline points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21 3 6" />
                  <line x1="9" y1="3" x2="9" y2="18" />
                  <line x1="15" y1="6" x2="15" y2="21" />
                </svg>
              </button>
            </div>

            <div className="btn-send">
              {hasDraft && (
                <button className="cancel" onClick={cancelPost}>Annuler message</button>
              )}
              <button className="send" onClick={handlePost} disabled={isSending}>
                {isSending ? "Envoi..." : "Envoyer"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {showMap && (
        <MapModal
          show={showMap}
          onClose={() => setShowMap(false)}
          onAddPoint={(point) => setGpsPoints((points) => [...points, point])}
          gpsPoints={gpsPoints}
          setGpsPoints={setGpsPoints}
        />
      )}
    </PostContainer>
  );
};

export default NewPostForm;

const PostContainer = styled.div`
  background: white;
  border-radius: 20px;
  padding: 1.5rem 2.5rem;
  margin: 1rem auto;
  max-width: 700px;
  color: #001f3f;
  font-family: 'Inter', sans-serif;

  .data {
    position: absolute;
    right: 40px;
    text-align: right;

    span {
      font-weight: bold;
      color: #00bfff;
    }
  }

  .map-modal {
    position: fixed;
    top: 0;
    left: 0;
    z-index: 1000;
    width: 100vw;
    height: 100vh;
    background: rgba(0, 0, 0, 0.7);
    display: flex;
    justify-content: center;
    align-items: center;
  }

  .map-container {
    background: white;
    padding: 20px;
    border-radius: 12px;
    max-width: 800px;
    width: 90%;
    box-shadow: 0 0 15px rgba(0,0,0,0.2);
  }

  .user-info img {
    width: 60px;
    height: 60px;
    border-radius: 20px;
    object-fit: cover;
    box-shadow: 2px 2px 4px rgba(0,0,0,0.1);
  }

  .post-form {
    .error {
      color: #c62828;
      font-size: 0.85rem;
      margin-top: 0.5rem;
    }

    .trace-info {
      font-size: 0.85rem;
      color: #00698f;
    }

    .map-button {
      background: none;
      border: none;
      padding: 0;
      cursor: pointer;
    }

    textarea {
      width: 100%;
      height: 80px;
      padding: 10px;
      font-size: 1rem;
      border-radius: 12px;
      border: 1px solid #ddd;
      resize: none;
    }

    .card-container {
      margin-top: 1rem;
      display: flex;
      background: #f0f8ff;
      border-radius: 12px;
      padding: 10px;

      .card-left img {
        width: 50px;
        height: 50px;
        border-radius: 16px;
      }

      .card-header {
        display: flex;
        justify-content: space-between;
        font-size: 0.9rem;

        h3 {
          color: #001f3f;
        }

        span {
          font-size: 0.8rem;
          color: #666;
        }
      }

      .content p {
        margin: 5px 0;
      }

      .content img {
        width: 100%;
        border-radius: 8px;
        margin-top: 10px;
      }

      iframe {
        width: 100%;
        height: 300px;
        margin-top: 10px;
        border-radius: 8px;
      }
    }

    .footer-form {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 1rem;

      .icon {
        position: relative;
        input {
          opacity: 0;
          position: absolute;
          left: -9999px;
        }

        img {
          cursor: pointer;
          width: 24px;
        }

        button {
          background: none;
          border: none;
          color: #00bfff;
          cursor: pointer;
          font-size: 0.9rem;
        }
      }

      .btn-send {
        display: flex;
        gap: 0.5rem;

        .cancel {
          background: transparent;
          border: 1px solid #00bfff;
          padding: 6px 12px;
          border-radius: 12px;
          color: #00bfff;
          cursor: pointer;
        }

        .send {
          background: #00bfff;
          color: white;
          border: none;
          padding: 6px 14px;
          border-radius: 12px;
          cursor: pointer;

          &:hover {
            background: #009ddb;
          }
        }
      }

      .icon-group {
        display: flex;
        align-items: center;

        .icon {
          svg {
            transition: transform 0.2s ease;
          }

          &:hover svg {
            transform: scale(1.1);
          }
        }
      }
    }
  }
`;