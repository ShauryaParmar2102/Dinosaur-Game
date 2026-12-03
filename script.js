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

// Dead dinosaur sprite
let dinoDeadImg;

// Dinosaur ducking sprites
let dinoDuck1Img;
let dinoDuck2Img;

// Ducking dimensions and state
let duckWidth = 118;
let duckHeight = 60;
let isDucking = false;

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
let birdY = boardHeight - birdHeight - 45;

// ==================== ENVIRONMENT ====================

// Ground image and dimensions
let trackImg;
let trackX = 0;
let trackWidth = 1200;
let trackHeight = 24;

// Cloud image and dimensions
let cloudImg;
let cloudWidth = 130;
let cloudHeight = 43;
let cloudSpeed = 1.5;

// ==================== DAY AND NIGHT CYCLE ====================

// Tracks whether the game is in night mode
let isNight = false;

// Number of points between day and night transitions
let dayNightInterval = 500; // every 500 points it changes

// Array used to store stars
let stars = [];

// Generate 40 stars at random positions
for (let i = 0; i < 40; i++) {
    stars.push({
        x: Math.random() * boardWidth,
        y: 40 + Math.random() * 180,
        size: 1 + Math.random() * 2
    });
}

// Starting positions of the clouds
let clouds = [
    { x: 200, y: 60 },
    { x: 600, y: 100 },
    { x: 1000, y: 45 }
];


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

// Tracks whether the game is paused
let isPaused = false;

// Stores the player's current score
let score = 0;

// Retrieve saved high score from local storage
let highScore = Number(localStorage.getItem("highScore")) || 0;

// ==================== SOUND EFFECTS ====================

// Load game audio files
let jumpSound = new Audio("./sounds/jump.mp3");
let collisionSound = new Audio("./sounds/collision.mp3");
let pointSound = new Audio("./sounds/point.mp3");

// Set sound volumes - volume control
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

    // Load dead dinosaur sprite
    dinoDeadImg = new Image();
    dinoDeadImg.src = "./img/dino-dead.png";

    // Load ducking animation sprites
    dinoDuck1Img = new Image();
    dinoDuck1Img.src = "./img/dino-duck1.png";

    dinoDuck2Img = new Image();
    dinoDuck2Img.src = "./img/dino-duck2.png";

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

    // Load ground texture
    trackImg = new Image();
    trackImg.src = "./img/track.png";

    // Load cloud sprite
    cloudImg = new Image();
    cloudImg.src = "./img/cloud.png";

    // Start the main game loop
    requestAnimationFrame(update);

    // Attempt to spawn a cactus every 800 milliseconds
    setInterval(placeCactus, 800);

    // Listen for keyboard input from the player
    document.addEventListener("keydown", moveDino);

    // Listen for pause and resume controls
document.addEventListener("keydown", togglePause);

    // Detect when the player releases a key
    document.addEventListener("keyup", stopDucking);

    // Stop ducking when the Down Arrow is released
function stopDucking(e) {
    if (e.code === "ArrowDown") {
        isDucking = false;
    }
}

    // Listen for restart button clicks
    document.getElementById("restartBtn").addEventListener("click", restartGame);
}


// ==================== GAME LOOP (UPDATE FUNCTION)====================

function update() {

    // Stop the game loop after game over
    if (gameOver) {
        return;
    }

    // Request the next animation frame
    requestAnimationFrame(update);

    // Prevent game updates while paused
    if (isPaused) {
        return;
    }

    // Clear the previous frame to prevent overlapping images
    context.clearRect(0, 0, board.width, board.height);

    // Draw the day or night sky
    drawSky();

    // Make game sprites visible during nighttime
    context.filter = isNight ? "invert(1)" : "none";

    // Draw the animated environment
    drawEnvironment();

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

        // Check for collisions with obstacles
        if (!gameOver && detectCollision(dino, cactus)) {

            // End the game
            gameOver = true;

            // Play collision sound
            collisionSound.currentTime = 0;
            collisionSound.play().catch(console.error);

            // Show restart button
            document.getElementById("restartBtn").style.display = "block";

            // Select the dead dinosaur sprite
            dinoImg = dinoDeadImg;
        }
    }

    // ---------- Game Over Screen ----------

