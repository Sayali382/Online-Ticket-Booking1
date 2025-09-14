const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

// Load environment variables
dotenv.config();

// Import models
const User = require('./models/User');
const Movie = require('./models/Movie');
const Event = require('./models/Event');
const Venue = require('./models/Venue');
const Showtime = require('./models/Showtime');

// Connect to database
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/showtime');
    console.log('MongoDB connected for seeding');
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

// Sample data
const sampleUsers = [
  {
    name: 'John Doe',
    email: 'john@example.com',
    password: 'password123'
  },
  {
    name: 'Jane Smith',
    email: 'jane@example.com',
    password: 'password123'
  }
];

const sampleMovies = [
  {
    title: 'The Dark Knight',
    synopsis: 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.',
    posterUrl: 'https://m.media-amazon.com/images/M/MV5BMTMxNTMwODM0NF5BMl5BanBnXkFtZTcwODAyMTk2Mw@@._V1_SX300.jpg',
    bannerUrl: 'https://images.unsplash.com/photo-1489599804151-4b5b3b3b3b3b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80',
    durationMinutes: 152,
    genre: ['Action', 'Crime', 'Drama'],
    cast: ['Christian Bale', 'Heath Ledger', 'Aaron Eckhart', 'Michael Caine'],
    rating: 'PG-13',
    releaseDate: new Date('2008-07-18'),
    isActive: true
  },
  {
    title: 'Inception',
    synopsis: 'A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.',
    posterUrl: 'https://m.media-amazon.com/images/M/MV5BMjAxMzY3NjcxNF5BMl5BanBnXkFtZTcwNTI5OTM0Mw@@._V1_SX300.jpg',
    bannerUrl: 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80',
    durationMinutes: 148,
    genre: ['Action', 'Sci-Fi', 'Thriller'],
    cast: ['Leonardo DiCaprio', 'Marion Cotillard', 'Tom Hardy', 'Elliot Page'],
    rating: 'PG-13',
    releaseDate: new Date('2010-07-16'),
    isActive: true
  },
  {
    title: 'Interstellar',
    synopsis: 'A team of explorers travel through a wormhole in space in an attempt to ensure humanity\'s survival.',
    posterUrl: 'https://m.media-amazon.com/images/M/MV5BZjdkOTU3MDktN2IxOS00OGEyLWFmMjktY2FiMmZkNWIyODZiXkEyXkFqcGdeQXVyMTMxODk2OTU@._V1_SX300.jpg',
    bannerUrl: 'https://images.unsplash.com/photo-1446776877081-d282a0f896e2?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80',
    durationMinutes: 169,
    genre: ['Adventure', 'Drama', 'Sci-Fi'],
    cast: ['Matthew McConaughey', 'Anne Hathaway', 'Jessica Chastain', 'Michael Caine'],
    rating: 'PG-13',
    releaseDate: new Date('2014-11-07'),
    isActive: true
  },
  {
    title: 'Avatar: The Way of Water',
    synopsis: 'Set more than a decade after the events of the first film, Avatar: The Way of Water begins to tell the story of the Sully family, the trouble that follows them, and the lengths they go to keep each other safe.',
    posterUrl: 'https://m.media-amazon.com/images/M/MV5BYjhiNjBlODctY2ZiOC00YjVlLWFlNzAtNTVhNzM1YjI1NzMxXkEyXkFqcGdeQXVyMjQxNTE1MDA@._V1_SX300.jpg',
    bannerUrl: 'https://images.unsplash.com/photo-1446776877081-d282a0f896e2?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80',
    durationMinutes: 192,
    genre: ['Action', 'Adventure', 'Fantasy'],
    cast: ['Sam Worthington', 'Zoe Saldana', 'Sigourney Weaver', 'Stephen Lang'],
    rating: 'PG-13',
    releaseDate: new Date('2022-12-16'),
    isActive: true
  },
  {
    title: 'Top Gun: Maverick',
    synopsis: 'After thirty years, Maverick is still pushing the envelope as a top naval aviator, but must confront ghosts of his past when he leads TOP GUN\'s elite graduates on a mission that demands the ultimate sacrifice from those chosen to fly it.',
    posterUrl: 'https://m.media-amazon.com/images/M/MV5BZWYzOGEwNTgtNWU3NS00ZTQ0LWJkODUtMmVhMjIwMjA1ZmQwXkEyXkFqcGdeQXVyMjkwOTAyMDU@._V1_SX300.jpg',
    bannerUrl: 'https://images.unsplash.com/photo-1446776877081-d282a0f896e2?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80',
    durationMinutes: 130,
    genre: ['Action', 'Drama'],
    cast: ['Tom Cruise', 'Miles Teller', 'Jennifer Connelly', 'Jon Hamm'],
    rating: 'PG-13',
    releaseDate: new Date('2022-05-27'),
    isActive: true
  },
  {
    title: 'Spider-Man: No Way Home',
    synopsis: 'With Spider-Man\'s identity now revealed, Peter asks Doctor Strange for help. When a spell goes wrong, dangerous foes from other worlds start to appear, forcing Peter to discover what it truly means to be Spider-Man.',
    posterUrl: 'https://m.media-amazon.com/images/M/MV5BZWMyYzFjYTYtNTRjYi00OGExLWE2YzgtOGRmYjAxZTU3NzBiXkEyXkFqcGdeQXVyMzQ0MzA0NTM@._V1_SX300.jpg',
    bannerUrl: 'https://images.unsplash.com/photo-1635805737707-575885ab0820?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80',
    durationMinutes: 148,
    genre: ['Action', 'Adventure', 'Fantasy'],
    cast: ['Tom Holland', 'Zendaya', 'Benedict Cumberbatch', 'Jacob Batalon'],
    rating: 'PG-13',
    releaseDate: new Date('2021-12-17'),
    isActive: true
  },
  {
    title: 'Dune',
    synopsis: 'Paul Atreides, a brilliant and gifted young man born into a great destiny beyond his understanding, must travel to the most dangerous planet in the universe to ensure the future of his family and his people.',
    posterUrl: 'https://m.media-amazon.com/images/M/MV5BN2FjNmEyNWMtYzM0ZS00NjIyLTg5YzYtYThlMGVjNzE1OGViXkEyXkFqcGdeQXVyMTkxNjUyNQ@@._V1_SX300.jpg',
    bannerUrl: 'https://images.unsplash.com/photo-1446776877081-d282a0f896e2?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80',
    durationMinutes: 155,
    genre: ['Adventure', 'Drama', 'Sci-Fi'],
    cast: ['Timothée Chalamet', 'Rebecca Ferguson', 'Oscar Isaac', 'Josh Brolin'],
    rating: 'PG-13',
    releaseDate: new Date('2021-10-22'),
    isActive: true
  },
  {
    title: 'Black Widow',
    synopsis: 'Natasha Romanoff confronts the darker parts of her ledger when a dangerous conspiracy with ties to her past arises. Pursued by a force that will stop at nothing to bring her down, Natasha must deal with her history as a spy.',
    posterUrl: 'https://m.media-amazon.com/images/M/MV5BNjRmNDI5MjMtMmFhZi00YzcwLWI4ZGItMGI2MjI0N2Q3YmIwXkEyXkFqcGdeQXVyMTkxNjUyNQ@@._V1_SX300.jpg',
    durationMinutes: 134,
    genre: ['Action', 'Adventure', 'Sci-Fi'],
    cast: ['Scarlett Johansson', 'Florence Pugh', 'David Harbour', 'Rachel Weisz'],
    rating: 'PG-13',
    releaseDate: new Date('2021-07-09'),
    isActive: true
  },
  {
    title: 'The Batman',
    synopsis: 'When a sadistic serial killer begins murdering key political figures in Gotham, Batman is forced to investigate the city\'s hidden corruption and question his family\'s involvement.',
    posterUrl: 'https://m.media-amazon.com/images/M/MV5BM2MyNTAwZGEtNTAxNC00ODVjLTgzZjUtYmU0YjAzNmQyZDEwXkEyXkFqcGdeQXVyNDc2NTg3NzA@._V1_SX300.jpg',
    bannerUrl: 'https://images.unsplash.com/photo-1489599804151-4b5b3b3b3b3b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80',
    durationMinutes: 176,
    genre: ['Action', 'Crime', 'Drama'],
    cast: ['Robert Pattinson', 'Zoë Kravitz', 'Paul Dano', 'Jeffrey Wright'],
    rating: 'PG-13',
    releaseDate: new Date('2022-03-04'),
    isActive: true
  },
  {
    title: 'Doctor Strange in the Multiverse of Madness',
    synopsis: 'Dr. Stephen Strange casts a forbidden spell that opens the doorway to the multiverse, including alternate versions of himself, whose threat to humanity is too great for the combined forces of Strange, Wong, and Wanda Maximoff.',
    posterUrl: 'https://m.media-amazon.com/images/M/MV5BNWM0ZGJlMzMtZmYwMi00NzI3LTgzMzMtNjMzNjliNDRmZmFlXkEyXkFqcGdeQXVyMTM1MTE1NDMx._V1_SX300.jpg',
    bannerUrl: 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80',
    durationMinutes: 126,
    genre: ['Action', 'Adventure', 'Fantasy'],
    cast: ['Benedict Cumberbatch', 'Elizabeth Olsen', 'Chiwetel Ejiofor', 'Benedict Wong'],
    rating: 'PG-13',
    releaseDate: new Date('2022-05-06'),
    isActive: true
  }
];

