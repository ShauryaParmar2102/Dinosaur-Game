// ==================== GAME BOARD ====================

// Canvas element used to display the game
let board;

// Dimensions of the game canvas in pixels
let boardWidth = 750;
let boardHeight = 250;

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

// Stores the dinosaur image
let dinoImg;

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
let cactusX = 700;
let cactusY = boardHeight - cactusHeight;

// Variables used to store the cactus images
let cactus1Img;
let cactus2Img;
let cactus3Img;


// ==================== GAME PHYSICS ====================

// Horizontal speed of the cactuses
// Negative values move the obstacles towards the left
let velocityX = -8;

// Vertical speed of the dinosaur
let velocityY = 0;

// Gravity pulls the dinosaur back towards the ground
let gravity = .4;

// Tracks whether the player has lost the game
let gameOver = false;

// Stores the player's current score
let score = 0;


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

    // Load the first cactus sprite
    cactus1Img = new Image();
    cactus1Img.src = "./img/cactus1.png";

    // Load the second cactus sprite
    cactus2Img = new Image();
    cactus2Img.src = "./img/cactus2.png";

    // Load the third cactus sprite
    cactus3Img = new Image();
    cactus3Img.src = "./img/cactus3.png";

    // Start the main game loop
    requestAnimationFrame(update);

    // Attempt to spawn a cactus every 1000 milliseconds
    setInterval(placeCactus, 1000);

    // Listen for keyboard input from the player
    document.addEventListener("keydown", moveDino);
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

    // Apply gravity to the dinosaur's vertical velocity
    velocityY += gravity;

    // Update the dinosaur's vertical position
    // Math.min prevents the dinosaur from falling below the ground
    dino.y = Math.min(dino.y + velocityY, dinoY);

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

        // Retrieve the current cactus object
        let cactus = cactusArray[i];

        // Move the cactus towards the left
        cactus.x += velocityX;

        // Draw the cactus at its updated position
        context.drawImage(
            cactus.img,
            cactus.x,
            cactus.y,
            cactus.width,
            cactus.height
        );

        // Check whether the dinosaur has collided with a cactus
        if (detectCollision(dino, cactus)) {

            // Set the game state to game over
            gameOver = true;

            // Replace the dinosaur sprite with the death sprite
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

    // Display the current score in the top-left corner
    context.fillText(score, 5, 20);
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
        velocityY = -10;
    }

    // Check whether the player presses the Down Arrow key
    else if (e.code == "ArrowDown" & dino.y == dinoY) {

        // TODO: Implement dinosaur ducking functionality
    }
}


// ==================== CACTUS SPAWNING ====================

// Randomly generates cactus obstacles
function placeCactus() {

    // Prevent new obstacles from spawning after game over
    if (gameOver) {
        return;
    }

    // Create a new cactus object with its starting position
    let cactus = {
        img: null,
        x: cactusX,
        y: cactusY,
        width: null,
        height: cactusHeight
    }

    // Generate a random number between 0 and just below 1
    let placeCactusChance = Math.random();

    // 10% chance of spawning the third cactus
    if (placeCactusChance > .90) {

        // Assign the third cactus sprite and width
        cactus.img = cactus3Img;
        cactus.width = cactus3Width;

        // Add the cactus to the active obstacles array
        cactusArray.push(cactus);
    }

    // 20% chance of spawning the second cactus
    else if (placeCactusChance > .70) {

        // Assign the second cactus sprite and width
        cactus.img = cactus2Img;
        cactus.width = cactus2Width;

        // Add the cactus to the active obstacles array
        cactusArray.push(cactus);
    }

    // 20% chance of spawning the first cactus
    else if (placeCactusChance > .50) {

        // Assign the first cactus sprite and width
        cactus.img = cactus1Img;
        cactus.width = cactus1Width;

        // Add the cactus to the active obstacles array
        cactusArray.push(cactus);
    }

    // Otherwise, there is a 50% chance that no cactus spawns

    // Limit the number of stored cactus objects to five
    if (cactusArray.length > 5) {

        // Remove the oldest cactus to prevent the array growing indefinitely
        cactusArray.shift();
    }
}


// ==================== COLLISION DETECTION ====================

// Uses Axis-Aligned Bounding Box (AABB) collision detection
// Object a represents the dinosaur
// Object b represents the cactus
// Returns true when both objects overlap
function detectCollision(a, b) {

    return a.x < b.x + b.width &&   // Dinosaur's left edge is before cactus's right edge
           a.x + a.width > b.x &&   // Dinosaur's right edge is past cactus's left edge
           a.y < b.y + b.height &&  // Dinosaur's top edge is above cactus's bottom edge
           a.y + a.height > b.y;    // Dinosaur's bottom edge is below cactus's top edge
}