import { create } from 'zustand';

const useBookingStore = create((set, get) => ({
  selectedShowtime: null,
  selectedSeats: [],
  totalPrice: 0,
  bookingStep: 1, // 1: seat selection, 2: payment
  
  setSelectedShowtime: (showtime) => {
    set({ selectedShowtime: showtime });
  },
  
  setSelectedSeats: (seats) => {
    set({ selectedSeats: seats });
  },
  
  setTotalPrice: (price) => {
    set({ totalPrice: price });
  },
  
  setBookingStep: (step) => {
    set({ bookingStep: step });
  },
  
  resetBooking: () => {
    set({
      selectedShowtime: null,
      selectedSeats: [],
      totalPrice: 0,
      bookingStep: 1,
    });
  },
  
  calculateTotalPrice: (seats, seatPrices) => {
    const total = seats.reduce((sum, seat) => {
      const price = seatPrices[seat] || 0;
      return sum + price;
    }, 0);
    set({ totalPrice: total });
    return total;
  },
}));

export default useBookingStore;

