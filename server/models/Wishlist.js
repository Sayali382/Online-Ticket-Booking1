const mongoose = require('mongoose');

const wishlistSchema = new mongoose.Schema({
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
  addedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Validate that either movieId or eventId is provided, but not both
wishlistSchema.pre('validate', function(next) {
  if (!this.movieId && !this.eventId) {
    next(new Error('Either movieId or eventId must be provided'));
  } else if (this.movieId && this.eventId) {
    next(new Error('Cannot have both movieId and eventId'));
  } else {
    next();
  }
});

// Ensure one wishlist item per user per movie/event
wishlistSchema.index({ userId: 1, movieId: 1 }, { unique: true, partialFilterExpression: { movieId: { $exists: true } } });
wishlistSchema.index({ userId: 1, eventId: 1 }, { unique: true, partialFilterExpression: { eventId: { $exists: true } } });

module.exports = mongoose.model('Wishlist', wishlistSchema);