const sampleEvents = [
  {
    title: 'Summer Music Festival 2024',
    description: 'Join us for an unforgettable weekend of live music featuring top artists from around the world. Food trucks, art installations, and amazing performances await!',
    bannerUrl: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80',
    eventType: 'Concert',
    performers: ['The Weeknd', 'Billie Eilish', 'Drake', 'Ariana Grande'],
    eventDate: new Date('2024-07-15'),
    durationMinutes: 480,
    ageRestriction: 'All Ages',
    isActive: true
  },
  {
    title: 'Tech Conference 2024',
    description: 'The premier technology conference featuring keynote speakers, workshops, and networking opportunities for tech professionals.',
    bannerUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80',
    eventType: 'Conference',
    performers: ['Elon Musk', 'Satya Nadella', 'Tim Cook'],
    eventDate: new Date('2024-08-20'),
    durationMinutes: 480,
    ageRestriction: '18+',
    isActive: true
  },
  {
    title: 'Comedy Night Special',
    description: 'An evening of laughter with some of the best comedians in the business. Prepare for a night of non-stop entertainment!',
    bannerUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80',
    eventType: 'Comedy',
    performers: ['Kevin Hart', 'Dave Chappelle', 'Amy Schumer'],
    eventDate: new Date('2024-09-10'),
    durationMinutes: 180,
    ageRestriction: '18+',
    isActive: true
  },
  {
    title: 'Broadway Musical: Hamilton',
    description: 'Experience the revolutionary musical that tells the story of Alexander Hamilton through a blend of hip-hop, jazz, R&B, and Broadway styles.',
    bannerUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80',
    eventType: 'Theater',
    performers: ['Lin-Manuel Miranda', 'Leslie Odom Jr.', 'Phillipa Soo', 'Daveed Diggs'],
    eventDate: new Date('2024-10-05'),
    durationMinutes: 165,
    ageRestriction: '13+',
    isActive: true
  },
  {
    title: 'NBA Championship Game',
    description: 'Witness the ultimate basketball showdown as the top teams compete for the championship title in this thrilling sports event.',
    bannerUrl: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80',
    eventType: 'Sports',
    performers: ['Los Angeles Lakers', 'Boston Celtics'],
    eventDate: new Date('2024-11-15'),
    durationMinutes: 150,
    ageRestriction: 'All Ages',
    isActive: true
  },
  {
    title: 'Art Exhibition: Modern Masters',
    description: 'Explore the works of contemporary artists in this stunning exhibition featuring paintings, sculptures, and digital art installations.',
    bannerUrl: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80',
    eventType: 'Workshop',
    performers: ['Pablo Picasso', 'Vincent van Gogh', 'Frida Kahlo', 'Jackson Pollock'],
    eventDate: new Date('2024-12-01'),
    durationMinutes: 240,
    ageRestriction: 'All Ages',
    isActive: true
  },
  {
    title: 'Dance Performance: Swan Lake',
    description: 'Experience the timeless beauty of Tchaikovsky\'s Swan Lake performed by the world-renowned ballet company with stunning choreography and costumes.',
    bannerUrl: 'https://images.unsplash.com/photo-1508700929628-666bc8bd84ea?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80',
    eventType: 'Dance',
    performers: ['Maya Plisetskaya', 'Rudolf Nureyev', 'Anna Pavlova', 'Mikhail Baryshnikov'],
    eventDate: new Date('2024-12-20'),
    durationMinutes: 140,
    ageRestriction: 'All Ages',
    isActive: true
  },
  {
    title: 'Food & Wine Festival',
    description: 'Indulge in a culinary journey featuring world-class chefs, premium wines, and gourmet food tastings from around the globe.',
    bannerUrl: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80',
    eventType: 'Other',
    performers: ['Gordon Ramsay', 'Julia Child', 'Anthony Bourdain', 'Emeril Lagasse'],
    eventDate: new Date('2024-11-30'),
    durationMinutes: 360,
    ageRestriction: '21+',
    isActive: true
  },
  {
    title: 'Stand-Up Comedy Show',
    description: 'Laugh the night away with some of the funniest comedians in the industry. A perfect evening of entertainment and humor.',
    bannerUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80',
    eventType: 'Comedy',
    performers: ['Jerry Seinfeld', 'Chris Rock', 'Ellen DeGeneres', 'Louis C.K.'],
    eventDate: new Date('2024-10-25'),
    durationMinutes: 120,
    ageRestriction: '18+',
    isActive: true
  },
  {
    title: 'Classical Music Concert',
    description: 'Enjoy an evening of classical masterpieces performed by a full symphony orchestra in a beautiful concert hall setting.',
    bannerUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80',
    eventType: 'Concert',
    performers: ['Ludwig van Beethoven', 'Wolfgang Amadeus Mozart', 'Johann Sebastian Bach', 'Pyotr Ilyich Tchaikovsky'],
    eventDate: new Date('2024-12-10'),
    durationMinutes: 120,
    ageRestriction: 'All Ages',
    isActive: true
  }
];

