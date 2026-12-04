import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import styled from "styled-components";
import { addComment, loadComments, selectComments } from "../../store/postsSlice";
import { selectCurrentUser } from "../../store/sessionSlice";
import FollowHandler from "../Profil/FollowHandler";
import { avatarOf, dateParser } from "../Utils";
import EditDeleteComment from "./EditDeleteComment";

/** Commentaires d'un post : chargés à l'ouverture, puis formulaire d'ajout. */
const CardComments = ({ post }) => {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const comments = useSelector(selectComments(post.id));
  const currentUser = useSelector(selectCurrentUser);
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(loadComments(post.id));
  }, [dispatch, post.id]);

  const handleComment = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    setError("");
    try {
      await dispatch(addComment({ postId: post.id, text })).unwrap();
      setText("");
    } catch (message) {
      setError(message);
    }
  };

  return (
    <CommentsContainer>
      {!comments && <p>Chargement des commentaires...</p>}
      {comments?.map((comment) => (
        <CommentItem className={comment.author.id === currentUser.id ? "client" : ""} key={comment.id}>
          <CommentHeader>
            <UserInfo>
              <img src={avatarOf(comment.author)} alt={`Avatar de ${comment.author.pseudo}`} />
              <h3>{comment.author.pseudo}</h3>
              <FollowHandler userId={comment.author.id} />
            </UserInfo>
            <TimeStamp>{dateParser(comment.createdAt)}</TimeStamp>
          </CommentHeader>

          <CommentText>{comment.text}</CommentText>

          {comment.author.id === currentUser.id && (
            <EditDeleteComment comment={comment} postId={post.id} />
          )}
        </CommentItem>
      ))}

      <CommentForm onSubmit={handleComment}>
        <CommentInput
          type="text"
          name="text"
          aria-label="Votre commentaire"
          onChange={(e) => setText(e.target.value)}
          value={text}
          placeholder="Laisser un commentaire"
        />
        {error && <ErrorText role="alert">{error}</ErrorText>}
        <CommentSubmit type="submit" value="Envoyer" />
      </CommentForm>
    </CommentsContainer>
  );
};

export default CardComments;

// Styled components pour améliorer l'apparence et la structure
const CommentsContainer = styled.div`
  margin-top: 15px;
  max-height: 400px;
  overflow-y: auto;
  padding: 5px;
`;

const CommentItem = styled.div`
  background-color: #f8f9fa;
  border-radius: 12px;
  padding: 12px;
  margin-bottom: 12px;
  transition: all 0.2s ease;
  
  &.client {
    background-color: #e3f2fd;
    border-left: 3px solid #2196f3;
  }
`;

const CommentHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
`;

const UserInfo = styled.div`
  display: flex;
  align-items: center;
  
  img {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    margin-right: 10px;
    object-fit: cover;
  }
  
  h3 {
    margin: 0;
    font-size: 14px;
    font-weight: 600;
  }
`;

const TimeStamp = styled.span`
  font-size: 12px;
  color: #757575;
`;

const CommentText = styled.p`
  margin: 8px 0;
  font-size: 14px;
  line-height: 1.4;
`;

const CommentForm = styled.form`
  margin-top: 20px;
  display: flex;
  flex-direction: column;
`;

const CommentInput = styled.input`
  padding: 12px;
  border-radius: 12px;
  border: 1px solid #e0e0e0;
  font-size: 14px;
  transition: border 0.3s ease;
  
  &:focus {
    outline: none;
    border-color: #2196f3;
    box-shadow: 0 0 0 2px rgba(33, 150, 243, 0.1);
  }
`;

const CommentSubmit = styled.input`
  background-color: #2196f3;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 10px 15px;
  margin-top: 10px;
  cursor: pointer;
  font-weight: 500;
  align-self: flex-end;
  transition: background-color 0.2s ease;
  
  &:hover {
    background-color: #1976d2;
  }
`;

const ErrorText = styled.p`
  color: #c62828;
  font-size: 0.85rem;
  margin-top: 6px;
`;
