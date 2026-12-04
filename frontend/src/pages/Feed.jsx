import React from "react";
import '../styles/feed.css';
import Navbar from '../components/Navbar';
import NewPostForm from "../components/Post/NewPostFrom";
import Thread from "../components/Thread";
import Trends from "../components/Trends";
import FriendsHint from "../components/Profil/FriendsHint";

// Identifiant de la zone qui défile : le défilement infini du fil s'y accroche.
const SCROLL_AREA_ID = "feed-scroll-area";

const Feed = () => {
  return (
    <div className="feed-page">
      <div className="home-container" id={SCROLL_AREA_ID}>
        <Navbar />
        <NewPostForm />
        <Thread scrollableTarget={SCROLL_AREA_ID} />
      </div>
      <aside className="right-side">
        <div className="right-side-container">
          <Trends />
          <FriendsHint />
        </div>
      </aside>
    </div>
  );
};

export default Feed;
