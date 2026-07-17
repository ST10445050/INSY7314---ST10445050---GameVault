// Import required packages
const express = require("express");
const dotenv = require("dotenv");

// Load environment variables from the .env file
dotenv.config();

// Create the Express application
const app = express();

// Enable JSON request-body processing
app.use(express.json());

// Retrieve configuration values with fallback values
const PORT = Number(process.env.PORT) || 3000;
const APP_NAME = process.env.APP_NAME || "GameVault API";
const NODE_ENV = process.env.NODE_ENV || "development";

// Temporary in-memory games collection
// This data resets whenever the server restarts
let games = [
  {
    id: 1,
    title: "Minecraft",
    genre: "Sandbox",
    platform: "PC",
    releaseYear: 2011,
    ageRating: 10,
    available: true
  },
  {
    id: 2,
    title: "The Last of Us",
    genre: "Action Adventure",
    platform: "PlayStation",
    releaseYear: 2013,
    ageRating: 18,
    available: false
  },
  {
    id: 3,
    title: "Forza Horizon 5",
    genre: "Racing",
    platform: "Xbox",
    releaseYear: 2021,
    ageRating: 3,
    available: true
  }
];

// Root route
app.get("/", (req, res) => {
  return res.status(200).json({
    success: true,
    message: `Welcome to ${APP_NAME}`,
    application: APP_NAME,
    environment: NODE_ENV
  });
});

// About route
app.get("/about", (req, res) => {
  return res.status(200).json({
    success: true,
    application: APP_NAME,
    description:
      "GameVault is an API used to manage and access information about video games.",
    purpose:
      "The application allows users to view games and add new games to a temporary collection.",
    developmentStage: "Learning Unit 1 - Initial API development"
  });
});

// Health-check route
app.get("/health", (req, res) => {
  return res.status(200).json({
    success: true,
    status: "Healthy",
    application: APP_NAME,
    environment: NODE_ENV,
    dateTime: new Date().toISOString()
  });
});

// Retrieve all games
app.get("/api/games", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Games retrieved successfully.",
    count: games.length,
    data: games
  });
});

// Retrieve one game by ID
app.get("/api/games/:id", (req, res) => {
  const gameId = Number(req.params.id);

  if (!Number.isInteger(gameId) || gameId <= 0) {
    return res.status(400).json({
      success: false,
      message: "The game ID must be a positive whole number."
    });
  }

  const game = games.find((item) => item.id === gameId);

  if (!game) {
    return res.status(404).json({
      success: false,
      message: `Game with ID ${gameId} was not found.`
    });
  }

  return res.status(200).json({
    success: true,
    message: "Game retrieved successfully.",
    data: game
  });
});

// Add a new game
app.post("/api/games", (req, res) => {
  const {
    title,
    genre,
    platform,
    releaseYear,
    ageRating,
    available
  } = req.body;

  // Validate required text fields
  if (typeof title !== "string" || title.trim() === "") {
    return res.status(400).json({
      success: false,
      message: "Title is required and must contain valid text."
    });
  }

  if (typeof genre !== "string" || genre.trim() === "") {
    return res.status(400).json({
      success: false,
      message: "Genre is required and must contain valid text."
    });
  }

  if (typeof platform !== "string" || platform.trim() === "") {
    return res.status(400).json({
      success: false,
      message: "Platform is required and must contain valid text."
    });
  }

  // Convert numeric values
  const numericReleaseYear = Number(releaseYear);
  const numericAgeRating = Number(ageRating);
  const currentYear = new Date().getFullYear();

  // Validate release year
  if (
    !Number.isInteger(numericReleaseYear) ||
    numericReleaseYear < 1950 ||
    numericReleaseYear > currentYear + 5
  ) {
    return res.status(400).json({
      success: false,
      message: `Release year must be a whole number between 1950 and ${
        currentYear + 5
      }.`
    });
  }

  // Validate age rating
  if (
    !Number.isInteger(numericAgeRating) ||
    numericAgeRating < 0 ||
    numericAgeRating > 18
  ) {
    return res.status(400).json({
      success: false,
      message: "Age rating must be a whole number between 0 and 18."
    });
  }

  // Validate availability
  if (typeof available !== "boolean") {
    return res.status(400).json({
      success: false,
      message: "Available must be either true or false."
    });
  }

  // Prevent duplicate game titles
  const duplicateGame = games.find(
    (game) => game.title.toLowerCase() === title.trim().toLowerCase()
  );

  if (duplicateGame) {
    return res.status(409).json({
      success: false,
      message: "A game with this title already exists."
    });
  }

  // Generate the next unique ID
  const nextId =
    games.length === 0
      ? 1
      : Math.max(...games.map((game) => game.id)) + 1;

  const newGame = {
    id: nextId,
    title: title.trim(),
    genre: genre.trim(),
    platform: platform.trim(),
    releaseYear: numericReleaseYear,
    ageRating: numericAgeRating,
    available
  };

  games.push(newGame);

  return res.status(201).json({
    success: true,
    message: "Game added successfully.",
    data: newGame
  });
});

// Handle invalid routes
app.use((req, res) => {
  return res.status(404).json({
    success: false,
    message: "The requested route does not exist."
  });
});

// Start the server
app.listen(PORT, () => {
  console.log("----------------------------------------");
  console.log(`${APP_NAME} started successfully.`);
  console.log(`Environment: ${NODE_ENV}`);
  console.log(`Server URL: http://localhost:${PORT}`);
  console.log("----------------------------------------");
});