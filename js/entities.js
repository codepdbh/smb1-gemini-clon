/**
 * Super Mario Bros Game Entities (Mario, Goomba, Koopa, Powerups, Fireballs, Particles)
 */

// Base Entity Class
class Entity {
    constructor(x, y, w, h) {
        this.x = x;
        this.y = y;
        this.width = w;
        this.height = h;
        this.vx = 0;
        this.vy = 0;
        this.onGround = false;
        this.alive = true;
        this.activated = false;
    }

    getBounds() {
        return {
            left: this.x,
            right: this.x + this.width,
            top: this.y,
            bottom: this.y + this.height
        };
    }

    collidesWith(other) {
        const a = this.getBounds();
        const b = other.getBounds();
        return (a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top);
    }
}

// --- MARIO (PLAYER) ---
class Mario extends Entity {
    constructor(x, y) {
        super(x, y, 12, 15); // Small Mario collision box
        this.state = 'small'; // 'small', 'super', 'fire'
        this.facingRight = true;
        this.isJumping = false;
        this.isCrouching = false;
        this.isRunning = false;
        this.invulnerableTimer = 0;
        this.transformTimer = 0;
        this.animFrame = 'idle';
        this.animTimer = 0;
        this.dead = false;
        this.dyingTimer = 0;
        this.flagState = null; // 'sliding', 'walking_castle', 'done'
    }

    setForm(form) {
        this.state = form;
        if (form === 'small') {
            this.height = 15;
        } else {
            if (this.height === 15) {
                this.y -= 9; // Adjust height for Super Mario
            }
            this.height = 24;
        }
    }

    hit() {
        if (this.invulnerableTimer > 0 || this.dead || this.flagState) return;

        if (this.state === 'fire') {
            this.setForm('super');
            this.invulnerableTimer = 60;
            soundEngine.bump();
        } else if (this.state === 'super') {
            this.setForm('small');
            this.invulnerableTimer = 60;
            soundEngine.bump();
        } else {
            this.die();
        }
    }

    die() {
        if (this.dead) return;
        this.dead = true;
        this.vy = -7;
        this.vx = 0;
        this.dyingTimer = 120;
        soundEngine.marioDie();
    }

    update(keys, sound) {
        if (this.dead) {
            this.vy += 0.35;
            this.y += this.vy;
            return;
        }

        if (this.invulnerableTimer > 0) this.invulnerableTimer--;
        if (this.transformTimer > 0) this.transformTimer--;

        if (this.flagState === 'sliding') {
            this.vy = 2;
            this.y += this.vy;
            return;
        }

        if (this.flagState === 'walking_castle') {
            this.vx = 1.2;
            this.facingRight = true;
            this.animate();
            return;
        }

        // Horizontal Acceleration & Friction
        const accel = this.isRunning ? 0.35 : 0.25;
        const maxSpeed = this.isRunning ? 3.2 : 2.0;
        const friction = this.onGround ? 0.85 : 0.98;

        if (keys.left) {
            this.vx -= accel;
            this.facingRight = false;
        } else if (keys.right) {
            this.vx += accel;
            this.facingRight = true;
        } else {
            this.vx *= friction;
            if (Math.abs(this.vx) < 0.05) this.vx = 0;
        }

        this.vx = Math.max(-maxSpeed, Math.min(maxSpeed, this.vx));

        // Variable Jump Height
        if (keys.jump && this.onGround && !this.isJumping) {
            this.vy = (this.state === 'small') ? -7.2 : -8.0;
            this.onGround = false;
            this.isJumping = true;
            if (this.state === 'small') sound.jump();
            else sound.superJump();
        }

        if (!keys.jump && this.vy < -3.0) {
            this.vy *= 0.5;
        }

        this.animate();
    }

