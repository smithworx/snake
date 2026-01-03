class SnakeGame {
  constructor() {
    this.canvas = document.getElementById("gameCanvas");
    this.ctx = this.canvas.getContext("2d");
    this.score1Element = document.getElementById("score1");
    this.score2Element = document.getElementById("score2");
    this.gameStatusElement = document.getElementById("gameStatus");

    this.gridSize = 20;
    this.gameRunning = false;
    this.gameStarted = false;

    // Initialize creatures system
    this.creatures = [];
    this.maxCreatures = 3;
    this.creatureColors = [
      "#FF6B6B",
      "#4ECDC4",
      "#45B7D1",
      "#96CEB4",
      "#FFEAA7",
      "#DDA0DD",
      "#F39C12",
    ];
    this.lastCreatureSpawn = 0;
    this.creatureSpawnInterval = 5000; // 5 seconds

    // Initialize power-up system
    this.powerUps = [];
    this.maxPowerUps = 2;
    this.lastPowerUpSpawn = 0;
    this.powerUpSpawnInterval = 8000; // 8 seconds
    this.powerUpTypes = [
      {
        type: "speed",
        color: "#FF4444",
        duration: 5000,
        name: "Speed Boost",
        symbol: "⚡",
      },
      {
        type: "invincible",
        color: "#44FF44",
        duration: 4000,
        name: "Invincibility",
        symbol: "🛡️",
      },
      {
        type: "ghost",
        color: "#4444FF",
        duration: 3000,
        name: "Ghost Mode",
        symbol: "👻",
      },
      {
        type: "shrink",
        color: "#FF44FF",
        duration: 0,
        name: "Shrink",
        symbol: "🔻",
      },
      {
        type: "doublePoints",
        color: "#FFFF44",
        duration: 6000,
        name: "Double Points",
        symbol: "💰",
      },
    ];

    // Player power-up states
    this.player1PowerUps = {};
    this.player2PowerUps = {};

    this.initializeCanvas();
    this.initializeGame();
    this.setupEventListeners();

    // Initial fullscreen check
    setTimeout(() => this.handleFullscreenChange(), 100);

    this.gameLoop();
  }

  initializeCanvas() {
    const resizeCanvas = () => {
      const container = this.canvas.parentElement;
      const rect = container.getBoundingClientRect();
      const scoreBoardHeight =
        document.querySelector(".score-board").offsetHeight;

      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight - scoreBoardHeight;

      // Adjust grid to fit canvas
      this.cols = Math.floor(this.canvas.width / this.gridSize);
      this.rows = Math.floor(this.canvas.height / this.gridSize);

      // Center the game area
      this.offsetX = (this.canvas.width - this.cols * this.gridSize) / 2;
      this.offsetY = (this.canvas.height - this.rows * this.gridSize) / 2;
    };

    resizeCanvas();
    window.addEventListener("resize", () => {
      resizeCanvas();
      this.handleFullscreenChange(); // Check for fullscreen on resize
    });
  }

  initializeGame() {
    this.score1 = 0;
    this.score2 = 0;

    // Player 1 Snake (Green) - starts with length 2
    this.snake1 = [
      { x: Math.floor(this.cols / 4), y: Math.floor(this.rows / 2) },
      { x: Math.floor(this.cols / 4) - 1, y: Math.floor(this.rows / 2) },
    ];
    this.direction1 = { x: 1, y: 0 };
    this.nextDirection1 = { x: 1, y: 0 };

    // Player 2 Snake (Blue) - starts with length 2
    this.snake2 = [
      { x: Math.floor((3 * this.cols) / 4), y: Math.floor(this.rows / 2) },
      { x: Math.floor((3 * this.cols) / 4) + 1, y: Math.floor(this.rows / 2) },
    ];
    this.direction2 = { x: -1, y: 0 };
    this.nextDirection2 = { x: -1, y: 0 };

    this.generateFood();
    this.updateScore();
    this.updateGameStatus("Press SPACE to Start");
  }

  generateFood() {
    do {
      this.food = {
        x: Math.floor(Math.random() * this.cols),
        y: Math.floor(Math.random() * this.rows),
      };
    } while (this.isPositionOccupied(this.food.x, this.food.y));
  }

  isPositionOccupied(x, y) {
    // Check if position is occupied by either snake
    for (let segment of this.snake1) {
      if (segment.x === x && segment.y === y) return true;
    }
    for (let segment of this.snake2) {
      if (segment.x === x && segment.y === y) return true;
    }
    // Check if position is occupied by creatures
    for (let creature of this.creatures) {
      for (let segment of creature.segments) {
        if (segment.x === x && segment.y === y) return true;
      }
    }
    // Check if position is occupied by power-ups
    for (let powerUp of this.powerUps) {
      if (powerUp.x === x && powerUp.y === y) return true;
    }
    return false;
  }

  spawnPowerUp() {
    if (this.powerUps.length >= this.maxPowerUps) return;

    let newPosition;
    let attempts = 0;

    // Find a safe spawn position
    do {
      newPosition = {
        x: Math.floor(Math.random() * this.cols),
        y: Math.floor(Math.random() * this.rows),
      };
      attempts++;
    } while (
      this.isPositionOccupied(newPosition.x, newPosition.y) &&
      attempts < 50
    );

    if (attempts < 50) {
      const powerUpType =
        this.powerUpTypes[Math.floor(Math.random() * this.powerUpTypes.length)];
      const powerUp = {
        x: newPosition.x,
        y: newPosition.y,
        type: powerUpType.type,
        color: powerUpType.color,
        duration: powerUpType.duration,
        name: powerUpType.name,
        symbol: powerUpType.symbol,
        spawnTime: Date.now(),
        lifespan: 15000, // Power-ups last 15 seconds
      };
      this.powerUps.push(powerUp);
    }
  }

  updatePowerUps() {
    const currentTime = Date.now();

    // Spawn new power-ups periodically
    if (currentTime - this.lastPowerUpSpawn > this.powerUpSpawnInterval) {
      this.spawnPowerUp();
      this.lastPowerUpSpawn = currentTime;
    }

    // Remove expired power-ups
    for (let i = this.powerUps.length - 1; i >= 0; i--) {
      const powerUp = this.powerUps[i];
      if (currentTime - powerUp.spawnTime > powerUp.lifespan) {
        this.powerUps.splice(i, 1);
      }
    }

    // Update player power-up effects
    this.updatePlayerPowerUps(1, this.player1PowerUps);
    this.updatePlayerPowerUps(2, this.player2PowerUps);
  }

  updatePlayerPowerUps(playerNumber, playerPowerUps) {
    const currentTime = Date.now();

    for (let powerUpType in playerPowerUps) {
      const powerUp = playerPowerUps[powerUpType];
      if (currentTime - powerUp.startTime > powerUp.duration) {
        delete playerPowerUps[powerUpType];
        this.showPowerUpMessage(
          `Player ${playerNumber}: ${powerUp.name} expired`
        );
      }
    }
  }

  activatePowerUp(playerNumber, powerUp) {
    const playerPowerUps =
      playerNumber === 1 ? this.player1PowerUps : this.player2PowerUps;

    if (powerUp.type === "shrink") {
      // Shrink is instant effect
      const snake = playerNumber === 1 ? this.snake1 : this.snake2;
      if (snake.length > 2) {
        const newLength = Math.max(2, Math.floor(snake.length / 2));
        if (playerNumber === 1) {
          this.snake1 = this.snake1.slice(0, newLength);
        } else {
          this.snake2 = this.snake2.slice(0, newLength);
        }
        this.showPowerUpMessage(`Player ${playerNumber}: Shrunk!`);
      }
    } else {
      // Temporary effects
      playerPowerUps[powerUp.type] = {
        startTime: Date.now(),
        duration: powerUp.duration,
        name: powerUp.name,
      };
      this.showPowerUpMessage(
        `Player ${playerNumber}: ${powerUp.name} activated!`
      );
    }
  }

  checkPowerUpCollection() {
    const head1 = this.snake1[0];
    const head2 = this.snake2[0];

    for (let i = this.powerUps.length - 1; i >= 0; i--) {
      const powerUp = this.powerUps[i];

      if (head1.x === powerUp.x && head1.y === powerUp.y) {
        this.activatePowerUp(1, powerUp);
        this.powerUps.splice(i, 1);
      } else if (head2.x === powerUp.x && head2.y === powerUp.y) {
        this.activatePowerUp(2, powerUp);
        this.powerUps.splice(i, 1);
      }
    }
  }

  showPowerUpMessage(message) {
    const originalMessage = this.gameStatusElement.textContent;
    this.updateGameStatus(message);

    // Restore original message after 2 seconds
    setTimeout(() => {
      if (this.gameRunning) {
        this.updateGameStatus("Game Running");
      }
    }, 2000);
  }

  spawnCreature() {
    if (this.creatures.length >= this.maxCreatures) return;

    let newPosition;
    let attempts = 0;

    // Find a safe spawn position
    do {
      newPosition = {
        x: Math.floor(Math.random() * this.cols),
        y: Math.floor(Math.random() * this.rows),
      };
      attempts++;
    } while (
      this.isPositionOccupied(newPosition.x, newPosition.y) &&
      attempts < 50
    );

    if (attempts < 50) {
      // Create creature with length 2-4 segments
      const creatureLength = 2 + Math.floor(Math.random() * 3);
      const directions = [
        { x: 1, y: 0 }, // right
        { x: -1, y: 0 }, // left
        { x: 0, y: 1 }, // down
        { x: 0, y: -1 }, // up
      ];
      const direction =
        directions[Math.floor(Math.random() * directions.length)];

      // Create segments for the creature
      const segments = [newPosition];
      for (let i = 1; i < creatureLength; i++) {
        segments.push({
          x: newPosition.x - direction.x * i,
          y: newPosition.y - direction.y * i,
        });
      }

      const creature = {
        segments: segments,
        color:
          this.creatureColors[
            Math.floor(Math.random() * this.creatureColors.length)
          ],
        direction: direction,
        lastMove: Date.now(),
        moveInterval: 1000 + Math.random() * 600, // Move every 1000-1600ms
        lifespan: 15000 + Math.random() * 10000, // Live for 15-25 seconds
        spawnTime: Date.now(),
      };
      this.creatures.push(creature);
    }
  }

  updateCreatures() {
    const currentTime = Date.now();

    // Spawn new creatures periodically
    if (currentTime - this.lastCreatureSpawn > this.creatureSpawnInterval) {
      this.spawnCreature();
      this.lastCreatureSpawn = currentTime;
    }

    // Update existing creatures
    for (let i = this.creatures.length - 1; i >= 0; i--) {
      const creature = this.creatures[i];

      // Remove creatures that have exceeded their lifespan
      if (currentTime - creature.spawnTime > creature.lifespan) {
        this.creatures.splice(i, 1);
        continue;
      }

      // Move creature if it's time
      if (currentTime - creature.lastMove > creature.moveInterval) {
        this.moveCreature(creature);
        creature.lastMove = currentTime;
      }
    }
  }

  moveCreature(creature) {
    // Randomly change direction occasionally (snake-like movement)
    if (Math.random() < 0.3) {
      const possibleDirections = [
        { x: 1, y: 0 }, // right
        { x: -1, y: 0 }, // left
        { x: 0, y: 1 }, // down
        { x: 0, y: -1 }, // up
      ];

      // Filter out the opposite direction (snakes can't reverse)
      const validDirections = possibleDirections.filter(
        (dir) =>
          !(dir.x === -creature.direction.x && dir.y === -creature.direction.y)
      );

      creature.direction =
        validDirections[Math.floor(Math.random() * validDirections.length)];
    }

    // Calculate new head position
    const head = creature.segments[0];
    const newHead = {
      x: head.x + creature.direction.x,
      y: head.y + creature.direction.y,
    };

    // Check for wall collision and change direction if needed
    if (
      newHead.x < 0 ||
      newHead.x >= this.cols ||
      newHead.y < 0 ||
      newHead.y >= this.rows
    ) {
      // Choose a new direction that doesn't go into walls
      const possibleDirections = [
        { x: 1, y: 0 }, // right
        { x: -1, y: 0 }, // left
        { x: 0, y: 1 }, // down
        { x: 0, y: -1 }, // up
      ].filter((dir) => {
        const testX = head.x + dir.x;
        const testY = head.y + dir.y;
        return (
          testX >= 0 &&
          testX < this.cols &&
          testY >= 0 &&
          testY < this.rows &&
          !(dir.x === -creature.direction.x && dir.y === -creature.direction.y)
        );
      });

      if (possibleDirections.length > 0) {
        creature.direction =
          possibleDirections[
            Math.floor(Math.random() * possibleDirections.length)
          ];
        newHead.x = head.x + creature.direction.x;
        newHead.y = head.y + creature.direction.y;
      } else {
        return; // Can't move, skip this turn
      }
    }

    // Check if new head position is occupied by snakes
    if (!this.isPositionOccupiedBySnakes(newHead.x, newHead.y)) {
      // Move creature like a snake - add new head, remove tail
      creature.segments.unshift(newHead);
      creature.segments.pop();
    } else {
      // Try to turn if blocked by snakes
      const possibleDirections = [
        { x: 1, y: 0 }, // right
        { x: -1, y: 0 }, // left
        { x: 0, y: 1 }, // down
        { x: 0, y: -1 }, // up
      ].filter((dir) => {
        const testX = head.x + dir.x;
        const testY = head.y + dir.y;
        return (
          testX >= 0 &&
          testX < this.cols &&
          testY >= 0 &&
          testY < this.rows &&
          !this.isPositionOccupiedBySnakes(testX, testY) &&
          !(dir.x === -creature.direction.x && dir.y === -creature.direction.y)
        );
      });

      if (possibleDirections.length > 0) {
        creature.direction =
          possibleDirections[
            Math.floor(Math.random() * possibleDirections.length)
          ];
        const turnHead = {
          x: head.x + creature.direction.x,
          y: head.y + creature.direction.y,
        };
        creature.segments.unshift(turnHead);
        creature.segments.pop();
      }
      // If no valid directions, creature stays in place this turn
    }
  }

  isPositionOccupiedBySnakes(x, y) {
    // Only check snakes, not other creatures
    for (let segment of this.snake1) {
      if (segment.x === x && segment.y === y) return true;
    }
    for (let segment of this.snake2) {
      if (segment.x === x && segment.y === y) return true;
    }
    return false;
  }

  toggleInstructions() {
    const instructionsElement = document.querySelector(".instructions");
    const currentDisplay = window.getComputedStyle(instructionsElement).display;

    if (currentDisplay === "none") {
      instructionsElement.style.display = "block";
      instructionsElement.style.fontSize = "10px";
      instructionsElement.style.opacity = "0.6";
    } else {
      instructionsElement.style.display = "none";
    }
  }

  handleFullscreenChange() {
    const isFullscreen = !!(
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.mozFullScreenElement ||
      document.msFullscreenElement
    );

    const instructionsElement = document.querySelector(".instructions");
    const scoreBoardElement = document.querySelector(".score-board");
    const bodyElement = document.body;

    // Check for various fullscreen conditions
    const isLikelyFullscreen =
      isFullscreen ||
      window.innerHeight >= screen.height * 0.85 ||
      window.innerHeight >= 700 ||
      (window.outerHeight === screen.height &&
        window.outerWidth === screen.width);

    if (isLikelyFullscreen) {
      // Hide instructions completely in fullscreen
      bodyElement.classList.add("fullscreen-mode");
      instructionsElement.style.display = "none";
      scoreBoardElement.style.minHeight = "45px";
      scoreBoardElement.style.padding = "8px 20px";
    } else {
      // Restore normal display
      bodyElement.classList.remove("fullscreen-mode");
      instructionsElement.style.display = "";
      scoreBoardElement.style.minHeight = "";
      scoreBoardElement.style.padding = "";
    }
  }

  setupEventListeners() {
    // Fullscreen change detection
    document.addEventListener("fullscreenchange", () =>
      this.handleFullscreenChange()
    );
    document.addEventListener("webkitfullscreenchange", () =>
      this.handleFullscreenChange()
    );
    document.addEventListener("mozfullscreenchange", () =>
      this.handleFullscreenChange()
    );
    document.addEventListener("MSFullscreenChange", () =>
      this.handleFullscreenChange()
    );

    // Initial check for fullscreen state
    this.handleFullscreenChange();

    document.addEventListener("keydown", (e) => {
      // Toggle instructions with 'I' key
      if (e.key.toLowerCase() === "i") {
        this.toggleInstructions();
        e.preventDefault();
        return;
      }

      if (!this.gameStarted) {
        if (e.code === "Space") {
          this.startGame();
          e.preventDefault();
        }
        return;
      }

      if (e.code === "Space") {
        this.togglePause();
        e.preventDefault();
        return;
      }

      if (!this.gameRunning) return;

      // Player 1 controls (WASD)
      switch (e.key.toLowerCase()) {
        case "w":
          if (this.direction1.y === 0) {
            this.nextDirection1 = { x: 0, y: -1 };
          }
          break;
        case "s":
          if (this.direction1.y === 0) {
            this.nextDirection1 = { x: 0, y: 1 };
          }
          break;
        case "a":
          if (this.direction1.x === 0) {
            this.nextDirection1 = { x: -1, y: 0 };
          }
          break;
        case "d":
          if (this.direction1.x === 0) {
            this.nextDirection1 = { x: 1, y: 0 };
          }
          break;
      }

      // Player 2 controls (Arrow keys)
      switch (e.key) {
        case "ArrowUp":
          if (this.direction2.y === 0) {
            this.nextDirection2 = { x: 0, y: -1 };
          }
          e.preventDefault();
          break;
        case "ArrowDown":
          if (this.direction2.y === 0) {
            this.nextDirection2 = { x: 0, y: 1 };
          }
          e.preventDefault();
          break;
        case "ArrowLeft":
          if (this.direction2.x === 0) {
            this.nextDirection2 = { x: -1, y: 0 };
          }
          e.preventDefault();
          break;
        case "ArrowRight":
          if (this.direction2.x === 0) {
            this.nextDirection2 = { x: 1, y: 0 };
          }
          e.preventDefault();
          break;
      }
    });
  }

  startGame() {
    this.gameRunning = true;
    this.gameStarted = true;
    this.updateGameStatus("Game Running");
  }

  togglePause() {
    this.gameRunning = !this.gameRunning;
    this.updateGameStatus(this.gameRunning ? "Game Running" : "Game Paused");
  }

  update() {
    if (!this.gameRunning) return;

    // Update creatures and power-ups
    this.updateCreatures();
    this.updatePowerUps();

    // Update directions
    this.direction1 = { ...this.nextDirection1 };
    this.direction2 = { ...this.nextDirection2 };

    // Calculate new head positions
    const newHead1 = {
      x: this.snake1[0].x + this.direction1.x,
      y: this.snake1[0].y + this.direction1.y,
    };
    const newHead2 = {
      x: this.snake2[0].x + this.direction2.x,
      y: this.snake2[0].y + this.direction2.y,
    };

    // Check collisions with new positions (considering power-ups)
    const player1Dead = this.checkSnakeCollision(
      newHead1,
      this.snake1,
      this.snake2,
      1
    );
    const player2Dead = this.checkSnakeCollision(
      newHead2,
      this.snake2,
      this.snake1,
      2
    );

    // Respawn dead snakes before moving
    if (player1Dead) {
      this.respawnSnake(1);
    } else {
      // Only move if not dead
      this.snake1.unshift(newHead1);
    }

    if (player2Dead) {
      this.respawnSnake(2);
    } else {
      // Only move if not dead
      this.snake2.unshift(newHead2);
    }

    // Check food and power-up consumption
    this.checkFoodConsumption();
    this.checkPowerUpCollection();
  }

  checkSnakeCollision(newHead, ownSnake, otherSnake, playerNumber) {
    const playerPowerUps =
      playerNumber === 1 ? this.player1PowerUps : this.player2PowerUps;

    // Check if invincible or ghost mode
    if (playerPowerUps.invincible || playerPowerUps.ghost) {
      return false; // No collisions while invincible or in ghost mode
    }

    // Check wall collisions
    const isOutOfBounds =
      newHead.x < 0 ||
      newHead.x >= this.cols ||
      newHead.y < 0 ||
      newHead.y >= this.rows;

    // Check self collisions (excluding current head, so check body segments starting from index 1)
    const isSelfCollision = ownSnake
      .slice(1)
      .some((segment) => segment.x === newHead.x && segment.y === newHead.y);

    // Check collision with other snake (all segments including head)
    const isOtherSnakeCollision = otherSnake.some(
      (segment) => segment.x === newHead.x && segment.y === newHead.y
    );

    // Check collision with creatures
    const isCreatureCollision = this.creatures.some((creature) =>
      creature.segments.some(
        (segment) => segment.x === newHead.x && segment.y === newHead.y
      )
    );

    return (
      isOutOfBounds ||
      isSelfCollision ||
      isOtherSnakeCollision ||
      isCreatureCollision
    );
  }

  respawnSnake(playerNumber) {
    let newPosition;
    let attempts = 0;

    // Try to find a safe spawn position
    do {
      if (playerNumber === 1) {
        newPosition = {
          x: Math.floor(Math.random() * (this.cols / 2)),
          y: Math.floor(Math.random() * this.rows),
        };
      } else {
        newPosition = {
          x:
            Math.floor(this.cols / 2) +
            Math.floor(Math.random() * (this.cols / 2)),
          y: Math.floor(Math.random() * this.rows),
        };
      }
      attempts++;
    } while (
      this.isPositionOccupied(newPosition.x, newPosition.y) &&
      attempts < 50
    );

    if (playerNumber === 1) {
      this.snake1 = [newPosition, { x: newPosition.x - 1, y: newPosition.y }];
      this.direction1 = { x: 1, y: 0 };
      this.nextDirection1 = { x: 1, y: 0 };
      this.showRespawnMessage("Player 1 Respawned!");
    } else {
      this.snake2 = [newPosition, { x: newPosition.x + 1, y: newPosition.y }];
      this.direction2 = { x: -1, y: 0 };
      this.nextDirection2 = { x: -1, y: 0 };
      this.showRespawnMessage("Player 2 Respawned!");
    }
  }

  showRespawnMessage(message) {
    const originalMessage = this.gameStatusElement.textContent;
    this.updateGameStatus(message);

    // Restore original message after 2 seconds
    setTimeout(() => {
      if (this.gameRunning) {
        this.updateGameStatus("Game Running");
      }
    }, 2000);
  }

  checkFoodConsumption() {
    const head1 = this.snake1[0];
    const head2 = this.snake2[0];

    let foodEatenByPlayer1 = false;
    let foodEatenByPlayer2 = false;

    if (head1.x === this.food.x && head1.y === this.food.y) {
      const points = this.player1PowerUps.doublePoints ? 20 : 10;
      this.score1 += points;
      foodEatenByPlayer1 = true;
    }

    if (head2.x === this.food.x && head2.y === this.food.y) {
      const points = this.player2PowerUps.doublePoints ? 20 : 10;
      this.score2 += points;
      foodEatenByPlayer2 = true;
    }

    // Remove tail only if no food was eaten by that snake
    // Don't remove tail if snake only has 2 segments (minimum length)
    if (!foodEatenByPlayer1 && this.snake1.length > 2) {
      this.snake1.pop();
    }
    if (!foodEatenByPlayer2 && this.snake2.length > 2) {
      this.snake2.pop();
    }

    if (foodEatenByPlayer1 || foodEatenByPlayer2) {
      this.generateFood();
      this.updateScore();
    }
  }

  updateScore() {
    this.score1Element.textContent = this.score1;
    this.score2Element.textContent = this.score2;
  }

  updateGameStatus(message) {
    this.gameStatusElement.textContent = message;
  }

  draw() {
    // Clear canvas completely
    this.ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw grid (visible)
    this.ctx.strokeStyle = "rgba(255, 255, 255, 0.15)";
    this.ctx.lineWidth = 1;

    for (let x = 0; x <= this.cols; x++) {
      this.ctx.beginPath();
      this.ctx.moveTo(this.offsetX + x * this.gridSize, this.offsetY);
      this.ctx.lineTo(
        this.offsetX + x * this.gridSize,
        this.offsetY + this.rows * this.gridSize
      );
      this.ctx.stroke();
    }

    for (let y = 0; y <= this.rows; y++) {
      this.ctx.beginPath();
      this.ctx.moveTo(this.offsetX, this.offsetY + y * this.gridSize);
      this.ctx.lineTo(
        this.offsetX + this.cols * this.gridSize,
        this.offsetY + y * this.gridSize
      );
      this.ctx.stroke();
    }

    // Draw Snake 1 (Green)
    this.drawSnake(this.snake1, "#4CAF50", "#45a049", 1);

    // Draw Snake 2 (Blue)
    this.drawSnake(this.snake2, "#2196F3", "#1976D2", 2);

    // Draw creatures
    this.drawCreatures();

    // Draw power-ups
    this.drawPowerUps();

    // Draw food
    this.drawFood();
  }

  drawSnake(snake, color, headColor, playerNumber) {
    const playerPowerUps =
      playerNumber === 1 ? this.player1PowerUps : this.player2PowerUps;

    snake.forEach((segment, index) => {
      const x = this.offsetX + segment.x * this.gridSize;
      const y = this.offsetY + segment.y * this.gridSize;

      // Apply power-up visual effects
      let segmentColor = index === 0 ? headColor : color;
      let alpha = 1.0;

      if (playerPowerUps.invincible) {
        // Golden glow for invincibility
        segmentColor = index === 0 ? "#FFD700" : "#FFA500";
        alpha = 0.8 + 0.2 * Math.sin(Date.now() * 0.01);
      } else if (playerPowerUps.ghost) {
        // Semi-transparent for ghost mode
        alpha = 0.5;
      } else if (playerPowerUps.speed) {
        // Electric blue effect for speed
        const speedOverlay = index === 0 ? "#00FFFF" : "#0080FF";
        segmentColor = this.blendColors(segmentColor, speedOverlay, 0.3);
      }

      this.ctx.globalAlpha = alpha;

      // Draw segment
      this.ctx.fillStyle = segmentColor;
      this.ctx.fillRect(x + 1, y + 1, this.gridSize - 2, this.gridSize - 2);

      // Add highlight to head
      if (index === 0) {
        this.ctx.fillStyle = "rgba(255, 255, 255, 0.3)";
        this.ctx.fillRect(x + 1, y + 1, this.gridSize - 2, 4);
      }
    });

    // Reset alpha
    this.ctx.globalAlpha = 1.0;
  }

  blendColors(color1, color2, ratio) {
    // Simple color blending - in a full implementation you'd convert hex to RGB and blend properly
    return ratio > 0.5 ? color2 : color1;
  }

  drawPowerUps() {
    this.powerUps.forEach((powerUp) => {
      const x = this.offsetX + powerUp.x * this.gridSize;
      const y = this.offsetY + powerUp.y * this.gridSize;

      // Pulsing effect
      const currentTime = Date.now();
      const pulse = 0.8 + 0.2 * Math.sin(currentTime * 0.008);

      this.ctx.globalAlpha = pulse;

      // Draw power-up background
      this.ctx.fillStyle = powerUp.color;
      this.ctx.beginPath();
      this.ctx.arc(
        x + this.gridSize / 2,
        y + this.gridSize / 2,
        (this.gridSize - 2) / 2,
        0,
        2 * Math.PI
      );
      this.ctx.fill();

      // Draw power-up border
      this.ctx.strokeStyle = "white";
      this.ctx.lineWidth = 2;
      this.ctx.stroke();

      // Draw symbol (fallback to text if emoji doesn't work)
      this.ctx.globalAlpha = 1.0;
      this.ctx.fillStyle = "white";
      this.ctx.font = "12px Arial";
      this.ctx.textAlign = "center";
      this.ctx.textBaseline = "middle";

      // Use text representation if emoji rendering fails
      let symbol = powerUp.symbol;
      if (powerUp.type === "speed") symbol = "S";
      else if (powerUp.type === "invincible") symbol = "I";
      else if (powerUp.type === "ghost") symbol = "G";
      else if (powerUp.type === "shrink") symbol = "-";
      else if (powerUp.type === "doublePoints") symbol = "2X";

      this.ctx.fillText(symbol, x + this.gridSize / 2, y + this.gridSize / 2);
    });

    // Reset alpha
    this.ctx.globalAlpha = 1.0;
  }

  drawCreatures() {
    this.creatures.forEach((creature) => {
      const currentTime = Date.now();
      const pulseIntensity = 0.8 + 0.2 * Math.sin(currentTime * 0.005);

      creature.segments.forEach((segment, index) => {
        const x = this.offsetX + segment.x * this.gridSize;
        const y = this.offsetY + segment.y * this.gridSize;

        // Make head slightly different from body
        const isHead = index === 0;
        const alpha = isHead ? pulseIntensity : pulseIntensity * 0.8;

        this.ctx.globalAlpha = alpha;
        this.ctx.fillStyle = creature.color;

        // Draw rounded rectangle (fallback to regular rect if roundRect not available)
        this.ctx.beginPath();
        if (this.ctx.roundRect) {
          const radius = isHead ? 6 : 4;
          this.ctx.roundRect(
            x + 2,
            y + 2,
            this.gridSize - 4,
            this.gridSize - 4,
            radius
          );
        } else {
          this.ctx.rect(x + 2, y + 2, this.gridSize - 4, this.gridSize - 4);
        }
        this.ctx.fill();

        // Add inner glow (brighter on head)
        this.ctx.fillStyle = isHead
          ? "rgba(255, 255, 255, 0.5)"
          : "rgba(255, 255, 255, 0.3)";
        this.ctx.beginPath();
        if (this.ctx.roundRect) {
          const radius = isHead ? 4 : 2;
          this.ctx.roundRect(
            x + 4,
            y + 4,
            this.gridSize - 8,
            this.gridSize - 8,
            radius
          );
        } else {
          this.ctx.rect(x + 4, y + 4, this.gridSize - 8, this.gridSize - 8);
        }
        this.ctx.fill();
      });

      // Reset alpha
      this.ctx.globalAlpha = 1.0;
    });
  }

  drawFood() {
    const x = this.offsetX + this.food.x * this.gridSize;
    const y = this.offsetY + this.food.y * this.gridSize;

    // Draw food as a circle
    this.ctx.fillStyle = "#FFD700";
    this.ctx.beginPath();
    this.ctx.arc(
      x + this.gridSize / 2,
      y + this.gridSize / 2,
      (this.gridSize - 4) / 2,
      0,
      2 * Math.PI
    );
    this.ctx.fill();

    // Add highlight
    this.ctx.fillStyle = "#FFF8DC";
    this.ctx.beginPath();
    this.ctx.arc(
      x + this.gridSize / 2 - 2,
      y + this.gridSize / 2 - 2,
      3,
      0,
      2 * Math.PI
    );
    this.ctx.fill();
  }

  gameLoop() {
    this.update();
    this.draw();

    // Adjust game speed based on power-ups
    let gameSpeed = 120; // Default speed
    if (this.player1PowerUps.speed || this.player2PowerUps.speed) {
      gameSpeed = 80; // Faster when any player has speed boost
    }

    setTimeout(() => {
      requestAnimationFrame(() => this.gameLoop());
    }, gameSpeed);
  }
}

// Start the game when the page loads
window.addEventListener("load", () => {
  new SnakeGame();
});
