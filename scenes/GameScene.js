import {
    GRID_SIZE, GRID_COLS, GRID_ROWS,
    INITIAL_SNAKE_LENGTH, INITIAL_MOVE_INTERVAL,
    COLOR_BG, COLOR_GRID_LINE,
    COLOR_SNAKE_HEAD, COLOR_SNAKE_BODY, COLOR_SNAKE_OUTLINE,
    COLOR_FOOD, COLOR_FOOD_GLOW,
    COLOR_UI_TEXT
} from '../GameConfig.js';

export class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
    }

    create() {
        // Reset all state
        this.score = 0;
        this.isGameOver = false;
        this.moveInterval = INITIAL_MOVE_INTERVAL;
        this.moveTimer = 0;
        this.direction = { x: 1, y: 0 };      // current movement direction
        this.nextDirection = { x: 1, y: 0 };   // buffered input direction
        this.inputQueue = [];                    // queue for rapid inputs between ticks

        const w = this.scale.width;
        const h = this.scale.height;

        // Calculate grid offset to center the play area
        this.gridPixelW = GRID_COLS * GRID_SIZE;
        this.gridPixelH = GRID_ROWS * GRID_SIZE;
        this.offsetX = Math.floor((w - this.gridPixelW) / 2);
        this.offsetY = Math.floor((h - this.gridPixelH) / 2);

        // Graphics layers
        this.bgGfx = this.add.graphics().setDepth(0);
        this.foodGfx = this.add.graphics().setDepth(1);
        this.snakeGfx = this.add.graphics().setDepth(2);

        // Draw static background grid
        this.drawGrid();

        // Initialize snake in the middle of the grid
        this.snake = [];
        const startCol = Math.floor(GRID_COLS / 2);
        const startRow = Math.floor(GRID_ROWS / 2);
        for (let i = 0; i < INITIAL_SNAKE_LENGTH; i++) {
            this.snake.push({ x: startCol - i, y: startRow });
        }

        // Place initial food
        this.food = null;
        this.placeFood();

        // Score UI — fixed to camera
        this.scoreText = this.add.text(16, 16, 'SCORE: 0', {
            fontFamily: 'Courier New, monospace',
            fontSize: '18px',
            color: COLOR_UI_TEXT,
            stroke: '#003300',
            strokeThickness: 2
        }).setScrollFactor(0).setDepth(100);

        // Keyboard input
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = this.input.keyboard.addKeys({
            up: Phaser.Input.Keyboard.KeyCodes.W,
            down: Phaser.Input.Keyboard.KeyCodes.S,
            left: Phaser.Input.Keyboard.KeyCodes.A,
            right: Phaser.Input.Keyboard.KeyCodes.D
        });

        // Touch / swipe support
        this.input.on('pointerdown', (pointer) => {
            this.touchStartX = pointer.x;
            this.touchStartY = pointer.y;
        });
        this.input.on('pointerup', (pointer) => {
            const dx = pointer.x - this.touchStartX;
            const dy = pointer.y - this.touchStartY;
            const absDx = Math.abs(dx);
            const absDy = Math.abs(dy);
            if (Math.max(absDx, absDy) < 20) return; // ignore taps
            if (absDx > absDy) {
                this.queueDirection(dx > 0 ? { x: 1, y: 0 } : { x: -1, y: 0 });
            } else {
                this.queueDirection(dy > 0 ? { x: 0, y: 1 } : { x: 0, y: -1 });
            }
        });

        // Initial render
        this.drawSnake();
        this.drawFood();

        // Handle resize
        this.scale.on('resize', this.onResize, this);
    }

    // ─── INPUT ────────────────────────────────────────
    handleInput() {
        if (this.isGameOver) return;

        if (Phaser.Input.Keyboard.JustDown(this.cursors.left) || Phaser.Input.Keyboard.JustDown(this.wasd.left)) {
            this.queueDirection({ x: -1, y: 0 });
        } else if (Phaser.Input.Keyboard.JustDown(this.cursors.right) || Phaser.Input.Keyboard.JustDown(this.wasd.right)) {
            this.queueDirection({ x: 1, y: 0 });
        } else if (Phaser.Input.Keyboard.JustDown(this.cursors.up) || Phaser.Input.Keyboard.JustDown(this.wasd.up)) {
            this.queueDirection({ x: 0, y: -1 });
        } else if (Phaser.Input.Keyboard.JustDown(this.cursors.down) || Phaser.Input.Keyboard.JustDown(this.wasd.down)) {
            this.queueDirection({ x: 0, y: 1 });
        }
    }

    queueDirection(dir) {
        // Prevent reversing into self
        const lastQueued = this.inputQueue.length > 0
            ? this.inputQueue[this.inputQueue.length - 1]
            : this.direction;
        if (dir.x === -lastQueued.x && dir.y === -lastQueued.y) return;
        if (dir.x === lastQueued.x && dir.y === lastQueued.y) return;
        // Allow max 2 queued inputs to prevent flooding
        if (this.inputQueue.length < 2) {
            this.inputQueue.push(dir);
        }
    }

    // ─── UPDATE LOOP ─────────────────────────────────
    update(time, delta) {
        if (this.isGameOver) return;

        this.handleInput();

        this.moveTimer += delta;
        if (this.moveTimer >= this.moveInterval) {
            this.moveTimer -= this.moveInterval;

            // Consume queued direction
            if (this.inputQueue.length > 0) {
                const next = this.inputQueue.shift();
                // Double-check it's not a reversal against current direction
                if (!(next.x === -this.direction.x && next.y === -this.direction.y)) {
                    this.direction = next;
                }
            }

            this.moveSnake();
        }
    }

    // ─── SNAKE MOVEMENT ──────────────────────────────
    moveSnake() {
        const head = this.snake[0];
        const newHead = {
            x: head.x + this.direction.x,
            y: head.y + this.direction.y
        };

        // ── Wall collision check ──
        if (newHead.x < 0 || newHead.x >= GRID_COLS || newHead.y < 0 || newHead.y >= GRID_ROWS) {
            this.triggerGameOver();
            return;
        }

        // ── Self collision check ──
        for (let i = 0; i < this.snake.length; i++) {
            if (this.snake[i].x === newHead.x && this.snake[i].y === newHead.y) {
                this.triggerGameOver();
                return;
            }
        }

        // Add new head
        this.snake.unshift(newHead);

        // ── Food collision check ──
        if (this.food && newHead.x === this.food.x && newHead.y === this.food.y) {
            this.score += 10;
            this.scoreText.setText('SCORE: ' + this.score);
            this.placeFood();
            this.drawFood();
            // Camera shake micro-feedback
            this.cameras.main.shake(80, 0.004);
            // TODO Phase 2: increase speed here
        } else {
            // Remove tail (no growth)
            this.snake.pop();
        }

        this.drawSnake();
    }

    // ─── FOOD PLACEMENT ──────────────────────────────
    placeFood() {
        const occupied = new Set(this.snake.map(s => s.x + ',' + s.y));
        let attempts = 0;
        do {
            this.food = {
                x: Phaser.Math.Between(0, GRID_COLS - 1),
                y: Phaser.Math.Between(0, GRID_ROWS - 1)
            };
            attempts++;
        } while (occupied.has(this.food.x + ',' + this.food.y) && attempts < 1000);
    }

    // ─── DRAWING ──────────────────────────────────────
    drawGrid() {
        this.bgGfx.clear();
        const ox = this.offsetX;
        const oy = this.offsetY;

        // Play area background
        this.bgGfx.fillStyle(0x0d0d1a, 1);
        this.bgGfx.fillRect(ox, oy, this.gridPixelW, this.gridPixelH);

        // Grid lines
        this.bgGfx.lineStyle(1, COLOR_GRID_LINE, 0.35);
        for (let c = 0; c <= GRID_COLS; c++) {
            this.bgGfx.moveTo(ox + c * GRID_SIZE, oy);
            this.bgGfx.lineTo(ox + c * GRID_SIZE, oy + this.gridPixelH);
        }
        for (let r = 0; r <= GRID_ROWS; r++) {
            this.bgGfx.moveTo(ox, oy + r * GRID_SIZE);
            this.bgGfx.lineTo(ox + this.gridPixelW, oy + r * GRID_SIZE);
        }
        this.bgGfx.strokePath();

        // Border
        this.bgGfx.lineStyle(2, 0x00ff41, 0.8);
        this.bgGfx.strokeRect(ox - 1, oy - 1, this.gridPixelW + 2, this.gridPixelH + 2);
    }

    drawSnake() {
        this.snakeGfx.clear();
        const ox = this.offsetX;
        const oy = this.offsetY;
        const pad = 1; // pixel padding inside cell

        for (let i = 0; i < this.snake.length; i++) {
            const seg = this.snake[i];
            const px = ox + seg.x * GRID_SIZE;
            const py = oy + seg.y * GRID_SIZE;

            if (i === 0) {
                // Head — brighter with outline
                this.snakeGfx.fillStyle(COLOR_SNAKE_HEAD, 1);
                this.snakeGfx.fillRect(px + pad, py + pad, GRID_SIZE - pad * 2, GRID_SIZE - pad * 2);
                this.snakeGfx.lineStyle(1, 0xffffff, 0.3);
                this.snakeGfx.strokeRect(px + pad, py + pad, GRID_SIZE - pad * 2, GRID_SIZE - pad * 2);

                // Eyes
                this.snakeGfx.fillStyle(0x000000, 1);
                if (this.direction.x === 1) {
                    this.snakeGfx.fillRect(px + 13, py + 4, 3, 3);
                    this.snakeGfx.fillRect(px + 13, py + 12, 3, 3);
                } else if (this.direction.x === -1) {
                    this.snakeGfx.fillRect(px + 4, py + 4, 3, 3);
                    this.snakeGfx.fillRect(px + 4, py + 12, 3, 3);
                } else if (this.direction.y === -1) {
                    this.snakeGfx.fillRect(px + 4, py + 4, 3, 3);
                    this.snakeGfx.fillRect(px + 12, py + 4, 3, 3);
                } else {
                    this.snakeGfx.fillRect(px + 4, py + 13, 3, 3);
                    this.snakeGfx.fillRect(px + 12, py + 13, 3, 3);
                }
            } else {
                // Body — slightly darker, with subtle gradient effect
                const alpha = 1 - (i / this.snake.length) * 0.4;
                this.snakeGfx.fillStyle(COLOR_SNAKE_BODY, alpha);
                this.snakeGfx.fillRect(px + pad, py + pad, GRID_SIZE - pad * 2, GRID_SIZE - pad * 2);
                this.snakeGfx.lineStyle(1, COLOR_SNAKE_OUTLINE, 0.4);
                this.snakeGfx.strokeRect(px + pad, py + pad, GRID_SIZE - pad * 2, GRID_SIZE - pad * 2);
            }
        }
    }

    drawFood() {
        this.foodGfx.clear();
        if (!this.food) return;
        const ox = this.offsetX;
        const oy = this.offsetY;
        const cx = ox + this.food.x * GRID_SIZE + GRID_SIZE / 2;
        const cy = oy + this.food.y * GRID_SIZE + GRID_SIZE / 2;

        // Glow
        this.foodGfx.fillStyle(COLOR_FOOD_GLOW, 0.2);
        this.foodGfx.fillCircle(cx, cy, GRID_SIZE * 0.7);

        // Core
        this.foodGfx.fillStyle(COLOR_FOOD, 1);
        this.foodGfx.fillRect(
            ox + this.food.x * GRID_SIZE + 3,
            oy + this.food.y * GRID_SIZE + 3,
            GRID_SIZE - 6,
            GRID_SIZE - 6
        );

        // Shine pixel
        this.foodGfx.fillStyle(0xffffff, 0.6);
        this.foodGfx.fillRect(
            ox + this.food.x * GRID_SIZE + 5,
            oy + this.food.y * GRID_SIZE + 5,
            3, 3
        );
    }

    // ─── GAME OVER ───────────────────────────────────
    triggerGameOver() {
        if (this.isGameOver) return;
        this.isGameOver = true;

        // Flash the snake red
        this.snakeGfx.clear();
        const ox = this.offsetX;
        const oy = this.offsetY;
        for (let i = 0; i < this.snake.length; i++) {
            const seg = this.snake[i];
            this.snakeGfx.fillStyle(0xff0000, 0.8);
            this.snakeGfx.fillRect(
                ox + seg.x * GRID_SIZE + 1,
                oy + seg.y * GRID_SIZE + 1,
                GRID_SIZE - 2, GRID_SIZE - 2
            );
        }

        // Camera shake
        this.cameras.main.shake(300, 0.015);

        // Transition after brief delay
        this.time.delayedCall(800, () => {
            // Clean up graphics
            this.snakeGfx.clear();
            this.foodGfx.clear();
            this.bgGfx.clear();

            this.scene.start('GameOverScene', { score: this.score });
        });
    }

    // ─── RESIZE HANDLER ──────────────────────────────
    onResize(gameSize) {
        const w = gameSize.width;
        const h = gameSize.height;
        this.offsetX = Math.floor((w - this.gridPixelW) / 2);
        this.offsetY = Math.floor((h - this.gridPixelH) / 2);

        this.drawGrid();
        this.drawSnake();
        this.drawFood();
    }

    shutdown() {
        this.scale.off('resize', this.onResize, this);
        // Clean up all graphics to prevent memory leaks
        if (this.snakeGfx) this.snakeGfx.clear();
        if (this.foodGfx) this.foodGfx.clear();
        if (this.bgGfx) this.bgGfx.clear();
        this.snake = [];
        this.food = null;
        this.inputQueue = [];
    }
}
