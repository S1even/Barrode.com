import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import '../styles/feed.css';
import Navbar from '../components/Navbar';
import Card from "../components/Post/Card";
import Trends from "../components/Trends";
import FriendsHint from "../components/Profil/FriendsHint";
import { loadTrending, selectTrending } from "../store/postsSlice";
import Image from '../styles/assets/img/BanniereBarrode.png';

/** Page « Tendances » : les posts les plus aimés, en entier. */
const Trending = () => {
  const trendList = useSelector(selectTrending);
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(loadTrending());
  }, [dispatch]);

  return (
    <div className="feed-page">
      <div className="home-container">
        <Navbar />
        <img src={Image} alt="Barrode" className="image-classPF" />
        <ul>
          {trendList.map((post) => (
            <Card post={post} key={post.id} />
          ))}
        </ul>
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

export default Trending;