const sampleVenues = [
  {
    name: 'Grand Theater',
    location: '123 Main Street, Downtown',
    capacity: 500,
    seatMap: {
      rows: [
        {
          rowId: 'A',
          seats: Array.from({ length: 20 }, (_, i) => ({
            seatId: `A${i + 1}`,
            seatType: 'vip',
            price: 25
          }))
        },
        {
          rowId: 'B',
          seats: Array.from({ length: 20 }, (_, i) => ({
            seatId: `B${i + 1}`,
            seatType: 'premium',
            price: 20
          }))
        },
        {
          rowId: 'C',
          seats: Array.from({ length: 20 }, (_, i) => ({
            seatId: `C${i + 1}`,
            seatType: 'standard',
            price: 15
          }))
        },
        {
          rowId: 'D',
          seats: Array.from({ length: 20 }, (_, i) => ({
            seatId: `D${i + 1}`,
            seatType: 'standard',
            price: 15
          }))
        }
      ]
    },
    amenities: ['Parking', 'Concessions', 'Wheelchair Accessible'],
    isActive: true
  },
  {
    name: 'Convention Center Hall A',
    location: '456 Convention Blvd, Business District',
    capacity: 1000,
    seatMap: {
      rows: [
        {
          rowId: 'A',
          seats: Array.from({ length: 50 }, (_, i) => ({
            seatId: `A${i + 1}`,
            seatType: 'premium',
            price: 30
          }))
        },
        {
          rowId: 'B',
          seats: Array.from({ length: 50 }, (_, i) => ({
            seatId: `B${i + 1}`,
            seatType: 'standard',
            price: 25
          }))
        },
        {
          rowId: 'C',
          seats: Array.from({ length: 50 }, (_, i) => ({
            seatId: `C${i + 1}`,
            seatType: 'standard',
            price: 25
          }))
        }
      ]
    },
    amenities: ['Parking', 'Food Court', 'WiFi', 'Wheelchair Accessible'],
    isActive: true
  }
];

