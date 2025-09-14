const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Movie title is required'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  synopsis: {
    type: String,
    required: [true, 'Synopsis is required'],
    maxlength: [1000, 'Synopsis cannot be more than 1000 characters']
  },
  posterUrl: {
    type: String,
    required: [true, 'Poster URL is required'],
    default: 'https://via.placeholder.com/500x750/1f2937/ffffff?text=Movie+Poster'
  },
  bannerUrl: {
    type: String,
    default: 'https://via.placeholder.com/1920x600/1f2937/ffffff?text=Movie+Banner'
  },
  durationMinutes: {
    type: Number,
    required: [true, 'Duration is required'],
    min: [1, 'Duration must be at least 1 minute']
  },
  genre: [{
    type: String,
    required: true,
    trim: true
  }],
  cast: [{
    type: String,
    trim: true
  }],
  rating: {
    type: String,
    enum: ['G', 'PG', 'PG-13', 'R', 'NC-17'],
    default: 'PG'
  },
  releaseDate: {
    type: Date,
    required: [true, 'Release date is required']
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Movie', movieSchema);

