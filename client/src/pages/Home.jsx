import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Play, Calendar, Star } from 'lucide-react';
import { moviesAPI, eventsAPI } from '../services/api';

const Home = () => {
  const [featuredMovies, setFeaturedMovies] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [moviesResponse, eventsResponse] = await Promise.all([
          moviesAPI.getAll(),
          eventsAPI.getAll()
        ]);
        
        setFeaturedMovies(moviesResponse.data.slice(0, 6));
        setUpcomingEvents(eventsResponse.data.slice(0, 6));
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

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
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-96 md:h-[500px] bg-gradient-to-r from-primary-600 to-primary-800">
        <div className="absolute inset-0 bg-black opacity-40"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center">
          <div className="text-white">
            <h1 className="text-4xl md:text-6xl font-bold mb-4">
              Welcome to ShowTime
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-gray-200">
              Book tickets for the latest movies and exciting events
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/movies"
                className="inline-flex items-center px-6 py-3 bg-white text-primary-600 font-semibold rounded-lg hover:bg-gray-100 transition-colors"
              >
                <Play className="mr-2 h-5 w-5" />
                Browse Movies
              </Link>
              <Link
                to="/events"
                className="inline-flex items-center px-6 py-3 border-2 border-white text-white font-semibold rounded-lg hover:bg-white hover:text-primary-600 transition-colors"
              >
                <Calendar className="mr-2 h-5 w-5" />
                View Events
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Now Showing Movies */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-gray-900">Now Showing</h2>
            <Link
              to="/movies"
              className="text-primary-600 hover:text-primary-700 font-medium"
            >
              View All Movies →
            </Link>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
            {featuredMovies.map((movie) => (
              <Link
                key={movie._id}
                to={`/movie/${movie._id}`}
                className="group card hover:shadow-lg transition-shadow duration-300"
              >
                <div className="aspect-[2/3] overflow-hidden">
                  <img
                    src={movie.posterUrl}
                    alt={movie.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2">
                    {movie.title}
                  </h3>
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>{movie.genre[0]}</span>
                    <span>{formatDuration(movie.durationMinutes)}</span>
                  </div>
                  <div className="flex items-center mt-2">
                    <Star className="h-4 w-4 text-yellow-400 fill-current" />
                    <span className="ml-1 text-sm text-gray-600">{movie.rating}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Upcoming Events */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-gray-900">Upcoming Events</h2>
            <Link
              to="/events"
              className="text-primary-600 hover:text-primary-700 font-medium"
            >
              View All Events →
            </Link>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {upcomingEvents.map((event) => (
              <Link
                key={event._id}
                to={`/event/${event._id}`}
                className="group card hover:shadow-lg transition-shadow duration-300"
              >
                <div className="aspect-video overflow-hidden">
                  <img
                    src={event.bannerUrl}
                    alt={event.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-2 py-1 bg-primary-100 text-primary-800 text-xs font-medium rounded">
                      {event.eventType}
                    </span>
                    <span className="text-sm text-gray-600">
                      {formatDate(event.eventDate)}
                    </span>
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                    {event.title}
                  </h3>
                  <p className="text-sm text-gray-600 line-clamp-3">
                    {event.description}
                  </p>
                  {event.performers.length > 0 && (
                    <p className="text-sm text-gray-500 mt-2">
                      Featuring: {event.performers.slice(0, 2).join(', ')}
                      {event.performers.length > 2 && '...'}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-16 bg-primary-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Book Your Tickets?
          </h2>
          <p className="text-xl text-primary-100 mb-8">
            Join thousands of movie and event lovers who trust ShowTime
          </p>
          <Link
            to="/register"
            className="inline-flex items-center px-8 py-3 bg-white text-primary-600 font-semibold rounded-lg hover:bg-gray-100 transition-colors"
          >
            Get Started Today
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;