if (gameOver) {

    // Remove the previous dinosaur sprite
    context.clearRect(
        dino.x,
        dino.y,
        dino.width,
        dino.height
    );

    // Draw the dead dinosaur sprite
    context.drawImage(
        dinoDeadImg,
        dino.x,
        dino.y + dino.height - dinoHeight,
        dinoWidth,
        dinoHeight
    );

    // Display the game over screen
    drawGameOver();

    // Stop updating the game
    return;
}


    // ---------- Score System ----------

    // Reset the sprite filter
    context.filter = "none";

    // Adjust score colour based on the time of day
    context.fillStyle = isNight ? "white" : "black";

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

// ==================== SKY RENDERING ====================

// Draw the sky based on the current game score
function drawSky() {

    // Alternate between daytime and nighttime every 500 points
    isNight = Math.floor(score / dayNightInterval) % 2 === 1;

    // Set the background colour
    context.fillStyle = isNight ? "#171923" : "#f7f7f7";
    context.fillRect(0, 0, boardWidth, boardHeight);

    // Draw nighttime decorations
    if (isNight) {

        // Draw the stars
        context.fillStyle = "white";

        for (let star of stars) {

            context.beginPath();

            context.arc(
                star.x,
                star.y,
                star.size,
                0,
                Math.PI * 2
            );

            context.fill();
        }

        // Draw the moon
        context.fillStyle = "#f1f0d9";
        context.beginPath();
        context.arc(boardWidth - 150, 80, 35, 0, Math.PI * 2);
        context.fill();

        // Create a crescent moon shape
        context.fillStyle = "#171923";
        context.beginPath();
        context.arc(boardWidth - 135, 65, 32, 0, Math.PI * 2);
        context.fill();
    }
}

// ==================== ENVIRONMENT ANIMATION ====================

// Draw and animate the ground and clouds
function drawEnvironment() {

    // Move the ground towards the left
    trackX += velocityX;

    // Reset the ground position for seamless scrolling
    if (trackX <= -trackWidth) {
        trackX += trackWidth;
    }

    // Draw two ground textures to create a continuous track
    if (trackImg.complete && trackImg.naturalWidth > 0) {
        context.drawImage(
            trackImg,
            trackX,
            boardHeight - trackHeight,
            trackWidth,
            trackHeight
        );

        context.drawImage(
            trackImg,
            trackX + trackWidth,
            boardHeight - trackHeight,
            trackWidth,
            trackHeight
        );
    }

    // Hide clouds during nighttime
    if (isNight) {
        return;
    }

    // Move and draw each cloud
    for (let cloud of clouds) {

        cloud.x -= cloudSpeed;

        // Move the cloud back to the right after leaving the screen
        if (cloud.x + cloudWidth < 0) {
            cloud.x = boardWidth;
            cloud.y = 30 + Math.random() * 100;
        }

        // Draw the visible portion of the cloud sprite
        if (cloudImg.complete && cloudImg.naturalWidth > 0) {

            // Darken the cloud so it is visible against the background
            context.filter = "brightness(0.65)";

            context.drawImage(
                cloudImg,
                2, 2, 82, 27,
                cloud.x,
                cloud.y,
                cloudWidth,
                cloudHeight
            );

            // Reset the filter for other game objects
            context.filter = "none";
        }
    }
}

// Updates the dinosaur animation
function animateDino() {

    // Update animation frame counter
    animationCounter++;

    if (animationCounter >= animationSpeed) {
        animationFrame = (animationFrame + 1) % 2;
        animationCounter = 0;
    }

    // Ducking animation
    if (isDucking) {
        dino.width = duckWidth;
        dino.height = duckHeight;
        dino.y = boardHeight - duckHeight;

        dinoImg = animationFrame === 0
            ? dinoDuck1Img
            : dinoDuck2Img;
    }

    // Normal dinosaur movement
    else {
        dino.width = dinoWidth;
        dino.height = dinoHeight;

        // Jumping animation
        if (dino.y < dinoY) {
            dinoImg = dinoJumpImg;
        }

        // Running animation
        else {
            dinoImg = animationFrame === 0
                ? dinoRun1Img
                : dinoRun2Img;
        }
    }
}

