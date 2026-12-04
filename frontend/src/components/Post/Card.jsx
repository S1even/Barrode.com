import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import styled from "styled-components";
import { avatarOf, clickable, dateParser, formatDistance } from "../Utils";
import FollowHandler from "../Profil/FollowHandler";
import { editPost, toggleLike } from "../../store/postsSlice";
import { selectCurrentUser } from "../../store/sessionSlice";
import DeleteCard from "./DeleteCard";
import CardComments from "./CardComments";
import MapViewer from "../MapViewer";

/** Un post du fil : auteur, message, photo, tracé, likes et commentaires. */
const Card = ({ post }) => {
  const [isUpdated, setIsUpdated] = useState(false);
  const [textUpdate, setTextUpdate] = useState(post.message);
  const [showComments, setShowComments] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [error, setError] = useState("");

  const currentUser = useSelector(selectCurrentUser);
  const dispatch = useDispatch();

  const isMine = post.author.id === currentUser?.id;
  const hasTrace = post.path?.length > 0;

  const updateItem = async () => {
    setError("");
    if (textUpdate.trim() && textUpdate !== post.message) {
      try {
        await dispatch(editPost({ postId: post.id, message: textUpdate })).unwrap();
      } catch (message) {
        setError(message);
        return;
      }
    }
    setIsUpdated(false);
  };

  const handleLike = async () => {
    setError("");
    try {
      await dispatch(toggleLike(post)).unwrap();
    } catch (message) {
      setError(message);
    }
  };

  return (
    <StyledCard>
      <CardContent>
        <div className="card-left">
          <img src={avatarOf(post.author)} alt={`Avatar de ${post.author.pseudo}`} />
        </div>
        <div className="card-right">
          <div className="card-header">
            <div className="pseudo">
              <h3>{post.author.pseudo}</h3>
              <FollowHandler userId={post.author.id} />
            </div>
            <span>{dateParser(post.createdAt)}</span>
          </div>

          {!isUpdated ? (
            <p>{post.message}</p>
          ) : (
            <div className="update-post">
              <textarea
                aria-label="Modifier le message"
                value={textUpdate}
                onChange={(e) => setTextUpdate(e.target.value)}
              />
              <div className="button-container">
                <button className="btn" onClick={updateItem}>
                  Valider modification
                </button>
              </div>
            </div>
          )}

          {post.pictureUrl && <img src={post.pictureUrl} alt="Illustration du post" className="card-pic" />}

          {isMine && (
            <div className="button-container">
              <div {...clickable(() => setIsUpdated(!isUpdated))} aria-label="Modifier le post">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  strokeWidth="1.5"
                  stroke="#2c3e50"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                  <path d="M9 7h-3a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-3" />
                  <path d="M9 15h3l8.5 -8.5a1.5 1.5 0 0 0 -3 -3l-8.5 8.5v3" />
                  <line x1="16" y1="5" x2="19" y2="8" />
                </svg>
              </div>
              <DeleteCard id={post.id} />
            </div>
          )}

          <CardFooter>
            <div
              className="comment-icon"
              {...clickable(() => setShowComments(!showComments))}
              aria-label="Afficher les commentaires"
              aria-expanded={showComments}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                stroke="#2c3e50"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                <path d="M4 21v-13a3 3 0 0 1 3 -3h10a3 3 0 0 1 3 3v6a3 3 0 0 1 -3 3h-9l-4 4" />
                <line x1="8" y1="9" x2="16" y2="9" />
                <line x1="8" y1="13" x2="14" y2="13" />
              </svg>
              <span>{post.commentsCount}</span>
            </div>

            <div
              className="like-icon"
              {...clickable(handleLike)}
              aria-label={post.likedByMe ? "Retirer mon like" : "Aimer ce post"}
              aria-pressed={post.likedByMe}
            >
              <HeartIcon className={post.likedByMe ? "liked" : "not-liked"}>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                  <path d="M12,21.35L10.55,20.03C5.4,15.36 2,12.27 2,8.5C2,5.41 4.42,3 7.5,3C9.24,3 10.91,3.81 12,5.08C13.09,3.81 14.76,3 16.5,3C19.58,3 22,5.41 22,8.5C22,12.27 18.6,15.36 13.45,20.03L12,21.35Z" />
                </svg>
              </HeartIcon>
              <span>{post.likesCount}</span>
            </div>
          </CardFooter>

          {error && <ErrorText role="alert">{error}</ErrorText>}

          {hasTrace && (
            <MapButton onClick={() => setShowMap(true)} title="Voir le tracé">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                fill="none"
                stroke="#2c3e50"
                strokeWidth="1.5"
                viewBox="0 0 24 24"
              >
                <path d="M9 2L15 6L9 10L3 6L9 2Z" />
                <path d="M15 6V18L9 22V10" />
              </svg>
              <span>
                Voir le tracé
                {post.totalDistance > 0 && ` (${formatDistance(post.totalDistance)})`}
              </span>
            </MapButton>
          )}
        </div>
      </CardContent>

      {showComments && (
        <CommentsSection>
          <CardComments post={post} />
        </CommentsSection>
      )}

      {showMap && <MapViewer path={post.path} onClose={() => setShowMap(false)} />}
    </StyledCard>
  );
};

