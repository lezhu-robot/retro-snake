import { COLOR_UI_TEXT, COLOR_UI_ACCENT, COLOR_BUTTON_BG, COLOR_BUTTON_HOVER } from '../GameConfig.js';

export class GameOverScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameOverScene' });
    }

    init(data) {
        this.finalScore = data.score || 0;
    }

    create() {
        const w = this.scale.width;
        const h = this.scale.height;

        // Background
        this.bgGfx = this.add.graphics();
        this.bgGfx.fillStyle(0x0a0a0a, 1);
        this.bgGfx.fillRect(0, 0, w, h);

        // Game Over title
        this.titleText = this.add.text(w / 2, h * 0.2, 'GAME OVER', {
            fontFamily: 'Courier New, monospace',
            fontSize: Math.max(28, Math.floor(w / 14)) + 'px',
            color: COLOR_UI_ACCENT,
            fontStyle: 'bold',
            stroke: '#330000',
            strokeThickness: 4
        }).setOrigin(0.5).setDepth(10);

        // Score
        this.scoreText = this.add.text(w / 2, h * 0.35, 'SCORE: ' + this.finalScore, {
            fontFamily: 'Courier New, monospace',
            fontSize: Math.max(20, Math.floor(w / 20)) + 'px',
            color: COLOR_UI_TEXT
        }).setOrigin(0.5).setDepth(10);

        // Restart button
        this.restartBtn = this.createButton(w / 2, h * 0.52, 'PLAY AGAIN', () => {
            this.scene.start('GameScene');
        });

        // Menu button
        this.menuBtn = this.createButton(w / 2, h * 0.64, 'MAIN MENU', () => {
            this.scene.start('MenuScene');
        });

        // Blink effect
        this.time.addEvent({
            delay: 500,
            loop: true,
            callback: () => {
                this.titleText.setAlpha(this.titleText.alpha === 1 ? 0.5 : 1);
            }
        });

        this.scale.on('resize', this.onResize, this);
    }

    createButton(x, y, label, callback) {
        const w = this.scale.width;
        const btnW = Math.max(180, w * 0.35);
        const btnH = 44;

        const bg = this.add.rectangle(x, y, btnW, btnH, COLOR_BUTTON_BG)
            .setStrokeStyle(2, 0x00ff41)
            .setDepth(10)
            .setInteractive({ useHandCursor: true });

        const txt = this.add.text(x, y, label, {
            fontFamily: 'Courier New, monospace',
            fontSize: '16px',
            color: COLOR_UI_TEXT
        }).setOrigin(0.5).setDepth(11);

        bg.on('pointerover', () => bg.setFillStyle(COLOR_BUTTON_HOVER));
        bg.on('pointerout', () => bg.setFillStyle(COLOR_BUTTON_BG));
        bg.on('pointerdown', callback);

        return { bg, txt };
    }

    onResize(gameSize) {
        const w = gameSize.width;
        const h = gameSize.height;
        if (this.bgGfx) {
            this.bgGfx.clear();
            this.bgGfx.fillStyle(0x0a0a0a, 1);
            this.bgGfx.fillRect(0, 0, w, h);
        }
        if (this.titleText) this.titleText.setPosition(w / 2, h * 0.2);
        if (this.scoreText) this.scoreText.setPosition(w / 2, h * 0.35);
        if (this.restartBtn) {
            this.restartBtn.bg.setPosition(w / 2, h * 0.52);
            this.restartBtn.txt.setPosition(w / 2, h * 0.52);
        }
        if (this.menuBtn) {
            this.menuBtn.bg.setPosition(w / 2, h * 0.64);
            this.menuBtn.txt.setPosition(w / 2, h * 0.64);
        }
    }

    shutdown() {
        this.scale.off('resize', this.onResize, this);
    }
}
