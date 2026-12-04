import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { NavLink } from "react-router-dom";
import styled from "styled-components";
import { loadTrending, selectTrending } from "../store/postsSlice";
import { avatarOf } from "./Utils";

/** Encadré « Tendances » : les 3 posts les plus aimés (GET /api/posts/trending). */
const Trends = () => {
  const trendList = useSelector(selectTrending);
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(loadTrending());
  }, [dispatch]);

  return (
    <TrendingWrapper>
      <div className="trending-box">
        <h4>Tendances</h4>
        {trendList.length === 0 && <p className="empty">Aucune tendance pour le moment</p>}
        <NavLink to="/trending">
          <ul>
            {trendList.map((post) => (
              <li key={post.id}>
                <div className="media">
                  <img src={post.pictureUrl || avatarOf(post.author)} alt="" />
                </div>
                <div className="trend-content">
                  <p>{post.message}</p>
                  <span>
                    {post.likesCount} like{post.likesCount > 1 ? "s" : ""} · Lire
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </NavLink>
      </div>
    </TrendingWrapper>
  );
};

export default Trends;

// Styles

const TrendingWrapper = styled.div`
  background: #ffffff;
  border-radius: 20px;
  padding: 1.5rem;
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.1);
  color: #001f3f;
  font-family: 'Inter', sans-serif;

  .trending-box {
    a {
      text-decoration: none;
    }

    .empty {
      font-size: 0.85rem;
      color: #666;
    }

    h4 {
      margin-bottom: 1rem;
      font-size: 1.2rem;
      font-weight: bold;
      color: #00bfff;
    }

    ul {
      list-style: none;
      padding: 0;
      margin: 0;

      li {
        display: flex;
        align-items: center;
        gap: 0.8rem;
        margin-bottom: 1rem;
        background: #f9f9f9;
        border-radius: 12px;
        padding: 0.7rem;
        transition: all 0.3s ease;

        &:hover {
          background-color: #eaf6ff;
        }

        .media {
          width: 50px;
          height: 50px;

          img {
            width: 100%;
            height: 100%;
            border-radius: 10px;
            object-fit: cover;
          }
        }

        .trend-content {
          flex: 1;

          p {
            margin: 0;
            font-size: 0.85rem;
            color: #333;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            max-width: 150px;
          }

          span {
            display: inline-block;
            margin-top: 0.3rem;
            font-size: 0.75rem;
            color: #00bfff;
          }
        }
      }
    }
  }
`;
