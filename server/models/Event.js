const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Event title is required'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: [1000, 'Description cannot be more than 1000 characters']
  },
  bannerUrl: {
    type: String,
    required: [true, 'Banner URL is required'],
    default: 'https://via.placeholder.com/1280x720/1f2937/ffffff?text=Event+Banner'
  },
  eventType: {
    type: String,
    required: [true, 'Event type is required'],
    enum: ['Concert', 'Workshop', 'Conference', 'Sports', 'Theater', 'Comedy', 'Dance', 'Other']
  },
  performers: [{
    type: String,
    trim: true
  }],
  eventDate: {
    type: Date,
    required: [true, 'Event date is required']
  },
  durationMinutes: {
    type: Number,
    required: [true, 'Duration is required'],
    min: [1, 'Duration must be at least 1 minute']
  },
  ageRestriction: {
    type: String,
    enum: ['All Ages', '13+', '16+', '18+', '21+'],
    default: 'All Ages'
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Event', eventSchema);