    animate() {
        if (!this.onGround) {
            this.animFrame = 'jump';
        } else if (Math.abs(this.vx) > 0.2) {
            this.animTimer++;
            if (this.animTimer % 4 === 0) {
                if (this.animFrame === 'walk1') this.animFrame = 'walk2';
                else if (this.animFrame === 'walk2') this.animFrame = 'walk3';
                else this.animFrame = 'walk1';
            }
        } else {
            this.animFrame = 'idle';
        }
    }

    render(ctx, cameraX) {
        if (this.dead) {
            const sprite = sprites.get('mario_small_jump');
            if (sprite) ctx.drawImage(sprite, Math.round(this.x - cameraX), Math.round(this.y));
            return;
        }

        if (this.invulnerableTimer > 0 && Math.floor(this.invulnerableTimer / 4) % 2 === 0) {
            return;
        }

        const frameStr = String(this.animFrame);
        const walkFrame = (frameStr === 'walk1' ? 'walk1' : (frameStr === 'walk2' ? 'walk2' : 'walk3'));
        const spriteName = `mario_${this.state}_${frameStr === 'jump' ? 'jump' : (frameStr.includes('walk') ? walkFrame : 'idle')}`;
        let sprite = sprites.get(spriteName);
        if (!sprite) sprite = sprites.get(`mario_${this.state}_idle`);

        ctx.save();
        const renderX = Math.round(this.x - cameraX);
        const renderY = Math.round(this.y);

        if (!this.facingRight) {
            ctx.translate(renderX + this.width / 2, renderY);
            ctx.scale(-1, 1);
            ctx.drawImage(sprite, -this.width / 2, 0);
        } else {
            ctx.drawImage(sprite, renderX, renderY);
        }
        ctx.restore();
    }
}

// --- GOOMBA ---
class Goomba extends Entity {
    constructor(x, y) {
        super(x, y, 16, 16);
        this.vx = 0;
        this.stomped = false;
        this.stompTimer = 0;
        this.animTimer = 0;
    }

    stomp() {
        this.stomped = true;
        this.vx = 0;
        this.vy = 0;
        this.stompTimer = 30;
        soundEngine.stomp();
    }

    update(cameraX) {
        // Activate enemy when it enters screen view
        if (!this.activated && (this.x - cameraX) < 512) {
            this.activated = true;
            this.vx = -0.7;
        }

        if (!this.activated) return;

        if (this.stomped) {
            this.stompTimer--;
            if (this.stompTimer <= 0) this.alive = false;
            return;
        }

        if (this.vx === 0) this.vx = -0.7;
        this.animTimer++;
    }

    render(ctx, cameraX) {
        const renderX = Math.round(this.x - cameraX);
        const renderY = Math.round(this.y);

        if (this.stomped) {
            const flat = sprites.get('goomba_flat');
            if (flat) ctx.drawImage(flat, renderX, renderY + 6);
            return;
        }

        const frame = (Math.floor(this.animTimer / 10) % 2 === 0) ? 'goomba_walk1' : 'goomba_walk2';
        const sprite = sprites.get(frame);
        if (sprite) ctx.drawImage(sprite, renderX, renderY);
    }
}

// --- KOOPA TROOPA ---
class Koopa extends Entity {
    constructor(x, y) {
        super(x, y, 16, 20);
        this.vx = 0;
        this.state = 'walking';
        this.animTimer = 0;
        this.shellTimer = 0;
    }

    stomp() {
        if (this.state === 'walking') {
            this.state = 'shell_idle';
            this.shellTimer = 300;
            this.height = 16;
            this.y += 4;
            this.vx = 0;
            soundEngine.stomp();
        } else if (this.state === 'shell_idle' || this.state === 'shell_moving') {
            this.state = 'shell_idle';
            this.shellTimer = 300;
            this.vx = 0;
            soundEngine.stomp();
        }
    }

    kick(marioX) {
        this.state = 'shell_moving';
        this.vx = (marioX < this.x + this.width / 2) ? 4.5 : -4.5;
        soundEngine.stomp();
    }