// ==================== PLAYER CONTROLS ====================

// Handles keyboard input for dinosaur movement
function moveDino(e) {

    // Prevent movement while paused or after game over
    if (gameOver || isPaused) {
        return;
    }

    // Allow jumping using the Space or Up Arrow key
    // The dinosaur must be on the ground before jumping
    if ((e.code == "Space" || e.code == "ArrowUp") && dino.y == dinoY && !isDucking) {

        // Negative vertical velocity moves the dinosaur upwards
        velocityY = -8;

        // Play jumping sound
        jumpSound.currentTime = 0;
        jumpSound.play().catch(console.error);
    }

    // Check whether the player presses the Down Arrow key
    else if (e.code == "ArrowDown" && dino.y == dinoY) {

        // Activate ducking
        isDucking = true;
    }
}

// ==================== OBSTACLE SPAWNING ====================

// Randomly generates cactus and bird obstacles
function placeCactus() {

    // Prevent obstacles from spawning while paused or after game over
    if (gameOver || isPaused) {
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

// ==================== GAME OVER SCREEN ====================

// Display the game over screen
function drawGameOver() {

    // Reset the sprite filter
    context.filter = "none";

    // Add a transparent dark overlay
    context.fillStyle = "rgba(0, 0, 0, 0.15)";
    context.fillRect(0, 0, boardWidth, boardHeight);

    // Configure text appearance
    context.fillStyle = isNight ? "white" : "#333";
    context.textAlign = "center";
    context.font = "bold 40px courier";

    // Display game over heading
    context.fillText(
        "GAME OVER",
        boardWidth / 2,
        boardHeight / 2 - 50
    );

    // Display final score and high score
    context.font = "22px courier";

    context.fillText(
        "Final Score: " + score,
        boardWidth / 2,
        boardHeight / 2
    );

    context.fillText(
        "High Score: " + highScore,
        boardWidth / 2,
        boardHeight / 2 + 35
    );

    // Reset text alignment
    context.textAlign = "left";
}

// ==================== PAUSE AND RESUME ====================

// Toggle the game's paused state
function togglePause(e) {

    // Only toggle pause when P is pressed
    if (e.code !== "KeyP" || gameOver || e.repeat) {
        return;
    }

    isPaused = !isPaused;

    // Display pause screen
    if (isPaused) {

        // Add transparent overlay
        context.fillStyle = "rgba(0, 0, 0, 0.25)";
        context.fillRect(0, 0, boardWidth, boardHeight);

        // Display pause heading
        context.fillStyle = "#333";
        context.textAlign = "center";
        context.font = "bold 40px courier";

        context.fillText(
            "PAUSED",
            boardWidth / 2,
            boardHeight / 2 - 20
        );

        // Display resume instructions
        context.font = "22px courier";

        context.fillText(
            "Press P to Resume",
            boardWidth / 2,
            boardHeight / 2 + 25
        );

        // Reset text alignment
        context.textAlign = "left";
    }
}
// Restart the game
function restartGame() {

    // Reset game state
    gameOver = false;
    isPaused = false;
    score = 0;

    // Restart during daytime
    isNight = false;
    context.filter = "none";

    // Reset ducking state and dimensions
    isDucking = false;
    dino.width = dinoWidth;
    dino.height = dinoHeight;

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

    // Reset environment positions
    trackX = 0;

    clouds = [
        { x: 200, y: 60 },
        { x: 600, y: 100 },
        { x: 1000, y: 45 }
    ];

    // Hide restart button
    document.getElementById("restartBtn").style.display = "none";

    // Restart the game loop
    requestAnimationFrame(update);
}