const express = require('express');
const { body, validationResult } = require('express-validator');
const Booking = require('../models/Booking');
const Showtime = require('../models/Showtime');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/bookings
// @desc    Create a new booking
// @access  Private
router.post('/', protect, [
  body('showtimeId').isMongoId().withMessage('Valid showtime ID is required'),
  body('seats').isArray({ min: 1 }).withMessage('At least one seat must be selected'),
  body('totalPrice').isNumeric().withMessage('Total price must be a number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { showtimeId, seats, totalPrice } = req.body;

    // Get showtime details
    const showtime = await Showtime.findById(showtimeId);
    if (!showtime) {
      return res.status(404).json({ message: 'Showtime not found' });
    }

    // Check if seats are available
    const unavailableSeats = seats.filter(seat => showtime.bookedSeats.includes(seat));
    if (unavailableSeats.length > 0) {
      return res.status(400).json({ 
        message: 'Some seats are no longer available', 
        unavailableSeats 
      });
    }

    // Create booking
    const booking = await Booking.create({
      userId: req.user._id,
      showtimeId,
      seats,
      totalPrice
    });

    // Update showtime with booked seats
    await Showtime.findByIdAndUpdate(showtimeId, {
      $push: { bookedSeats: { $each: seats } }
    });

    // Populate booking details
    const populatedBooking = await Booking.findById(booking._id)
      .populate('showtimeId')
      .populate('userId', 'name email');

    res.status(201).json(populatedBooking);
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/bookings/user
// @desc    Get all bookings for the current user
// @access  Private
router.get('/user', protect, async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.user._id })
      .populate({
        path: 'showtimeId',
        populate: [
          { path: 'movieId', select: 'title posterUrl' },
          { path: 'eventId', select: 'title bannerUrl' },
          { path: 'venueId', select: 'name location' }
        ]
      })
      .sort({ bookingTime: -1 });

    res.json(bookings);
  } catch (error) {
    console.error('Get user bookings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/bookings/:id
// @desc    Get single booking
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate({
        path: 'showtimeId',
        populate: [
          { path: 'movieId' },
          { path: 'eventId' },
          { path: 'venueId' }
        ]
      })
      .populate('userId', 'name email');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user owns this booking
    if (booking.userId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view this booking' });
    }

    res.json(booking);
  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

