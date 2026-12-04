import React from "react";
import { useDispatch, useSelector } from "react-redux";
import styled from "styled-components";
import {
  followUser,
  selectCurrentUser,
  selectIsFollowing,
  unfollowUser,
} from "../../store/sessionSlice";

/**
 * Bouton « Suivre » / « Abonné » à côté d'un utilisateur.
 * Rien n'est affiché pour son propre compte.
 */
const FollowHandler = ({ userId }) => {
  const currentUser = useSelector(selectCurrentUser);
  const isFollowed = useSelector(selectIsFollowing(userId));
  const dispatch = useDispatch();

  if (!userId || userId === currentUser?.id) return null;

  return isFollowed ? (
    <FollowButton className="followed" onClick={() => dispatch(unfollowUser(userId))}>
      Abonné
    </FollowButton>
  ) : (
    <FollowButton onClick={() => dispatch(followUser(userId))}>Suivre</FollowButton>
  );
};

export default FollowHandler;

const FollowButton = styled.button`
  border-radius: 10px;
  padding: 3px 10px;
  font-size: 0.8rem;
  cursor: pointer;
  background: #00bfff;
  color: #fff;
  border: 1px solid #00bfff;
  white-space: nowrap;

  &.followed {
    background: transparent;
    color: #00bfff;
  }
`;