    update(cameraX) {
        if (!this.activated && (this.x - cameraX) < 512) {
            this.activated = true;
            this.vx = -0.5;
        }

        if (!this.activated) return;

        this.animTimer++;

        if (this.state === 'walking') {
            if (this.vx === 0) this.vx = -0.5;
        } else if (this.state === 'shell_idle') {
            this.vx = 0;
            this.shellTimer--;
            if (this.shellTimer <= 0) {
                this.state = 'walking';
                this.y -= 4; // Adjust height
                this.height = 20;
            }
        }
    }

    render(ctx, cameraX) {
        const renderX = Math.round(this.x - cameraX);
        const renderY = Math.round(this.y);

        if (this.state === 'shell_idle' || this.state === 'shell_moving') {
            const shellSprite = sprites.get('koopa_shell');
            if (shellSprite) ctx.drawImage(shellSprite, renderX, renderY);
            return;
        }

        const frame = (Math.floor(this.animTimer / 10) % 2 === 0) ? 'koopa_walk1' : 'koopa_walk2';
        const sprite = sprites.get(frame);
        
        ctx.save();
        if (this.vx > 0) {
            ctx.translate(renderX + this.width / 2, renderY);
            ctx.scale(-1, 1);
            if (sprite) ctx.drawImage(sprite, -this.width / 2, 0);
        } else {
            if (sprite) ctx.drawImage(sprite, renderX, renderY);
        }
        ctx.restore();
    }
}

// --- POWER-UPS ---
class Powerup extends Entity {
    constructor(x, y, type) {
        super(x, y, 16, 16);
        this.type = type;
        this.spawning = true;
        this.spawnY = y - 16;
        this.vx = 0;
        this.vy = 0;
    }

    update() {
        if (this.spawning) {
            this.y -= 0.5;
            if (this.y <= this.spawnY) {
                this.y = this.spawnY;
                this.spawning = false;
                if (this.type === 'mushroom') this.vx = 1.0;
            }
            return;
        }
    }

    render(ctx, cameraX) {
        const renderX = Math.round(this.x - cameraX);
        const renderY = Math.round(this.y);
        const sprite = sprites.get(this.type === 'mushroom' ? 'item_mushroom' : 'item_flower');
        if (sprite) ctx.drawImage(sprite, renderX, renderY);
    }
}

// --- FIREBALL ---
class Fireball extends Entity {
    constructor(x, y, facingRight) {
        super(x, y, 8, 8);
        this.vx = facingRight ? 4.5 : -4.5;
        this.vy = 1.5;
    }

    update() {
        if (this.onGround) {
            this.vy = -3.2;
        }
    }

    render(ctx, cameraX) {
        const renderX = Math.round(this.x - cameraX);
        const renderY = Math.round(this.y);
        ctx.fillStyle = '#fce100';
        ctx.beginPath();
        ctx.arc(renderX + 4, renderY + 4, 4, 0, Math.PI * 2);
        ctx.fill();
    }
}

// --- BRICK DEBRIS ---
class BrickDebris {
    constructor(x, y, vx, vy) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.alive = true;
        this.timer = 60;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += 0.3;
        this.timer--;
        if (this.timer <= 0) this.alive = false;
    }

    render(ctx, cameraX) {
        const renderX = Math.round(this.x - cameraX);
        const renderY = Math.round(this.y);
        ctx.fillStyle = '#b53120';
        ctx.fillRect(renderX, renderY, 6, 6);
    }
}

// --- FLOATING SCORE ---
class FloatingText {
    constructor(x, y, text) {
        this.x = x;
        this.y = y;
        this.text = text;
        this.timer = 40;
        this.alive = true;
    }

    update() {
        this.y -= 0.6;
        this.timer--;
        if (this.timer <= 0) this.alive = false;
    }

    render(ctx, cameraX) {
        ctx.save();
        ctx.font = '8px "Press Start 2P", monospace';
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = '#000000';
        ctx.shadowBlur = 2;
        ctx.fillText(this.text, Math.round(this.x - cameraX), Math.round(this.y));
        ctx.restore();
    }
}
