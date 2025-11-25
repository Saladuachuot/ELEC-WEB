import React, { useState, useEffect, useCallback } from 'react';
import { gameApi } from '../api/gameApi';
import { Game } from '../types/Game';
import GameCard from '../components/GameCard';
import SearchBar from '../components/SearchBar';
import Filter from '../components/Filter';
import Pagination from '../components/Pagination';

const StorePage: React.FC = () => {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tất cả');

  const categories = ['Tất cả', 'Sinh tồn', 'Kinh dị', 'Giải đố', 'Khác'];

  const loadGames = useCallback(async (page: number, search: string, category: string) => {
    setLoading(true);
    try {
      const { games: loadedGames, total } = await gameApi.getGames(page, 30, search, category);
      setGames(loadedGames);
      setTotalPages(Math.ceil(total / 30));
    } catch (error) {
      console.error('Error loading games:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      loadGames(currentPage, searchTerm, selectedCategory);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [currentPage, searchTerm, selectedCategory, loadGames]);

  const handleSearch = (term: string) => {
    setSearchTerm(term);
    setCurrentPage(1);
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo(0, 0);
  };

  return (
    <div className="store-page">
      <div className="container">
        <div className="store-header">
          <h1>Cửa hàng Game</h1>
          <div className="store-controls">
            <SearchBar
              searchTerm={searchTerm}
              onSearchChange={handleSearch}
              placeholder="Tìm kiếm game..."
            />
            <Filter
              selectedCategory={selectedCategory}
              onCategoryChange={handleCategoryChange}
              categories={categories}
            />
          </div>
        </div>
        
        {loading ? (
          <div className="loading">Đang tải...</div>
        ) : (
          <>
            <div className="games-grid">
              {games.map(game => (
                <GameCard key={game.id} game={game} />
              ))}
            </div>
            
            {games.length === 0 && !loading && (
              <div className="no-games">Không tìm thấy game nào</div>
            )}
            
            {totalPages > 1 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default StorePage;