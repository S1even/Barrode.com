import React, { useEffect, useState } from "react";
import styled from "styled-components";
import * as usersApi from "../../api/users.api";
import { avatarOf } from "../Utils";
import FollowHandler from "./FollowHandler";

/** Suggestions de comptes à suivre (GET /api/users/suggestions). */
const FriendsHint = () => {
  const [suggestions, setSuggestions] = useState(null);

  useEffect(() => {
    let isActive = true; // évite de modifier l'état si le composant a disparu entre-temps
    usersApi
      .getSuggestions()
      .then((users) => isActive && setSuggestions(users))
      .catch(() => isActive && setSuggestions([]));
    return () => {
      isActive = false;
    };
  }, []);

  return (
    <SuggestionsBox>
      <h4>Suggestions</h4>
      {suggestions === null && <p className="info">Chargement...</p>}
      {suggestions?.length === 0 && <p className="info">Aucune suggestion pour le moment</p>}
      <ul>
        {suggestions?.map((user) => (
          <li className="user-hint" key={user.id}>
            <img src={avatarOf(user)} alt={`Avatar de ${user.pseudo}`} />
            <p>{user.pseudo}</p>
            <FollowHandler userId={user.id} />
          </li>
        ))}
      </ul>
    </SuggestionsBox>
  );
};

export default FriendsHint;

const SuggestionsBox = styled.div`
  background: #ffffff;
  border-radius: 20px;
  padding: 1.5rem;
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.1);
  color: #001f3f;
  font-family: "Inter", sans-serif;

  h4 {
    margin-bottom: 1rem;
    font-size: 1.2rem;
    font-weight: bold;
    color: #00bfff;
  }

  .info {
    font-size: 0.85rem;
    color: #666;
  }

  ul {
    list-style: none;
    padding: 0;
    margin: 0;
  }

  .user-hint {
    display: flex;
    align-items: center;
    gap: 0.8rem;
    margin-bottom: 0.8rem;
    background: #f9f9f9;
    border-radius: 12px;
    padding: 0.6rem;

    img {
      width: 40px;
      height: 40px;
      border-radius: 12px;
      object-fit: cover;
    }

    p {
      flex: 1;
      margin: 0;
      font-size: 0.9rem;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
`;