export default Card;

const StyledCard = styled.li`
  background: #ffffff;
  border-radius: 20px;
  margin: 1rem auto;
  padding: 0;
  box-shadow: 0 2px 8px rgba(0, 31, 63, 0.1);
  color: #001f3f;
  font-family: 'Inter', sans-serif;
  max-width: 800px;
  overflow: hidden;
  list-style-type: none;


@media (max-width: 768px) {
  border-radius: 15px;
  margin: 0.8rem auto;
}
`;

const CardContent = styled.div`
  display: flex;
  padding: 1.5rem;

  @media (max-width: 768px) {
    padding: 1rem;
  }

  .card-left {
    margin-right: 1rem;

    img {
      width: 60px;
      height: 60px;
      border-radius: 16px;
      object-fit: cover;
    }
  }

  .card-right {
    flex: 1;

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .pseudo {
        display: flex;
        align-items: center;
        gap: 0.5rem;

        h3 {
          margin: 0;
          color: #001f3f;
        }
      }

      span {
        font-size: 0.85rem;
        color: #888;
      }
    }

    p {
      margin: 1rem 0;
      line-height: 1.5;
    }

    .update-post {
      textarea {
        width: 100%;
        min-height: 80px;
        border: 1px solid #ccc;
        border-radius: 10px;
        padding: 0.5rem;
        font-size: 0.95rem;
      }

      .button-container {
        margin-top: 0.5rem;

        .btn {
          background: #00bfff;
          color: white;
          border: none;
          padding: 0.4rem 0.8rem;
          border-radius: 8px;
          cursor: pointer;

          &:hover {
            background: #009ddb;
          }
        }
      }
    }

    .card-pic {
      width: 100%;
      border-radius: 12px;
      margin-top: 1rem;
    }

    iframe {
      width: 100%;
      height: 300px;
      border-radius: 12px;
      margin-top: 1rem;
    }

    .button-container {
      display: flex;
      gap: 1rem;
      margin-top: 0.5rem;

      div {
        cursor: pointer;
      }
    }
  }
`;

const CardFooter = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-top: 1rem;

  .comment-icon, .like-icon {
    display: flex;
    align-items: center;
    gap: 0.3rem;
    cursor: pointer;
    transition: transform 0.2s ease;

    &:hover {
      transform: scale(1.05);
    }

    span {
      font-size: 0.9rem;
      color: #666;
    }
  }

  img, svg {
    width: 20px;
    cursor: pointer;
  }
`;

const MapButton = styled.button`
  display: flex;
  align-items: center;
  background: none;
  border: none;
  padding: 8px 0;
  cursor: pointer;
  margin-top: 10px;
  color: #2c3e50;
  font-size: 14px;
  transition: opacity 0.2s ease;

  &:hover {
    opacity: 0.8;
  }

  svg {
    margin-right: 5px;
  }
`;

const CommentsSection = styled.div`
  border-top: 1px solid #eaeaea;
  padding: 1rem 1.5rem;
  background-color: #fafafa;
`;

const HeartIcon = styled.div`
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.2s;

  &:hover {
    transform: scale(1.2);
  }

  &.not-liked svg {
    fill: none;
    stroke: #2c3e50;
    stroke-width: 1.5;
  }

  &.liked svg {
    fill: #e74c3c;
    stroke: #e74c3c;
  }

  svg {
    width: 100%;
    height: 100%;
  }
`;

const ErrorText = styled.p`
  color: #c62828;
  font-size: 0.85rem;
`;
