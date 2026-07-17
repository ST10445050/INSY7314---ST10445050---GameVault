// Load values from the .env file
require("dotenv").config();

// Import Express
const express = require("express");

// Create the Express application
const app = express();

// Allow the server to receive JSON request bodies
app.use(express.json());

// Get configuration values from .env
const PORT = process.env.PORT || 3000;
const APP_NAME = process.env.APP_NAME || "GameVault API";
const NODE_ENV = process.env.NODE_ENV || "development";

// Temporary in-memory game collection
let games = [
  {
    id: 1,
    title: "Minecraft",
    genre: "Sandbox",
    platform: "PC",
    releaseYear: 2011,
    rating: 9
  },
  {
    id: 2,
    title: "The Last of Us",
    genre: "Action Adventure",
    platform: "PlayStation",
    releaseYear: 2013,
    rating: 10
  },
  {
    id: 3,
    title: "Forza Horizon 5",
    genre: "Racing",
    platform: "Xbox",
    releaseYear: 2021,
    rating: 9
  }
];

// Root route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: `Welcome to the ${APP_NAME}`,
    environment: NODE_ENV
  });
});

// About route
app.get("/about", (req, res) => {
  res.status(200).json({
    success: true,
    application: APP_NAME,
    description: "A backend API for managing a collection of video games.",
    version: "1.0.0"
  });
});

// Health-check route
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    status: "Server is healthy",
    timestamp: new Date().toISOString()
  });
});

// GET all games
app.get("/api/games", (req, res) => {
  res.status(200).json({
    success: true,
    count: games.length,
    data: games
  });
});

// GET one game by ID
app.get("/api/games/:id", (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      success: false,
      message: "The game ID must be a positive whole number."
    });
  }

  const game = games.find((item) => item.id === id);

  if (!game) {
    return res.status(404).json({
      success: false,
      message: `Game with ID ${id} was not found.`
    });
  }

  res.status(200).json({
    success: true,
    data: game
  });
});

// POST a new game
app.post("/api/games", (req, res) => {
  const { title, genre, platform, releaseYear, rating } = req.body;

  if (
    typeof title !== "string" ||
    title.trim() === "" ||
    typeof genre !== "string" ||
    genre.trim() === "" ||
    typeof platform !== "string" ||
    platform.trim() === ""
  ) {
    return res.status(400).json({
      success: false,
      message: "Title, genre and platform are required."
    });
  }

  const numericReleaseYear = Number(releaseYear);
  const numericRating = Number(rating);
  const currentYear = new Date().getFullYear();

  if (
    !Number.isInteger(numericReleaseYear) ||
    numericReleaseYear < 1950 ||
    numericReleaseYear > currentYear + 5
  ) {
    return res.status(400).json({
      success: false,
      message: `Release year must be between 1950 and ${currentYear + 5}.`
    });
  }

  if (
    !Number.isFinite(numericRating) ||
    numericRating < 0 ||
    numericRating > 10
  ) {
    return res.status(400).json({
      success: false,
      message: "Rating must be a number between 0 and 10."
    });
  }

  const newGame = {
    id:
      games.length === 0
        ? 1
        : Math.max(...games.map((game) => game.id)) + 1,
    title: title.trim(),
    genre: genre.trim(),
    platform: platform.trim(),
    releaseYear: numericReleaseYear,
    rating: numericRating
  };

  games.push(newGame);

  res.status(201).json({
    success: true,
    message: "Game added successfully.",
    data: newGame
  });
});

// PUT to update an existing game
app.put("/api/games/:id", (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      success: false,
      message: "The game ID must be a positive whole number."
    });
  }

  const gameIndex = games.findIndex((game) => game.id === id);

  if (gameIndex === -1) {
    return res.status(404).json({
      success: false,
      message: `Game with ID ${id} was not found.`
    });
  }

  const { title, genre, platform, releaseYear, rating } = req.body;

  if (
    typeof title !== "string" ||
    title.trim() === "" ||
    typeof genre !== "string" ||
    genre.trim() === "" ||
    typeof platform !== "string" ||
    platform.trim() === ""
  ) {
    return res.status(400).json({
      success: false,
      message: "Title, genre and platform are required."
    });
  }

  const numericReleaseYear = Number(releaseYear);
  const numericRating = Number(rating);
  const currentYear = new Date().getFullYear();

  if (
    !Number.isInteger(numericReleaseYear) ||
    numericReleaseYear < 1950 ||
    numericReleaseYear > currentYear + 5
  ) {
    return res.status(400).json({
      success: false,
      message: `Release year must be between 1950 and ${currentYear + 5}.`
    });
  }

  if (
    !Number.isFinite(numericRating) ||
    numericRating < 0 ||
    numericRating > 10
  ) {
    return res.status(400).json({
      success: false,
      message: "Rating must be a number between 0 and 10."
    });
  }

  const updatedGame = {
    id,
    title: title.trim(),
    genre: genre.trim(),
    platform: platform.trim(),
    releaseYear: numericReleaseYear,
    rating: numericRating
  };

  games[gameIndex] = updatedGame;

  res.status(200).json({
    success: true,
    message: "Game updated successfully.",
    data: updatedGame
  });
});

// DELETE a game
app.delete("/api/games/:id", (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      success: false,
      message: "The game ID must be a positive whole number."
    });
  }

  const gameIndex = games.findIndex((game) => game.id === id);

  if (gameIndex === -1) {
    return res.status(404).json({
      success: false,
      message: `Game with ID ${id} was not found.`
    });
  }

  const deletedGame = games.splice(gameIndex, 1)[0];

  res.status(200).json({
    success: true,
    message: "Game deleted successfully.",
    data: deletedGame
  });
});

// Handle routes that do not exist
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "The requested route was not found."
  });
});

// Start the server
app.listen(PORT, () => {
  console.log(`${APP_NAME} is running.`);
  console.log(`Environment: ${NODE_ENV}`);
  console.log(`Server address: http://localhost:${PORT}`);
});