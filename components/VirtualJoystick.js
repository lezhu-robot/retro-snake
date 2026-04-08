export class VirtualJoystick {
    constructor(scene, x, y, radius = 50) {
        this.scene = scene;
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.forceX = 0;
        this.forceY = 0;
        this.isDown = false;

        this.base = scene.add.circle(x, y, radius, 0x888888, 0.4).setDepth(1000).setScrollFactor(0).setInteractive();
        this.stick = scene.add.circle(x, y, radius / 2, 0xcccccc, 0.8).setDepth(1001).setScrollFactor(0);

        this.base.on('pointerdown', this.onDown, this);
        scene.input.on('pointermove', this.onMove, this);
        scene.input.on('pointerup', this.onUp, this);
    }
    
    onDown(pointer) {
        this.isDown = true;
        this.updateStick(pointer);
    }
    onMove(pointer) {
        if (!this.isDown) return;
        this.updateStick(pointer);
    }
    onUp() {
        this.isDown = false;
        this.stick.setPosition(this.x, this.y);
        this.forceX = 0;
        this.forceY = 0;
    }
    updateStick(pointer) {
        let dx = pointer.x - this.x;
        let dy = pointer.y - this.y;
        let distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > this.radius) {
            dx = (dx / distance) * this.radius;
            dy = (dy / distance) * this.radius;
        }
        
        this.stick.setPosition(this.x + dx, this.y + dy);
        this.forceX = dx / this.radius;
        this.forceY = dy / this.radius;
    }
}
