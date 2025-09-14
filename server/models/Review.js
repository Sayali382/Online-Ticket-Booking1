const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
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
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot exceed 5']
  },
  comment: {
    type: String,
    required: [true, 'Comment is required'],
    maxlength: [500, 'Comment cannot exceed 500 characters'],
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Validate that either movieId or eventId is provided, but not both
reviewSchema.pre('validate', function(next) {
  if (!this.movieId && !this.eventId) {
    next(new Error('Either movieId or eventId must be provided'));
  } else if (this.movieId && this.eventId) {
    next(new Error('Cannot have both movieId and eventId'));
  } else {
    next();
  }
});

// Ensure one review per user per movie/event
reviewSchema.index({ userId: 1, movieId: 1 }, { unique: true, partialFilterExpression: { movieId: { $exists: true } } });
reviewSchema.index({ userId: 1, eventId: 1 }, { unique: true, partialFilterExpression: { eventId: { $exists: true } } });

module.exports = mongoose.model('Review', reviewSchema);
