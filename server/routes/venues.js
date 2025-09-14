const express = require('express');
const Venue = require('../models/Venue');

const router = express.Router();

// @route   GET /api/venues
// @desc    Get all venues
// @access  Public
router.get('/', async (req, res) => {
  try {
    const venues = await Venue.find({ isActive: true }).select('name location capacity');
    res.json(venues);
  } catch (error) {
    console.error('Get venues error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/venues/:id
// @desc    Get single venue with seat map
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const venue = await Venue.findById(req.params.id);
    
    if (!venue) {
      return res.status(404).json({ message: 'Venue not found' });
    }
    
    res.json(venue);
  } catch (error) {
    console.error('Get venue error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

