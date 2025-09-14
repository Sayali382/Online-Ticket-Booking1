import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Star, Clock, Calendar, Trash2 } from 'lucide-react';
import { wishlistAPI } from '../services/api';

const Wishlist = () => {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWishlist();
  }, []);

  const fetchWishlist = async () => {
    try {
      const response = await wishlistAPI.getAll();
      setWishlist(response.data);
    } catch (error) {
      console.error('Error fetching wishlist:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFromWishlist = async (wishlistId) => {
    try {
      await wishlistAPI.remove(wishlistId);
      setWishlist(prev => prev.filter(item => item._id !== wishlistId));
    } catch (error) {
      console.error('Error removing from wishlist:', error);
    }
  };

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">My Wishlist</h1>
          <p className="text-lg text-gray-600">
            Movies and events you've saved for later
          </p>
        </div>

        {wishlist.length === 0 ? (
          <div className="text-center py-12">
            <Heart className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-gray-900 mb-2">Your wishlist is empty</h3>
            <p className="text-gray-600 mb-6">
              Start adding movies and events you'd like to watch or attend!
            </p>
            <div className="space-x-4">
              <Link
                to="/movies"
                className="btn-primary"
              >
                Browse Movies
              </Link>
              <Link
                to="/events"
                className="btn-secondary"
              >
                Browse Events
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {wishlist.map((item) => {
              const content = item.movieId || item.eventId;
              const isMovie = !!item.movieId;
              
              return (
                <div key={item._id} className="group card hover:shadow-lg transition-shadow duration-300 relative">
                  {/* Remove from wishlist button */}
                  <button
                    onClick={() => handleRemoveFromWishlist(item._id)}
                    className="absolute top-2 right-2 z-10 p-2 bg-white rounded-full shadow-md hover:bg-red-50 hover:text-red-500 transition-colors"
                    title="Remove from wishlist"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>

                  <Link to={isMovie ? `/movie/${content._id}` : `/event/${content._id}`}>
                    <div className={`overflow-hidden ${isMovie ? 'aspect-[2/3]' : 'aspect-video'}`}>
                      <img
                        src={isMovie ? content.posterUrl : content.bannerUrl}
                        alt={content.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                        {content.title}
                      </h3>
                      
                      <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                        {isMovie ? (
                          <>
                            <span className="flex items-center">
                              <Clock className="h-4 w-4 mr-1" />
                              {formatDuration(content.durationMinutes)}
                            </span>
                            <span className="flex items-center">
                              <Star className="h-4 w-4 text-yellow-400 fill-current mr-1" />
                              {content.rating}
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="flex items-center">
                              <Calendar className="h-4 w-4 mr-1" />
                              {formatDate(content.eventDate)}
                            </span>
                            <span className="px-2 py-1 bg-primary-100 text-primary-800 text-xs rounded">
                              {content.eventType}
                            </span>
                          </>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-1 mb-3">
                        {(content.genre || [content.eventType]).slice(0, 2).map((tag, index) => (
                          <span
                            key={index}
                            className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <div className="mt-4">
                        <span className="text-primary-600 font-medium">
                          {isMovie ? 'Book Movie Tickets' : 'Book Event Tickets'} →
                        </span>
                      </div>
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Wishlist;
