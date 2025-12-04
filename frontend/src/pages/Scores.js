import React, { useState, useEffect } from 'react';
import './Scores.css';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

// High score page: list all games ordered by number of players who have completed them.
// Games with 0 completions are filtered out and never shown (handled by the backend).
const Scores = () => {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchGames();
  }, []);

  const fetchGames = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/sudoku`);
      if (response.ok) {
        const data = await response.json();
        setGames(data);
      } else {
        setError('Failed to load high scores');
      }
    } catch (err) {
      console.error('Error fetching scores:', err);
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="scores-container">
      <div className="scores-content">
        <h1 className="scores-title">High Scores</h1>
        {loading && <div className="loading">Loading scores...</div>}
        {error && <div className="error">{error}</div>}
        {!loading && !error && (
          <div className="scores-table">
            <div className="scores-header">
              <div className="score-rank">Rank</div>
              <div className="score-game">Game</div>
              <div className="score-difficulty">Difficulty</div>
              <div className="score-completions">Players Completed</div>
            </div>
            {games.length === 0 ? (
              <div className="no-scores">
                No completed games yet. Complete a game to see it appear here.
              </div>
            ) : (
              games.map((game, index) => (
                <div
                  key={game.id}
                  className="score-row"
                >
                  <div className="score-rank">{index + 1}</div>
                  <div className="score-game">{game.name}</div>
                  <div className="score-difficulty">{game.difficulty}</div>
                  <div className="score-completions">
                    {game.completionCount} {game.completionCount === 1 ? 'player' : 'players'}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Scores;
