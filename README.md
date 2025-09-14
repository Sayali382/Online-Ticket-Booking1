# ShowTime - Online Ticket Booking System

A modern, responsive online ticket booking system for movies and events built with React, Node.js, and MongoDB.

## Features

- **User Authentication**: Secure registration and login system
- **Movie & Event Listings**: Browse and search movies and events
- **Interactive Seat Selection**: Visual seat map with real-time availability
- **Secure Booking Flow**: Complete booking process with payment integration placeholder
- **User Dashboard**: View booking history and digital tickets with QR codes
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices

## Technology Stack

### Frontend
- **React 18** with Vite for fast development
- **Tailwind CSS** for modern, responsive styling
- **React Router** for client-side routing
- **Zustand** for state management
- **Axios** for API communication
- **Lucide React** for icons

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **bcryptjs** for password hashing
- **Express Validator** for input validation

## Project Structure

```
ShowTime/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API services
│   │   ├── store/         # State management
│   │   └── App.jsx        # Main app component
│   ├── package.json
│   └── vite.config.js
├── server/                # Node.js backend
│   ├── models/           # MongoDB models
│   ├── routes/           # API routes
│   ├── middleware/       # Custom middleware
│   ├── config/           # Database configuration
│   ├── seed.js           # Database seeding script
│   ├── package.json
│   └── index.js          # Server entry point
├── package.json          # Root package.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ShowTime
   ```

2. **Install dependencies**
   ```bash
   npm run install-all
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the `server` directory:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/showtime
   JWT_SECRET=your_jwt_secret_key_here
   NODE_ENV=development
   ```

4. **Start MongoDB**
   
   Make sure MongoDB is running on your system. If using MongoDB Atlas, update the `MONGODB_URI` in your `.env` file.

5. **Seed the database** (optional)
   ```bash
   cd server
   node seed.js
   ```

6. **Start the development servers**
   ```bash
   npm run dev
   ```

   This will start both the backend server (port 5000) and frontend development server (port 3000).

### Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api

## Sample Data

The seeding script creates sample data including:

- **Users**: john@example.com / password123, jane@example.com / password123
- **Movies**: The Dark Knight, Inception, Interstellar
- **Events**: Summer Music Festival, Tech Conference, Comedy Night
- **Venues**: Grand Theater, Convention Center Hall A
- **Showtimes**: Multiple showtimes for each movie/event

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user profile

### Movies
- `GET /api/movies` - Get all movies
- `GET /api/movies/:id` - Get single movie

### Events
- `GET /api/events` - Get all events
- `GET /api/events/:id` - Get single event

### Showtimes
- `GET /api/showtimes?movieId=:id` - Get showtimes for a movie
- `GET /api/showtimes?eventId=:id` - Get showtimes for an event
- `GET /api/showtimes/:id` - Get single showtime

### Bookings
- `POST /api/bookings` - Create a new booking (requires auth)
- `GET /api/bookings/user` - Get user's bookings (requires auth)
- `GET /api/bookings/:id` - Get single booking (requires auth)

### Venues
- `GET /api/venues` - Get all venues
- `GET /api/venues/:id` - Get single venue with seat map

## Key Features Implementation

### Seat Selection
- Interactive seat map with different seat types (Standard, Premium, VIP)
- Real-time seat availability checking
- Visual feedback for seat selection states

### Booking Flow
1. Select movie/event and showtime
2. Choose seats from interactive map
3. Review booking summary
4. Enter payment information (placeholder)
5. Confirm booking and receive digital ticket

### User Dashboard
- View upcoming and past bookings
- Digital tickets with QR codes
- Booking history with status tracking

## Development

### Available Scripts

- `npm run dev` - Start both frontend and backend in development mode
- `npm run server` - Start only the backend server
- `npm run client` - Start only the frontend development server
- `npm run build` - Build the frontend for production
- `npm run install-all` - Install dependencies for all packages

### Code Structure

- **Components**: Reusable UI components with Tailwind CSS
- **Pages**: Route-level components for different pages
- **Services**: API communication layer with Axios
- **Store**: Global state management with Zustand
- **Models**: MongoDB schemas with Mongoose

## Deployment

### Frontend Deployment
1. Build the frontend: `npm run build`
2. Deploy the `client/dist` folder to your hosting service

### Backend Deployment
1. Set up environment variables on your server
2. Install dependencies: `npm install`
3. Start the server: `npm start`

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support or questions, please open an issue in the repository.

