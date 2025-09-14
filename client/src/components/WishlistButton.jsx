import { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';
import { wishlistAPI } from '../services/api';
import useAuthStore from '../store/authStore';

const WishlistButton = ({ movieId, eventId, size = 'default' }) => {
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [wishlistId, setWishlistId] = useState(null);
  const [loading, setLoading] = useState(false);
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (isAuthenticated) {
      checkWishlistStatus();
    }
  }, [isAuthenticated, movieId, eventId]);

  const checkWishlistStatus = async () => {
    try {
      const response = await wishlistAPI.check(movieId, eventId);
      setIsInWishlist(response.data.inWishlist);
      setWishlistId(response.data.wishlistId);
    } catch (error) {
      console.error('Error checking wishlist status:', error);
    }
  };

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      // Redirect to login or show login modal
      return;
    }

    setLoading(true);
    try {
      if (isInWishlist) {
        // Remove from wishlist
        await wishlistAPI.remove(wishlistId);
        setIsInWishlist(false);
        setWishlistId(null);
      } else {
        // Add to wishlist
        const response = await wishlistAPI.add({
          ...(movieId ? { movieId } : { eventId })
        });
        setIsInWishlist(true);
        setWishlistId(response.data._id);
      }
    } catch (error) {
      console.error('Error toggling wishlist:', error);
      // Show error message to user
    } finally {
      setLoading(false);
    }
  };

  const sizeClasses = {
    small: 'h-5 w-5',
    default: 'h-6 w-6',
    large: 'h-8 w-8'
  };

  const buttonSizeClasses = {
    small: 'p-1',
    default: 'p-2',
    large: 'p-3'
  };

  return (
    <button
      onClick={handleToggleWishlist}
      disabled={loading}
      className={`
        ${buttonSizeClasses[size]}
        rounded-full transition-all duration-200 hover:scale-110
        ${isInWishlist 
          ? 'bg-red-500 text-white hover:bg-red-600' 
          : 'bg-white text-gray-400 hover:text-red-500 hover:bg-red-50'
        }
        ${loading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        shadow-md hover:shadow-lg
      `}
      title={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
    >
      <Heart 
        className={`${sizeClasses[size]} ${isInWishlist ? 'fill-current' : ''}`}
      />
    </button>
  );
};

export default WishlistButton;
