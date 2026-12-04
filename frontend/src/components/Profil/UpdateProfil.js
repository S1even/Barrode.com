import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectCurrentUser, updateBio } from "../../store/sessionSlice";
import * as usersApi from "../../api/users.api";
import { avatarOf, dateParser, DEFAULT_AVATAR } from "../Utils";
import FollowHandler from "./FollowHandler";
import UploadImg from "./UploadImg";

/** Fenêtre listant mes abonnements ou mes abonnés. */
const FollowListPopup = ({ title, users, onClose }) => (
  <div className="popup-profil-container">
    <div className="modal" role="dialog" aria-label={title}>
      <h3>{title}</h3>
      <button type="button" className="cross" aria-label="Fermer" onClick={onClose}>
        &#10005;
      </button>
      {users === null && <p>Chargement...</p>}
      {users?.length === 0 && <p>Personne pour le moment</p>}
      <ul>
        {users?.map((user) => (
          <li key={user.id}>
            <img
              src={avatarOf(user)}
              alt={`Avatar de ${user.pseudo}`}
              onError={(e) => {
                e.target.src = DEFAULT_AVATAR;
              }}
            />
            <h4>{user.pseudo}</h4>
            <div className="follow-handler">
              <FollowHandler userId={user.id} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  </div>
);

/** Page de profil de l'utilisateur connecté : photo, bio, abonnements et abonnés. */
const UpdateProfil = () => {
  const userData = useSelector(selectCurrentUser);
  const [bio, setBio] = useState(userData.bio || "");
  const [updateForm, setUpdateForm] = useState(false);
  const [error, setError] = useState("");
  // Liste affichée dans la fenêtre : { title, users } (users = null pendant le chargement).
  const [popup, setPopup] = useState(null);
  const dispatch = useDispatch();

  const handleUpdate = async () => {
    setError("");
    try {
      await dispatch(updateBio(bio)).unwrap();
      setUpdateForm(false);
    } catch (message) {
      setError(message);
    }
  };

  const openList = async (title, loadList) => {
    setPopup({ title, users: null });
    try {
      const page = await loadList(userData.id);
      setPopup({ title, users: page.items });
    } catch {
      setPopup({ title, users: [] });
    }
  };

  return (
    <div className="profil-container">
      <h1>Profil de {userData.pseudo}</h1>
      <div className="update-container">
        <div className="left-part">
          <h3>Photo de profil</h3>
          <img
            src={avatarOf(userData)}
            alt="Mon avatar"
            className="profile-picture"
            onError={(e) => {
              e.target.src = DEFAULT_AVATAR;
            }}
            referrerPolicy="no-referrer"
          />
          <UploadImg />
        </div>
        <div className="right-part">
          <div className="bio-update">
            <h3>Bio</h3>
            {!updateForm ? (
              <>
                <p onClick={() => setUpdateForm(true)}>{userData.bio || "Aucune bio pour le moment"}</p>
                <button onClick={() => setUpdateForm(true)} className="button update-btn">
                  Modifier bio
                </button>
              </>
            ) : (
              <>
                <textarea
                  aria-label="Ma bio"
                  maxLength={500}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="bio-textarea"
                />
                <button onClick={handleUpdate} className="button validate-btn">
                  Valider modifications
                </button>
              </>
            )}
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
          </div>
          <div className="user-info">
            <h4>Membre depuis le : {dateParser(userData.createdAt)}</h4>
            <div className="user-follow">
              <h5 onClick={() => openList("Abonnements", usersApi.listFollowing)}>
                Abonnements : {userData.stats.followingCount}
              </h5>
              <h5 onClick={() => openList("Abonnés", usersApi.listFollowers)}>
                Abonnés : {userData.stats.followersCount}
              </h5>
            </div>
          </div>
        </div>
      </div>

      {popup && <FollowListPopup title={popup.title} users={popup.users} onClose={() => setPopup(null)} />}
    </div>
  );
};

export default UpdateProfil;
