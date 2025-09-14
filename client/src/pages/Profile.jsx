import { useState, useEffect } from 'react';
import { User, Calendar, MapPin, QrCode, Download } from 'lucide-react';
import useAuthStore from '../store/authStore';
import { authAPI, bookingsAPI } from '../services/api';

const Profile = () => {
  const { user, updateUser } = useAuthStore();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming');

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const [userResponse, bookingsResponse] = await Promise.all([
          authAPI.getMe(),
          bookingsAPI.getUserBookings()
        ]);
        
        updateUser(userResponse.data);
        setBookings(bookingsResponse.data);
      } catch (error) {
        console.error('Error fetching user data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [updateUser]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const getUpcomingBookings = () => {
    const now = new Date();
    return bookings.filter(booking => 
      new Date(booking.showtimeId.startTime) > now && 
      booking.status === 'Confirmed'
    );
  };

  const getPastBookings = () => {
    const now = new Date();
    return bookings.filter(booking => 
      new Date(booking.showtimeId.startTime) <= now || 
      booking.status !== 'Confirmed'
    );
  };

  const getEventTitle = (booking) => {
    return booking.showtimeId.movieId 
      ? booking.showtimeId.movieId.title 
      : booking.showtimeId.eventId.title;
  };

  const getEventImage = (booking) => {
    return booking.showtimeId.movieId 
      ? booking.showtimeId.movieId.posterUrl 
      : booking.showtimeId.eventId.bannerUrl;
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
        {/* Profile Header */}
        <div className="bg-white rounded-lg shadow-md p-8 mb-8">
          <div className="flex items-center space-x-6">
            <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center">
              <User className="h-10 w-10 text-primary-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{user?.name}</h1>
              <p className="text-gray-600">{user?.email}</p>
              <p className="text-sm text-gray-500 mt-1">
                Member since {new Date(user?.createdAt).toLocaleDateString('en-US', {
                  month: 'long',
                  year: 'numeric'
                })}
              </p>
            </div>
          </div>
        </div>

        {/* Booking History */}
        <div className="bg-white rounded-lg shadow-md">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">My Bookings</h2>
            
            {/* Tabs */}
            <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
              <button
                onClick={() => setActiveTab('upcoming')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeTab === 'upcoming'
                    ? 'bg-white text-primary-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Upcoming ({getUpcomingBookings().length})
              </button>
              <button
                onClick={() => setActiveTab('past')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeTab === 'past'
                    ? 'bg-white text-primary-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Past ({getPastBookings().length})
              </button>
            </div>
          </div>

          <div className="p-6">
            {activeTab === 'upcoming' ? (
              <div className="space-y-6">
                {getUpcomingBookings().length === 0 ? (
                  <div className="text-center py-12">
                    <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No upcoming bookings</h3>
                    <p className="text-gray-600">You don't have any upcoming bookings yet.</p>
                  </div>
                ) : (
                  getUpcomingBookings().map((booking) => (
                    <div key={booking._id} className="border border-gray-200 rounded-lg p-6">
                      <div className="flex flex-col lg:flex-row gap-6">
                        {/* Event Image */}
                        <div className="lg:w-32 lg:h-48 w-full h-48 lg:flex-shrink-0">
                          <img
                            src={getEventImage(booking)}
                            alt={getEventTitle(booking)}
                            className="w-full h-full object-cover rounded-lg"
                          />
                        </div>

                        {/* Booking Details */}
                        <div className="flex-1">
                          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between">
                            <div className="flex-1">
                              <h3 className="text-xl font-bold text-gray-900 mb-2">
                                {getEventTitle(booking)}
                              </h3>
                              
                              <div className="space-y-2 text-gray-600">
                                <div className="flex items-center">
                                  <Calendar className="h-4 w-4 mr-2" />
                                  <span>{formatDate(booking.showtimeId.startTime)}</span>
                                </div>
                                <div className="flex items-center">
                                  <span className="w-4 h-4 mr-2"></span>
                                  <span>{formatTime(booking.showtimeId.startTime)}</span>
                                </div>
                                <div className="flex items-center">
                                  <MapPin className="h-4 w-4 mr-2" />
                                  <span>{booking.showtimeId.venueId.name}</span>
                                </div>
                                <div className="flex items-center">
                                  <span className="w-4 h-4 mr-2"></span>
                                  <span>{booking.showtimeId.venueId.location}</span>
                                </div>
                              </div>

                              <div className="mt-4">
                                <p className="text-sm text-gray-600">
                                  <span className="font-medium">Seats:</span> {booking.seats.join(', ')}
                                </p>
                                <p className="text-sm text-gray-600">
                                  <span className="font-medium">Total:</span> ${booking.totalPrice}
                                </p>
                              </div>
                            </div>

                            {/* QR Code */}
                            <div className="lg:ml-6 mt-4 lg:mt-0">
                              <div className="bg-white border-2 border-gray-200 rounded-lg p-4 text-center">
                                <QrCode className="h-16 w-16 text-gray-400 mx-auto mb-2" />
                                <p className="text-xs text-gray-500">Digital Ticket</p>
                                <p className="text-xs text-gray-500">#{booking._id.slice(-8)}</p>
                              </div>
                              <button className="mt-2 w-full btn-secondary text-sm">
                                <Download className="h-4 w-4 mr-1" />
                                Download
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            ) : (
              <div className="space-y-6">
                {getPastBookings().length === 0 ? (
                  <div className="text-center py-12">
                    <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No past bookings</h3>
                    <p className="text-gray-600">Your booking history will appear here.</p>
                  </div>
                ) : (
                  getPastBookings().map((booking) => (
                    <div key={booking._id} className="border border-gray-200 rounded-lg p-6 opacity-75">
                      <div className="flex flex-col lg:flex-row gap-6">
                        {/* Event Image */}
                        <div className="lg:w-32 lg:h-48 w-full h-48 lg:flex-shrink-0">
                          <img
                            src={getEventImage(booking)}
                            alt={getEventTitle(booking)}
                            className="w-full h-full object-cover rounded-lg"
                          />
                        </div>

                        {/* Booking Details */}
                        <div className="flex-1">
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="text-xl font-bold text-gray-900 mb-2">
                                {getEventTitle(booking)}
                              </h3>
                              
                              <div className="space-y-2 text-gray-600">
                                <div className="flex items-center">
                                  <Calendar className="h-4 w-4 mr-2" />
                                  <span>{formatDate(booking.showtimeId.startTime)}</span>
                                </div>
                                <div className="flex items-center">
                                  <span className="w-4 h-4 mr-2"></span>
                                  <span>{formatTime(booking.showtimeId.startTime)}</span>
                                </div>
                                <div className="flex items-center">
                                  <MapPin className="h-4 w-4 mr-2" />
                                  <span>{booking.showtimeId.venueId.name}</span>
                                </div>
                              </div>

                              <div className="mt-4">
                                <p className="text-sm text-gray-600">
                                  <span className="font-medium">Seats:</span> {booking.seats.join(', ')}
                                </p>
                                <p className="text-sm text-gray-600">
                                  <span className="font-medium">Total:</span> ${booking.totalPrice}
                                </p>
                                <p className="text-sm text-gray-600">
                                  <span className="font-medium">Status:</span> 
                                  <span className={`ml-1 px-2 py-1 rounded text-xs ${
                                    booking.status === 'Confirmed' 
                                      ? 'bg-green-100 text-green-800'
                                      : booking.status === 'Cancelled'
                                      ? 'bg-red-100 text-red-800'
                                      : 'bg-gray-100 text-gray-800'
                                  }`}>
                                    {booking.status}
                                  </span>
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;

