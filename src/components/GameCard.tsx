import React from 'react';
import { Link } from 'react-router-dom';
import { Game } from '../types/Game';

interface GameCardProps {
  game: Game;
}

const GameCard: React.FC<GameCardProps> = ({ game }) => {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price);
  };

  return (
    <div className="game-card">
      <Link to={`/game/${game.id}`}>
        <div className="game-image">
          <img src={game.image} alt={game.name} />
          <div className="game-overlay">
            <div className="game-price">{formatPrice(game.price)}</div>
          </div>
        </div>
        <div className="game-info">
          <h3 className="game-name">{game.name}</h3>
          <span className="game-category">{game.category}</span>
        </div>
      </Link>
    </div>
  );
};

export default GameCard;