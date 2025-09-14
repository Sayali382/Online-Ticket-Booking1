const express = require('express');
const Event = require('../models/Event');

const router = express.Router();

// @route   GET /api/events
// @desc    Get all events or search events
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { search, eventType, ageRestriction } = req.query;
    let query = { isActive: true };

    // Add search functionality
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { performers: { $in: [new RegExp(search, 'i')] } },
        { eventType: { $regex: search, $options: 'i' } }
      ];
    }

    // Add event type filter
    if (eventType) {
      query.eventType = { $regex: eventType, $options: 'i' };
    }

    // Add age restriction filter
    if (ageRestriction) {
      query.ageRestriction = ageRestriction;
    }

    const events = await Event.find(query).sort({ eventDate: 1 });
    res.json(events);
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/events/:id
// @desc    Get single event
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    
    res.json(event);
  } catch (error) {
    console.error('Get event error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

