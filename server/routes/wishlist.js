const express = require('express');
const Wishlist = require('../models/Wishlist');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/wishlist
// @desc    Get user's wishlist
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const wishlist = await Wishlist.find({ userId: req.user._id })
      .populate('movieId', 'title posterUrl genre rating releaseDate')
      .populate('eventId', 'title bannerUrl eventType eventDate')
      .sort({ addedAt: -1 });

    res.json(wishlist);
  } catch (error) {
    console.error('Get wishlist error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/wishlist
// @desc    Add item to wishlist
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { movieId, eventId } = req.body;

    // Validate that either movieId or eventId is provided
    if (!movieId && !eventId) {
      return res.status(400).json({ message: 'Either movieId or eventId is required' });
    }

    // Check if item is already in wishlist
    const existingItem = await Wishlist.findOne({
      userId: req.user._id,
      ...(movieId ? { movieId } : { eventId })
    });

    if (existingItem) {
      return res.status(400).json({ message: 'Item already in wishlist' });
    }

    const wishlistItem = await Wishlist.create({
      userId: req.user._id,
      movieId,
      eventId
    });

    const populatedItem = await Wishlist.findById(wishlistItem._id)
      .populate('movieId', 'title posterUrl genre rating releaseDate')
      .populate('eventId', 'title bannerUrl eventType eventDate');

    res.status(201).json(populatedItem);
  } catch (error) {
    console.error('Add to wishlist error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/wishlist/:id
// @desc    Remove item from wishlist
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const wishlistItem = await Wishlist.findById(req.params.id);
    
    if (!wishlistItem) {
      return res.status(404).json({ message: 'Wishlist item not found' });
    }

    // Check if user owns this wishlist item
    if (wishlistItem.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to remove this item' });
    }

    await Wishlist.findByIdAndDelete(req.params.id);

    res.json({ message: 'Item removed from wishlist' });
  } catch (error) {
    console.error('Remove from wishlist error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/wishlist/check
// @desc    Check if item is in wishlist
// @access  Private
router.get('/check', protect, async (req, res) => {
  try {
    const { movieId, eventId } = req.query;

    if (!movieId && !eventId) {
      return res.status(400).json({ message: 'Either movieId or eventId is required' });
    }

    const wishlistItem = await Wishlist.findOne({
      userId: req.user._id,
      ...(movieId ? { movieId } : { eventId })
    });

    res.json({ inWishlist: !!wishlistItem, wishlistId: wishlistItem?._id });
  } catch (error) {
    console.error('Check wishlist error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
