import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Clock, Star, Calendar, Users, ArrowLeft } from 'lucide-react';
import { moviesAPI, showtimesAPI } from '../services/api';
import useAuthStore from '../store/authStore';
import ReviewForm from '../components/ReviewForm';
import ReviewList from '../components/ReviewList';

const MovieDetail = () => {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [showtimes, setShowtimes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState('');
  const [reviewsKey, setReviewsKey] = useState(0);
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    const fetchMovieDetails = async () => {
      try {
        const [movieResponse, showtimesResponse] = await Promise.all([
          moviesAPI.getById(id),
          showtimesAPI.getByMovie(id)
        ]);
        
        setMovie(movieResponse.data);
        setShowtimes(showtimesResponse.data);
        
        // Set default selected date to first available showtime
        if (showtimesResponse.data.length > 0) {
          const firstDate = new Date(showtimesResponse.data[0].startTime).toISOString().split('T')[0];
          setSelectedDate(firstDate);
        }
      } catch (error) {
        console.error('Error fetching movie details:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMovieDetails();
  }, [id]);

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const formatShowtime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric'
    });
  };

  const getAvailableDates = () => {
    const dates = [...new Set(showtimes.map(st => 
      new Date(st.startTime).toISOString().split('T')[0]
    ))];
    return dates.sort();
  };

  const getShowtimesForDate = (date) => {
    return showtimes.filter(st => 
      new Date(st.startTime).toISOString().split('T')[0] === date
    );
  };

  const handleReviewAdded = () => {
    setReviewsKey(prev => prev + 1);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Movie not found</h2>
          <Link to="/movies" className="text-primary-600 hover:text-primary-700">
            Back to Movies
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <Link
          to="/movies"
          className="inline-flex items-center text-primary-600 hover:text-primary-700 mb-6"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          Back to Movies
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Movie Poster */}
          <div className="lg:col-span-1">
            <div className="aspect-[2/3] rounded-lg overflow-hidden shadow-lg">
              <img
                src={movie.posterUrl}
                alt={movie.title}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Movie Details */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md p-8">
              <h1 className="text-4xl font-bold text-gray-900 mb-4">{movie.title}</h1>
              
              <div className="flex flex-wrap items-center gap-4 mb-6">
                <div className="flex items-center text-gray-600">
                  <Clock className="h-5 w-5 mr-2" />
                  <span>{formatDuration(movie.durationMinutes)}</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <Star className="h-5 w-5 mr-2 text-yellow-400 fill-current" />
                  <span>{movie.rating}</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <Calendar className="h-5 w-5 mr-2" />
                  <span>{new Date(movie.releaseDate).getFullYear()}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mb-6">
                {movie.genre.map((genre, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-primary-100 text-primary-800 text-sm font-medium rounded-full"
                  >
                    {genre}
                  </span>
                ))}
              </div>

              <div className="mb-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Synopsis</h3>
                <p className="text-gray-700 leading-relaxed">{movie.synopsis}</p>
              </div>

              {movie.cast.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">Cast</h3>
                  <div className="flex flex-wrap gap-2">
                    {movie.cast.map((actor, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded"
                      >
                        {actor}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Showtimes Section */}
              <div className="border-t pt-8">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Showtimes</h3>
                
                {showtimes.length === 0 ? (
                  <p className="text-gray-600">No showtimes available for this movie.</p>
                ) : (
                  <div>
                    {/* Date Selection */}
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select Date
                      </label>
                      <select
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="input-field max-w-xs"
                      >
                        {getAvailableDates().map(date => (
                          <option key={date} value={date}>
                            {formatDate(date)}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Showtimes for selected date */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {getShowtimesForDate(selectedDate).map((showtime) => (
                        <div
                          key={showtime._id}
                          className="border border-gray-200 rounded-lg p-4 hover:border-primary-300 transition-colors"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-gray-900">
                              {formatShowtime(showtime.startTime)}
                            </span>
                            <span className="text-sm text-gray-600">
                              ${showtime.basePrice}
                            </span>
                          </div>
                          <div className="flex items-center text-sm text-gray-600 mb-3">
                            <Users className="h-4 w-4 mr-1" />
                            <span>{showtime.venueId.name}</span>
                          </div>
                          <p className="text-sm text-gray-600 mb-4">
                            {showtime.venueId.location}
                          </p>
                          {isAuthenticated ? (
                            <Link
                              to={`/book/${showtime._id}`}
                              className="w-full btn-primary text-center block"
                            >
                              Book Tickets
                            </Link>
                          ) : (
                            <Link
                              to="/login"
                              className="w-full btn-secondary text-center block"
                            >
                              Login to Book
                            </Link>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="mt-8">
          <ReviewList key={reviewsKey} movieId={movie._id} />
          
          {isAuthenticated && (
            <div className="mt-6">
              <ReviewForm 
                movieId={movie._id} 
                onReviewAdded={handleReviewAdded}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MovieDetail;

