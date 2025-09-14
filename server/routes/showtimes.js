const express = require('express');
const Showtime = require('../models/Showtime');
const Venue = require('../models/Venue');

const router = express.Router();

// @route   GET /api/showtimes
// @desc    Get showtimes for a movie or event
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { movieId, eventId } = req.query;
    
    if (!movieId && !eventId) {
      return res.status(400).json({ message: 'Either movieId or eventId is required' });
    }

    let query = { isActive: true };
    if (movieId) {
      query.movieId = movieId;
    }
    if (eventId) {
      query.eventId = eventId;
    }

    const showtimes = await Showtime.find(query)
      .populate('venueId', 'name location')
      .populate('movieId', 'title durationMinutes')
      .populate('eventId', 'title durationMinutes')
      .sort({ startTime: 1 });

    res.json(showtimes);
  } catch (error) {
    console.error('Get showtimes error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/showtimes/:id
// @desc    Get single showtime with venue details
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const showtime = await Showtime.findById(req.params.id)
      .populate('venueId')
      .populate('movieId', 'title durationMinutes')
      .populate('eventId', 'title durationMinutes');
    
    if (!showtime) {
      return res.status(404).json({ message: 'Showtime not found' });
    }
    
    res.json(showtime);
  } catch (error) {
    console.error('Get showtime error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

