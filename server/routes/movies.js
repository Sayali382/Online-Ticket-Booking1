const express = require('express');
const Movie = require('../models/Movie');

const router = express.Router();

// @route   GET /api/movies
// @desc    Get all movies or search movies
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { search, genre, rating } = req.query;
    let query = { isActive: true };

    // Add search functionality
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { synopsis: { $regex: search, $options: 'i' } },
        { cast: { $in: [new RegExp(search, 'i')] } },
        { genre: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    // Add genre filter
    if (genre) {
      query.genre = { $in: [new RegExp(genre, 'i')] };
    }

    // Add rating filter
    if (rating) {
      query.rating = rating;
    }

    const movies = await Movie.find(query).sort({ releaseDate: -1 });
    res.json(movies);
  } catch (error) {
    console.error('Get movies error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/movies/:id
// @desc    Get single movie
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);
    
    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }
    
    res.json(movie);
  } catch (error) {
    console.error('Get movie error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

