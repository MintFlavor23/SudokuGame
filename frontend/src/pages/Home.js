import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

const Home = () => {
  return (
    <div className="home-container">
      <div className="home-content">
        <h1 className="home-title">Sudoku</h1>
        <p className="home-subtitle">Challenge your mind with numbers</p>
        <div className="home-buttons">
          <Link to="/games" className="home-button primary">
            Play Game
          </Link>
          <Link to="/rules" className="home-button secondary">
            View Rules
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Home;

