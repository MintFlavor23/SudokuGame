import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Games.css';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

const Games = () => {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();
  const { isAuthenticated, getAuthHeaders } = useAuth();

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
        setError('Failed to load games');
      }
    } catch (err) {
      console.error('Error fetching games:', err);
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const createGame = async (difficulty) => {
    if (!isAuthenticated) {
      alert('Please log in to create a game');
      navigate('/login');
      return;
    }

    try {
      setCreating(true);
      const response = await fetch(`${API_BASE_URL}/api/sudoku`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ difficulty })
      });

      if (response.ok) {
        const data = await response.json();
        navigate(`/game/${data.id}`);
      } else {
        const errorData = await response.json();
        alert(errorData.error || 'Failed to create game');
      }
    } catch (err) {
      console.error('Error creating game:', err);
      alert('Network error. Please try again.');
    } finally {
      setCreating(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
  };

  return (
    <div className="games-container">
      <div className="games-content">
        <h1 className="games-title">Select a Game</h1>
        
        <div className="games-create-buttons">
          <button
            className="create-button"
            onClick={() => createGame('EASY')}
            disabled={creating}
          >
            Create Easy Game
          </button>
          <button
            className="create-button"
            onClick={() => createGame('NORMAL')}
            disabled={creating}
          >
            Create Normal Game
          </button>
          <button
            className="create-button"
            onClick={() => navigate('/custom')}
          >
            Create Custom Game
          </button>
        </div>

        {loading && <div className="loading">Loading games...</div>}
        {error && <div className="error">{error}</div>}
        
        {!loading && !error && (
          <div className="games-list">
            {games.length === 0 ? (
              <div className="no-games">No completed games available. Create a game and complete it to see it here!</div>
            ) : (
              games.map(game => (
                <div
                  key={game.id}
                  className="game-card"
                  onClick={() => navigate(`/game/${game.id}`)}
                >
                  <div className="game-name">{game.name}</div>
                  <div className="game-details">
                    <span className="game-difficulty">{game.difficulty}</span>
                    <span className="game-author">By {game.createdBy}</span>
                    <span className="game-date">{formatDate(game.createdAt)}</span>
                    <span className="game-completions">{game.completionCount} {game.completionCount === 1 ? 'completion' : 'completions'}</span>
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

export default Games;
