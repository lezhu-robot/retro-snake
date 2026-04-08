import { COLOR_UI_TEXT, COLOR_UI_ACCENT, COLOR_BUTTON_BG, COLOR_BUTTON_HOVER } from '../GameConfig.js';

export class MenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MenuScene' });
    }

    create() {
        const w = this.scale.width;
        const h = this.scale.height;

        // Background grid effect
        this.bgGfx = this.add.graphics();
        this.drawBackground(w, h);

        // Title
        this.titleText = this.add.text(w / 2, h * 0.22, 'RETRO SNAKE', {
            fontFamily: 'Courier New, monospace',
            fontSize: Math.max(28, Math.floor(w / 14)) + 'px',
            color: COLOR_UI_TEXT,
            fontStyle: 'bold',
            stroke: '#003300',
            strokeThickness: 4
        }).setOrigin(0.5).setDepth(10);

        // Subtitle
        this.subtitleText = this.add.text(w / 2, h * 0.32, '~ Phase 1: Basic Movement ~', {
            fontFamily: 'Courier New, monospace',
            fontSize: Math.max(12, Math.floor(w / 35)) + 'px',
            color: '#666666'
        }).setOrigin(0.5).setDepth(10);

        // Start button
        this.startBtn = this.createButton(w / 2, h * 0.50, 'START GAME', () => {
            this.scene.start('GameScene');
        });

        // Leaderboard button (stub for future phase)
        this.lbBtn = this.createButton(w / 2, h * 0.62, 'LEADERBOARD', () => {
            this.scene.start('LeaderboardScene');
        });

        // Blinking cursor effect on title
        this.time.addEvent({
            delay: 530,
            loop: true,
            callback: () => {
                this.titleText.setAlpha(this.titleText.alpha === 1 ? 0.7 : 1);
            }
        });

        // Handle resize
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

    drawBackground(w, h) {
        this.bgGfx.clear();
        this.bgGfx.lineStyle(1, 0x111122, 0.3);
        for (let x = 0; x < w; x += 20) {
            this.bgGfx.moveTo(x, 0);
            this.bgGfx.lineTo(x, h);
        }
        for (let y = 0; y < h; y += 20) {
            this.bgGfx.moveTo(0, y);
            this.bgGfx.lineTo(w, y);
        }
        this.bgGfx.strokePath();
    }

    onResize(gameSize) {
        const w = gameSize.width;
        const h = gameSize.height;
        this.bgGfx && this.drawBackground(w, h);
        if (this.titleText) this.titleText.setPosition(w / 2, h * 0.22);
        if (this.subtitleText) this.subtitleText.setPosition(w / 2, h * 0.32);
        if (this.startBtn) {
            this.startBtn.bg.setPosition(w / 2, h * 0.50);
            this.startBtn.txt.setPosition(w / 2, h * 0.50);
        }
        if (this.lbBtn) {
            this.lbBtn.bg.setPosition(w / 2, h * 0.62);
            this.lbBtn.txt.setPosition(w / 2, h * 0.62);
        }
    }

    shutdown() {
        this.scale.off('resize', this.onResize, this);
    }
}
