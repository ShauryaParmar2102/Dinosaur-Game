// ==================== GAME BOARD ====================

// Canvas element used to display the game
let board;

// Dimensions of the game canvas in pixels
let boardWidth = 1200;
let boardHeight = 400;

// 2D rendering context used to draw game objects
let context;


// ==================== DINOSAUR ====================

// Dimensions of the dinosaur sprite
let dinoWidth = 88;
let dinoHeight = 94;

// Starting position of the dinosaur
let dinoX = 50;

// Calculate the ground position of the dinosaur
let dinoY = boardHeight - dinoHeight;

let dinoImg;

// Dinosaur animation sprites
let dinoRun1Img;
let dinoRun2Img;
let dinoJumpImg;

// Animation settings
let animationFrame = 0;
let animationCounter = 0;
let animationSpeed = 6;

// Dinosaur object containing its position and dimensions
let dino = {
    x: dinoX,
    y: dinoY,
    width: dinoWidth,
    height: dinoHeight
};


// ==================== CACTUS OBSTACLES ====================

// Array used to store all active cactus obstacles
let cactusArray = [];

// Width of each cactus sprite
let cactus1Width = 34;
let cactus2Width = 69;
let cactus3Width = 100;

// Height of the cactus obstacles
let cactusHeight = 70;

// Starting position of each cactus
let cactusX = boardWidth;
let cactusY = boardHeight - cactusHeight;

// Variables used to store the cactus images
let cactus1Img;
let cactus2Img;
let cactus3Img;

// ==================== BIRD OBSTACLES ====================

let bird1Img;
let bird2Img;

let birdWidth = 70;
let birdHeight = 48;

// Bird flying height
let birdY = boardHeight - birdHeight - 100;


// ==================== GAME PHYSICS ====================

// Horizontal speed of the cactuses
// Negative values move the obstacles towards the left
let velocityX = -8;

// Vertical speed of the dinosaur
let velocityY = 0;

// Gravity pulls the dinosaur back towards the ground
let gravity = .35;

// Tracks whether the player has lost the game
let gameOver = false;

// Stores the player's current score
let score = 0;

// Retrieve saved high score from local storage
let highScore = Number(localStorage.getItem("highScore")) || 0;

// ==================== SOUND EFFECTS ====================

// Load game audio files
let jumpSound = new Audio("./sounds/jump.mp3");
let collisionSound = new Audio("./sounds/collision.mp3");
let pointSound = new Audio("./sounds/point.mp3");

// Set sound volumes
jumpSound.volume = 0.4;
collisionSound.volume = 0.5;
pointSound.volume = 0.4;


// ==================== GAME INITIALISATION ====================

// Runs when the webpage has finished loading
window.onload = function() {

    // Retrieve the canvas element from the HTML document
    board = document.getElementById("board");

    // Set the dimensions of the canvas
    board.height = boardHeight;
    board.width = boardWidth;

    // Get the 2D rendering context for drawing game objects
    context = board.getContext("2d");

    // Load the dinosaur sprite
    dinoImg = new Image();
    dinoImg.src = "./img/dino.png";

    // Draw the dinosaur once its image has loaded
    dinoImg.onload = function() {
        context.drawImage(
            dinoImg,
            dino.x,
            dino.y,
            dino.width,
            dino.height
        );
    }

    // Load running animation sprites
    dinoRun1Img = new Image();
    dinoRun1Img.src = "./img/dino-run1.png";

    dinoRun2Img = new Image();
    dinoRun2Img.src = "./img/dino-run2.png";

    // Load jumping sprite
    dinoJumpImg = new Image();
    dinoJumpImg.src = "./img/dino-jump.png";

    // Load the first cactus sprite
    cactus1Img = new Image();
    cactus1Img.src = "./img/cactus1.png";

    // Load the second cactus sprite
    cactus2Img = new Image();
    cactus2Img.src = "./img/cactus2.png";

    // Load the third cactus sprite
    cactus3Img = new Image();
    cactus3Img.src = "./img/cactus3.png";

    // Load bird animation sprites
    bird1Img = new Image();
    bird1Img.src = "./img/bird1.png";

    bird2Img = new Image();
    bird2Img.src = "./img/bird2.png";

    // Start the main game loop
    requestAnimationFrame(update);

    // Attempt to spawn a cactus every 800 milliseconds
    setInterval(placeCactus, 800);

    // Listen for keyboard input from the player
    document.addEventListener("keydown", moveDino);

    // Listen for restart button clicks
    document.getElementById("restartBtn").addEventListener("click", restartGame);
}


// ==================== GAME LOOP (UPDATE FUNCTION)====================

