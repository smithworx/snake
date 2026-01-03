# Two-Player Snake Game

A modern, browser-based two-player snake game with respawning mechanics and dynamic obstacles.

![Snake Game Screenshot](images/snake-1.png)

## Features

- **Two-Player Support**: Simultaneous gameplay for two players
- **Respawning System**: Snakes respawn when they die, keeping the game continuous
- **Power-Up System**: Collectible power-ups with special abilities and effects
- **Dynamic Creatures**: Multi-segment creatures that move like snakes and serve as obstacles
- **Fullscreen Optimization**: Adaptive UI that optimizes for fullscreen gameplay
- **Full Window Size**: Game adapts to any screen size
- **Visual Grid**: Clear grid system for precise movement
- **Real-time Scoring**: Track points for both players

## How to Play

### Starting the Game

1. Open `index.html` in any modern web browser
2. Press **SPACE** to start the game

### Controls

- **Player 1 (Green Snake)**: W-A-S-D keys
  - W: Move up
  - S: Move down
  - A: Move left
  - D: Move right
- **Player 2 (Blue Snake)**: Arrow keys
  - ↑: Move up
  - ↓: Move down
  - ←: Move left
  - →: Move right
- **SPACE**: Pause/Resume game
- **I**: Toggle instructions display (useful in fullscreen mode)

### Gameplay Rules

1. **Objective**: Eat golden food pellets to grow your snake and increase your score
2. **Growth**: Each food pellet eaten adds one segment to your snake and gives 10 points
3. **Power-ups**: Collect special power-ups for temporary abilities (see Power-ups section below)
4. **Collisions**: Snakes die and respawn when they hit:
   - Walls
   - Their own body (after growing beyond 2 segments)
   - The other player's snake
   - Colored creatures (unless you have ghost mode active)
5. **Respawning**: Dead snakes immediately respawn as 2-segment snakes in a safe location
6. **Creatures**: Colored obstacles that spawn periodically, move slowly, and disappear after 15-25 seconds

## Game Elements

### Snakes

- Start with 2 segments each
- Minimum length of 2 segments (cannot shrink below this)
- Player 1: Green with darker green head
- Player 2: Blue with darker blue head

### Food

- Golden circular pellets
- Spawn randomly in safe locations
- Worth 10 points each
- Cause snakes to grow by one segment

### Creatures

- Multi-colored, multi-segment obstacles
- Move in snake-like patterns (no diagonal movement)
- Spawn every 5 seconds (maximum 3 at a time)
- Live for 15-25 seconds before disappearing
- Deadly to touch - cause snake respawn

### Power-ups

Special collectible items that provide temporary abilities:

- **⚡ Speed Boost** (Red): Increases movement speed for 5 seconds
- **🛡️ Invincibility** (Green): Immune to collisions for 4 seconds
- **👻 Ghost Mode** (Blue): Pass through creatures and other snakes for 3 seconds
- **🔻 Shrink** (Magenta): Instantly reduces snake length by one segment
- **💰 Double Points** (Yellow): Earn double points from food for 6 seconds

Power-ups spawn every 8 seconds with a maximum of 2 active at once.

## Technical Details

### Files

- `index.html` - Main game interface
- `style.css` - Responsive styling and visual effects
- `script.js` - Complete game logic and mechanics

### Browser Compatibility

- Works in all modern browsers (Chrome, Firefox, Safari, Edge)
- Requires JavaScript enabled
- Responsive design adapts to different screen sizes
- Fullscreen optimizations for better gameplay experience

### Performance

- 60 FPS rendering with requestAnimationFrame
- Game logic runs at 120ms intervals for smooth gameplay
- Efficient collision detection and entity management
- Dynamic UI adaptation for fullscreen mode

## Installation

No installation required! Simply:

1. Download or clone the project files
2. Open `index.html` in your web browser
3. Start playing immediately

## Development

The game is built with vanilla JavaScript, HTML5 Canvas, and CSS. Key systems include:

- **Canvas Rendering**: Dynamic grid-based drawing system
- **Collision Detection**: Efficient position-based collision checking
- **Entity Management**: Modular system for snakes, food, creatures, and power-ups
- **Power-up System**: Timed effects with visual indicators and state management
- **Game State**: Proper pause/resume and respawn handling
- **Responsive Design**: Automatic canvas resizing and grid adjustment
- **Fullscreen Optimization**: Dynamic UI adaptation for fullscreen gameplay

## Future Enhancements

Potential features for future versions:

- Territory control mechanics
- Multiple game modes (survival, time attack, etc.)
- Sound effects and music
- Local multiplayer tournaments
- Customizable snake appearances
- Leaderboard system

## License

Open source - feel free to modify and distribute!

---

**Enjoy the game!** 🐍🎮
