class Sprite {
    constructor(imgSrc, frameWidth, frameHeight, frameCount, speed) {
        this.image = new Image();
        this.image.src = imgSrc;
        this.frameWidth = frameWidth;
        this.frameHeight = frameHeight;
        this.frameCount = frameCount;
        this.speed = speed;
        this.frameIndex = 0;
        this.x = 100;
        this.y = 300;
        this.dx = 0;
        this.dy = 0;
        this.gravity = 0.5;
        this.onGround = true;
    }

    update() {
        // animation
        this.frameIndex += this.speed;
        if(this.frameIndex >= this.frameCount) this.frameIndex = 0;

        // physics
        this.dy += this.gravity;
        this.y += this.dy;
        this.x += this.dx;

        if(this.y >= 300) {
            this.y = 300;
            this.dy = 0;
            this.onGround = true;
        }
    }

    draw(ctx) {
        ctx.drawImage(
            this.image,
            Math.floor(this.frameIndex)*this.frameWidth, 0,
            this.frameWidth, this.frameHeight,
            this.x, this.y, this.frameWidth, this.frameHeight
        );
    }

    jump() {
        if(this.onGround){
            this.dy = -12;
            this.onGround = false;
        }
    }
}
