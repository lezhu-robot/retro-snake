export class HealthBar {
    constructor(scene, x, y, width = 100, height = 15) {
        this.scene = scene;
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.value = 100;
        
        this.bar = scene.add.graphics();
        this.bar.setDepth(1000).setScrollFactor(0);
        this.draw();
    }
    
    setHealth(val) {
        this.value = Math.max(0, Math.min(100, val));
        this.draw();
    }
    
    draw() {
        this.bar.clear();
        // Background
        this.bar.fillStyle(0x000000, 0.8);
        this.bar.fillRect(this.x, this.y, this.width, this.height);
        
        // Health color gradients
        if (this.value < 30) {
            this.bar.fillStyle(0xff0000, 1);
        } else if (this.value < 60) {
            this.bar.fillStyle(0xffa500, 1);
        } else {
            this.bar.fillStyle(0x00ff00, 1);
        }
        
        const d = Math.floor((this.width - 4) * (this.value / 100));
        this.bar.fillRect(this.x + 2, this.y + 2, d, this.height - 4);
    }
}