// Updates the game objects and renders each frame
function update() {

    // Stop updating the game if the player has lost
    if (gameOver) {
        return;
    }

    // Request the next animation frame
    requestAnimationFrame(update);

    // Clear the previous frame to prevent overlapping images
    context.clearRect(0, 0, board.width, board.height);


    // ---------- Dinosaur Physics ----------

    velocityY += gravity;
    dino.y = Math.min(dino.y + velocityY, dinoY);

    // Update dinosaur animation
    animateDino();

    // Draw the dinosaur at its updated position
    context.drawImage(
        dinoImg,
        dino.x,
        dino.y,
        dino.width,
        dino.height
    );


    // ---------- Cactus Movement ----------

    // Loop through every cactus stored in the array
    for (let i = 0; i < cactusArray.length; i++) {

    let cactus = cactusArray[i];
    cactus.x += velocityX;

    // Animate flying bird obstacles
    if (cactus.type === "bird") {

        cactus.animationCounter++;

        // Alternate between the two bird sprites
        if (cactus.animationCounter >= 10) {

            if (cactus.img === bird1Img) {
                cactus.img = bird2Img;
            } else {
                cactus.img = bird1Img;
            }

            cactus.animationCounter = 0;
        }
    }

        // Draw the cactus at its updated position
        context.drawImage(
            cactus.img,
            cactus.x,
            cactus.y,
            cactus.width,
            cactus.height
        );

        // Check whether the dinosaur has collided with a cactus - if Dino touches cactus, game over
        if (detectCollision(dino, cactus)) {
            gameOver = true;

            // Play collision sound
            collisionSound.currentTime = 0;
            collisionSound.play().catch(console.error);

            // Show restart button
            document.getElementById("restartBtn").style.display = "block";

            // Replace the dinosaur sprite with the death sprite
            dinoImg = new Image();
            dinoImg.src = "./img/dino-dead.png";

            // Draw the death sprite once the image has loaded
            dinoImg.onload = function() {
                context.drawImage(
                    dinoImg,
                    dino.x,
                    dino.y,
                    dino.width,
                    dino.height
                );
            }
        }
    }

    // ---------- Score System ----------

    // Set the colour of the score text
    context.fillStyle = "black";

    // Set the font size and font family
    context.font = "20px courier";

    // Increase the player's score by one each frame
    score++;

    // Check if the player has beaten the high score
    if (score > highScore) {
        highScore = score;

        // Save the new high score
        localStorage.setItem("highScore", highScore);
    }

    // Play achievement sound every 100 points
    if (!gameOver && score % 100 === 0) {
        pointSound.currentTime = 0;
        pointSound.play().catch(console.error);
    }

    // Display the current score in the top-left corner
    context.fillText(score, 5, 20);

    // Display high score
    context.fillText("HI: " + highScore, boardWidth - 180, 20);
}

// Updates the dinosaur sprite based on its movement
function animateDino() {

    // Display jumping sprite when airborne
    if (dino.y < dinoY) {
        dinoImg = dinoJumpImg;
    } else {

        // Increase animation counter
        animationCounter++;

        // Switch running frames
        if (animationCounter >= animationSpeed) {
            animationFrame = (animationFrame + 1) % 2;
            animationCounter = 0;
        }

        // Select the current running sprite
        if (animationFrame == 0) {
            dinoImg = dinoRun1Img;
        } else {
            dinoImg = dinoRun2Img;
        }
    }
}

// ==================== PLAYER CONTROLS ====================

// Handles keyboard input for dinosaur movement
function moveDino(e) {

    // Prevent the player from moving after losing
    if (gameOver) {
        return;
    }

    // Allow jumping using the Space or Up Arrow key
    // The dinosaur must be on the ground before jumping
    if ((e.code == "Space" || e.code == "ArrowUp") && dino.y == dinoY) {

        // Negative vertical velocity moves the dinosaur upwards
        velocityY = -8;

        // Play jumping sound
        jumpSound.currentTime = 0;
        jumpSound.play().catch(console.error);
    }

    // Check whether the player presses the Down Arrow key
    else if (e.code == "ArrowDown" & dino.y == dinoY) {

        // TODO: Implement dinosaur ducking functionality
    }
}

// ==================== OBSTACLE SPAWNING ====================

// Randomly generates cactus and bird obstacles
function placeCactus() {

    // Prevent obstacles from spawning after game over
    if (gameOver) {
        return;
    }

    // Create a new obstacle object
    let cactus = {
        img: null,
        x: cactusX,
        y: cactusY,
        width: null,
        height: cactusHeight
    };

    // Randomly select an obstacle
    let placeCactusChance = Math.random();

    // 15% chance of spawning a bird
    if (placeCactusChance > .85) {
        cactus.img = bird1Img;
        cactus.width = birdWidth;
        cactus.height = birdHeight;
        cactus.y = birdY;
        cactus.type = "bird";
        cactus.animationCounter = 0;
    }

    // 25% chance of spawning a triple cactus
    else if (placeCactusChance > .60) {
        cactus.img = cactus3Img;
        cactus.width = cactus3Width;
    }

    // 30% chance of spawning a double cactus
    else if (placeCactusChance > .30) {
        cactus.img = cactus2Img;
        cactus.width = cactus2Width;
    }

    // 30% chance of spawning a single cactus
    else {
        cactus.img = cactus1Img;
        cactus.width = cactus1Width;
    }

    // Add the obstacle to the array
    cactusArray.push(cactus);

    // Remove obstacles that have moved off-screen
    cactusArray = cactusArray.filter(
        cactus => cactus.x + cactus.width > 0
    );
}


// ==================== COLLISION DETECTION ====================

// Uses Axis-Aligned Bounding Box (AABB) collision detection
// Object a represents the dinosaur
// Object b represents the cactus
// Returns true when both objects overlap
function detectCollision(a, b) {

    // Shrink the collision boxes for fairer collisions
    let padding = 10;

    return a.x + padding < b.x + b.width - padding &&
           a.x + a.width - padding > b.x + padding &&
           a.y + padding < b.y + b.height - padding &&
           a.y + a.height - padding > b.y + padding;
}

// Restart the game
function restartGame() {

    // Reset game state
    gameOver = false;
    score = 0;

    // Reset dinosaur
    dino.y = dinoY;
    dinoImg = dinoRun1Img;

    // Reset physics
    velocityX = -8;
    velocityY = 0;

    // Remove all cactus obstacles
    cactusArray = [];

    // Reset animation
    animationFrame = 0;
    animationCounter = 0;

    // Hide restart button
    document.getElementById("restartBtn").style.display = "none";

    // Restart the game loop
    requestAnimationFrame(update);
}