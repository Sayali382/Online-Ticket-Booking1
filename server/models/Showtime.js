const mongoose = require('mongoose');

const showtimeSchema = new mongoose.Schema({
  movieId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Movie',
    required: function() {
      return !this.eventId;
    }
  },
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: function() {
      return !this.movieId;
    }
  },
  venueId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Venue',
    required: [true, 'Venue is required']
  },
  startTime: {
    type: Date,
    required: [true, 'Start time is required']
  },
  endTime: {
    type: Date,
    required: [true, 'End time is required']
  },
  bookedSeats: [{
    type: String
  }],
  basePrice: {
    type: Number,
    required: [true, 'Base price is required'],
    min: [0, 'Price cannot be negative']
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Validate that either movieId or eventId is provided, but not both
showtimeSchema.pre('validate', function(next) {
  if (!this.movieId && !this.eventId) {
    next(new Error('Either movieId or eventId must be provided'));
  } else if (this.movieId && this.eventId) {
    next(new Error('Cannot have both movieId and eventId'));
  } else {
    next();
  }
});

module.exports = mongoose.model('Showtime', showtimeSchema);

