import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import InfiniteScroll from "react-infinite-scroll-component";
import { loadFeed, selectFeed } from "../store/postsSlice";
import Card from "./Post/Card";
import '../styles/Thread.css';

/**
 * Fil d'actualité avec défilement infini : la page suivante est chargée quand
 * on arrive en bas de la zone qui défile (identifiant `scrollableTarget`).
 */
const Thread = ({ scrollableTarget }) => {
  const dispatch = useDispatch();
  const { items, hasMore, error } = useSelector(selectFeed);

  // À l'arrivée sur la page : on recharge la première page (données fraîches).
  useEffect(() => {
    dispatch(loadFeed({ reset: true }));
  }, [dispatch]);

  return (
    <div className="thread-container">
      {error && <p className="end-message" role="alert">{error}</p>}
      <InfiniteScroll
        dataLength={items.length}
        next={() => dispatch(loadFeed())}
        hasMore={hasMore && !error}
        scrollableTarget={scrollableTarget}
        loader={<div className="loading">Chargement...</div>}
        endMessage={
          <div className="end-message">
            {items.length > 0 ? "Tous les posts sont affichés" : "Aucun post pour le moment"}
          </div>
        }
      >
        <ul>
          {items.map((post) => (
            <Card post={post} key={post.id} />
          ))}
        </ul>
      </InfiniteScroll>
    </div>
  );
};

export default Thread;
