import { COLOR_UI_TEXT, COLOR_BUTTON_BG, COLOR_BUTTON_HOVER, MAX_LEADERBOARD_ENTRIES } from '../GameConfig.js';

export class LeaderboardScene extends Phaser.Scene {
    constructor() {
        super({ key: 'LeaderboardScene' });
    }

    create() {
        const w = this.scale.width;
        const h = this.scale.height;

        // Title
        this.titleText = this.add.text(w / 2, h * 0.12, 'LEADERBOARD', {
            fontFamily: 'Courier New, monospace',
            fontSize: Math.max(24, Math.floor(w / 16)) + 'px',
            color: COLOR_UI_TEXT,
            fontStyle: 'bold',
            stroke: '#003300',
            strokeThickness: 3
        }).setOrigin(0.5).setDepth(10);

        // Stub: placeholder leaderboard entries
        this.placeholderText = this.add.text(w / 2, h * 0.45, 'Coming soon...\n\nLeaderboard will be\navailable in a future update.', {
            fontFamily: 'Courier New, monospace',
            fontSize: '14px',
            color: '#555555',
            align: 'center'
        }).setOrigin(0.5).setDepth(10);

        // Back button
        this.backBtn = this.createButton(w / 2, h * 0.80, 'BACK TO MENU', () => {
            this.scene.start('MenuScene');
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
        if (this.titleText) this.titleText.setPosition(w / 2, h * 0.12);
        if (this.placeholderText) this.placeholderText.setPosition(w / 2, h * 0.45);
        if (this.backBtn) {
            this.backBtn.bg.setPosition(w / 2, h * 0.80);
            this.backBtn.txt.setPosition(w / 2, h * 0.80);
        }
    }

    shutdown() {
        this.scale.off('resize', this.onResize, this);
    }
}