// Seed function
const seedDatabase = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await Movie.deleteMany({});
    await Event.deleteMany({});
    await Venue.deleteMany({});
    await Showtime.deleteMany({});

    console.log('Cleared existing data');

    // Create users
    const users = await User.insertMany(sampleUsers);
    console.log(`Created ${users.length} users`);

    // Create movies
    const movies = await Movie.insertMany(sampleMovies);
    console.log(`Created ${movies.length} movies`);

    // Create events
    const events = await Event.insertMany(sampleEvents);
    console.log(`Created ${events.length} events`);

    // Create venues
    const venues = await Venue.insertMany(sampleVenues);
    console.log(`Created ${venues.length} venues`);

    // Create showtimes
    const showtimes = [];
    
    // Movie showtimes
    movies.forEach(movie => {
      venues.forEach(venue => {
        // Create 3 showtimes per movie per venue
        for (let i = 0; i < 3; i++) {
          const startTime = new Date();
          startTime.setDate(startTime.getDate() + i + 1);
          startTime.setHours(14 + (i * 3), 0, 0, 0); // 2 PM, 5 PM, 8 PM
          
          const endTime = new Date(startTime);
          endTime.setMinutes(endTime.getMinutes() + movie.durationMinutes);
          
          showtimes.push({
            movieId: movie._id,
            venueId: venue._id,
            startTime,
            endTime,
            bookedSeats: [],
            basePrice: 15,
            isActive: true
          });
        }
      });
    });

    // Event showtimes
    events.forEach(event => {
      venues.forEach(venue => {
        const startTime = new Date(event.eventDate);
        startTime.setHours(19, 0, 0, 0); // 7 PM
        
        const endTime = new Date(startTime);
        endTime.setMinutes(endTime.getMinutes() + event.durationMinutes);
        
        showtimes.push({
          eventId: event._id,
          venueId: venue._id,
          startTime,
          endTime,
          bookedSeats: [],
          basePrice: 25,
          isActive: true
        });
      });
    });

    await Showtime.insertMany(showtimes);
    console.log(`Created ${showtimes.length} showtimes`);

    console.log('Database seeded successfully!');
    console.log('\nSample login credentials:');
    console.log('Email: john@example.com, Password: password123');
    console.log('Email: jane@example.com, Password: password123');

  } catch (error) {
    console.error('Seeding error:', error);
  } finally {
    mongoose.connection.close();
  }
};

// Run seeding
connectDB().then(() => {
  seedDatabase();
});
