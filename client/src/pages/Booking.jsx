import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CreditCard, Check } from 'lucide-react';
import { showtimesAPI, venuesAPI, bookingsAPI } from '../services/api';
import useBookingStore from '../store/bookingStore';

const Booking = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [showtime, setShowtime] = useState(null);
  const [venue, setVenue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(1);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [paymentData, setPaymentData] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardName: ''
  });
  const [bookingLoading, setBookingLoading] = useState(false);

  const {
    setSelectedShowtime,
    setSelectedSeats: setStoreSeats,
    setTotalPrice,
    resetBooking
  } = useBookingStore();

  useEffect(() => {
    const fetchBookingData = async () => {
      try {
        const showtimeResponse = await showtimesAPI.getById(id);
        const venueResponse = await venuesAPI.getById(showtimeResponse.data.venueId._id);
        
        setShowtime(showtimeResponse.data);
        setVenue(venueResponse.data);
        setSelectedShowtime(showtimeResponse.data);
      } catch (error) {
        console.error('Error fetching booking data:', error);
        navigate('/');
      } finally {
        setLoading(false);
      }
    };

    fetchBookingData();
  }, [id, navigate, setSelectedShowtime]);

  const handleSeatClick = (seatId) => {
    if (showtime.bookedSeats.includes(seatId)) {
      return; // Seat is already booked
    }

    setSelectedSeats(prev => {
      const newSeats = prev.includes(seatId)
        ? prev.filter(seat => seat !== seatId)
        : [...prev, seatId];
      
      setStoreSeats(newSeats);
      return newSeats;
    });
  };

  const getSeatPrice = (seatId) => {
    if (!venue) return 0;
    
    for (const row of venue.seatMap.rows) {
      const seat = row.seats.find(s => s.seatId === seatId);
      if (seat) {
        return seat.price;
      }
    }
    return showtime?.basePrice || 0;
  };

  const calculateTotal = () => {
    return selectedSeats.reduce((total, seatId) => {
      return total + getSeatPrice(seatId);
    }, 0);
  };

  const handleProceedToPayment = () => {
    setTotalPrice(calculateTotal());
    setStep(2);
  };

  const handlePaymentChange = (e) => {
    const { name, value } = e.target;
    
    let formattedValue = value;
    
    // Format card number (add spaces every 4 digits)
    if (name === 'cardNumber') {
      const cleaned = value.replace(/\D/g, '');
      formattedValue = cleaned.replace(/(\d{4})(?=\d)/g, '$1 ');
    }
    
    // Format expiry date (MM/YY)
    if (name === 'expiryDate') {
      const cleaned = value.replace(/\D/g, '');
      if (cleaned.length >= 2) {
        formattedValue = cleaned.substring(0, 2) + '/' + cleaned.substring(2, 4);
      } else {
        formattedValue = cleaned;
      }
    }
    
    // Limit CVV to 3 digits
    if (name === 'cvv') {
      formattedValue = value.replace(/\D/g, '').substring(0, 3);
    }
    
    setPaymentData({
      ...paymentData,
      [name]: formattedValue
    });
  };

  const validatePaymentForm = () => {
    const errors = {};
    
    // Validate card number (16 digits)
    const cardNumber = paymentData.cardNumber.replace(/\s/g, '');
    if (!cardNumber || cardNumber.length !== 16) {
      errors.cardNumber = 'Card number must be 16 digits';
    }
    
    // Validate expiry date (MM/YY format)
    const expiryRegex = /^(0[1-9]|1[0-2])\/\d{2}$/;
    if (!paymentData.expiryDate || !expiryRegex.test(paymentData.expiryDate)) {
      errors.expiryDate = 'Please enter a valid expiry date (MM/YY)';
    }
    
    // Validate CVV (3 digits)
    if (!paymentData.cvv || paymentData.cvv.length !== 3) {
      errors.cvv = 'CVV must be 3 digits';
    }
    
    // Validate cardholder name
    if (!paymentData.cardName || paymentData.cardName.trim().length < 2) {
      errors.cardName = 'Please enter a valid cardholder name';
    }
    
    return errors;
  };

  const handleConfirmBooking = async () => {
    // Validate payment form
    const errors = validatePaymentForm();
    if (Object.keys(errors).length > 0) {
      alert('Please fix the following errors:\n' + Object.values(errors).join('\n'));
      return;
    }
    
    setBookingLoading(true);
    try {
      await bookingsAPI.create({
        showtimeId: showtime._id,
        seats: selectedSeats,
        totalPrice: calculateTotal()
      });
      
      resetBooking();
      navigate('/profile');
    } catch (error) {
      console.error('Booking error:', error);
      alert('Booking failed. Please try again.');
    } finally {
      setBookingLoading(false);
    }
  };

  const getSeatStatus = (seatId) => {
    if (showtime?.bookedSeats.includes(seatId)) {
      return 'booked';
    }
    if (selectedSeats.includes(seatId)) {
      return 'selected';
    }
    return 'available';
  };

  const getSeatType = (seatId) => {
    if (!venue) return 'standard';
    
    for (const row of venue.seatMap.rows) {
      const seat = row.seats.find(s => s.seatId === seatId);
      if (seat) {
        return seat.seatType;
      }
    }
    return 'standard';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!showtime || !venue) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Showtime not found</h2>
          <button onClick={() => navigate('/')} className="text-primary-600 hover:text-primary-700">
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-primary-600 hover:text-primary-700 mr-6"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {showtime.movieId ? showtime.movieId.title : showtime.eventId.title}
            </h1>
            <p className="text-gray-600">
              {venue.name} • {new Date(showtime.startTime).toLocaleDateString()} at{' '}
              {new Date(showtime.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Seat Selection */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                {step === 1 ? 'Select Your Seats' : 'Payment Information'}
              </h2>

              {step === 1 ? (
                <div>
                  {/* Seat Map */}
                  <div className="mb-6">
                    <div className="text-center mb-4">
                      <div className="inline-block bg-gray-200 h-2 w-32 rounded"></div>
                      <p className="text-sm text-gray-600 mt-2">Screen</p>
                    </div>
                    
                    <div className="space-y-2">
                      {venue.seatMap.rows.map((row) => (
                        <div key={row.rowId} className="flex items-center justify-center space-x-1">
                          <span className="w-8 text-sm font-medium text-gray-600">{row.rowId}</span>
                          {row.seats.map((seat) => {
                            const status = getSeatStatus(seat.seatId);
                            const seatType = getSeatType(seat.seatId);
                            
                            return (
                              <button
                                key={seat.seatId}
                                onClick={() => handleSeatClick(seat.seatId)}
                                disabled={status === 'booked'}
                                className={`
                                  w-8 h-8 text-xs font-medium rounded transition-colors
                                  ${status === 'booked' 
                                    ? 'bg-gray-400 cursor-not-allowed' 
                                    : status === 'selected'
                                    ? 'bg-primary-600 text-white'
                                    : seatType === 'vip'
                                    ? 'bg-yellow-200 hover:bg-yellow-300 text-yellow-800'
                                    : seatType === 'premium'
                                    ? 'bg-blue-200 hover:bg-blue-300 text-blue-800'
                                    : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
                                  }
                                `}
                              >
                                {seat.seatId.replace(row.rowId, '')}
                              </button>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Legend */}
                  <div className="flex flex-wrap gap-4 mb-6">
                    <div className="flex items-center">
                      <div className="w-4 h-4 bg-gray-200 rounded mr-2"></div>
                      <span className="text-sm text-gray-600">Available</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-4 h-4 bg-primary-600 rounded mr-2"></div>
                      <span className="text-sm text-gray-600">Selected</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-4 h-4 bg-gray-400 rounded mr-2"></div>
                      <span className="text-sm text-gray-600">Booked</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-4 h-4 bg-yellow-200 rounded mr-2"></div>
                      <span className="text-sm text-gray-600">VIP</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-4 h-4 bg-blue-200 rounded mr-2"></div>
                      <span className="text-sm text-gray-600">Premium</span>
                    </div>
                  </div>

                  {selectedSeats.length > 0 && (
                    <button
                      onClick={handleProceedToPayment}
                      className="w-full btn-primary"
                    >
                      Proceed to Payment
                    </button>
                  )}
                </div>
              ) : (
                <div>
                  {/* Payment Form */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Card Number
                      </label>
                      <input
                        type="text"
                        name="cardNumber"
                        value={paymentData.cardNumber}
                        onChange={handlePaymentChange}
                        placeholder="1234 5678 9012 3456"
                        maxLength="19"
                        className="input-field"
                        required
                      />
                      <p className="text-xs text-gray-500 mt-1">Enter 16-digit card number</p>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Expiry Date
                        </label>
                        <input
                          type="text"
                          name="expiryDate"
                          value={paymentData.expiryDate}
                          onChange={handlePaymentChange}
                          placeholder="MM/YY"
                          maxLength="5"
                          className="input-field"
                          required
                        />
                        <p className="text-xs text-gray-500 mt-1">Format: MM/YY</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          CVV
                        </label>
                        <input
                          type="text"
                          name="cvv"
                          value={paymentData.cvv}
                          onChange={handlePaymentChange}
                          placeholder="123"
                          maxLength="3"
                          className="input-field"
                          required
                        />
                        <p className="text-xs text-gray-500 mt-1">3-digit security code</p>
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Cardholder Name
                      </label>
                      <input
                        type="text"
                        name="cardName"
                        value={paymentData.cardName}
                        onChange={handlePaymentChange}
                        placeholder="John Doe"
                        className="input-field"
                        required
                      />
                      <p className="text-xs text-gray-500 mt-1">Name as it appears on card</p>
                    </div>
                  </div>

                  <div className="mt-6 flex space-x-4">
                    <button
                      onClick={() => setStep(1)}
                      className="flex-1 btn-secondary"
                    >
                      Back to Seats
                    </button>
                    <button
                      onClick={handleConfirmBooking}
                      disabled={bookingLoading}
                      className="flex-1 btn-primary disabled:opacity-50"
                    >
                      {bookingLoading ? 'Processing...' : 'Confirm Booking'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Booking Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-8">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Booking Summary</h3>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">Movie/Event:</span>
                  <span className="font-medium">
                    {showtime.movieId ? showtime.movieId.title : showtime.eventId.title}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Date & Time:</span>
                  <span className="font-medium">
                    {new Date(showtime.startTime).toLocaleDateString()} at{' '}
                    {new Date(showtime.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Venue:</span>
                  <span className="font-medium">{venue.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Seats:</span>
                  <span className="font-medium">
                    {selectedSeats.length > 0 ? selectedSeats.join(', ') : 'None selected'}
                  </span>
                </div>
              </div>

              {selectedSeats.length > 0 && (
                <div className="border-t pt-4">
                  <div className="space-y-2 mb-4">
                    {selectedSeats.map(seatId => (
                      <div key={seatId} className="flex justify-between text-sm">
                        <span>Seat {seatId}</span>
                        <span>${getSeatPrice(seatId)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total:</span>
                    <span>${calculateTotal()}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Booking;

