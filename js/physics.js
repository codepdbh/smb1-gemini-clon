/**
 * Super Mario Bros Physics Engine & Collision Detection System
 */
class PhysicsEngine {
    constructor(levelMap) {
        this.map = levelMap;
    }

    update(mario, entities, powerups, fireballs, particles, floatingTexts, addScore, addCoins) {
        if (mario.dead || mario.flagState) return;

        // 1. Apply gravity to Mario
        mario.vy += 0.45; // Gravity
        if (mario.vy > 9.0) mario.vy = 9.0; // Terminal velocity

        // 2. Resolve Mario Tile Collisions
        this.resolveTileCollisions(mario, addScore, addCoins, powerups, particles, floatingTexts);

        // Prevent Mario from moving left past the camera border or left wall (X = 0)
        if (mario.x < 0) {
            mario.x = 0;
            mario.vx = 0;
        }

        // Pit death check
        if (mario.y > (LEVEL_HEIGHT * TILE_SIZE)) {
            mario.die();
        }

        // 3. Update & Resolve Enemies
        for (let i = entities.length - 1; i >= 0; i--) {
            const enemy = entities[i];
            if (!enemy.alive) {
                entities.splice(i, 1);
                continue;
            }

            enemy.vy += 0.45;
            this.resolveEnemyTileCollisions(enemy);
            enemy.update(mario.x - 220);

            // Mario vs Enemy Collision
            if (mario.collidesWith(enemy)) {
                this.handleMarioEnemyCollision(mario, enemy, addScore, floatingTexts);
            }

            // Kicked Shell vs Other Enemies Collision
            if (enemy instanceof Koopa && enemy.state === 'shell_moving') {
                for (let j = 0; j < entities.length; j++) {
                    const other = entities[j];
                    if (other !== enemy && other.alive && enemy.collidesWith(other)) {
                        other.alive = false;
                        soundEngine.break();
                        addScore(100);
                        floatingTexts.push(new FloatingText(other.x, other.y, '100'));
                    }
                }
            }
        }

        // 4. Update & Resolve Powerups
        for (let i = powerups.length - 1; i >= 0; i--) {
            const p = powerups[i];
            if (!p.alive) {
                powerups.splice(i, 1);
                continue;
            }

            if (!p.spawning) {
                p.vy += 0.4;
                this.resolveEnemyTileCollisions(p);
                p.x += p.vx;
            }
            p.update();

            // Mario collects Powerup
            if (mario.collidesWith(p)) {
                soundEngine.powerup();
                addScore(1000);
                floatingTexts.push(new FloatingText(p.x, p.y, '1000'));
                if (p.type === 'mushroom') {
                    if (mario.state === 'small') mario.setForm('super');
                } else if (p.type === 'flower') {
                    mario.setForm('fire');
                }
                p.alive = false;
            }
        }

        // 5. Update & Resolve Fireballs
        for (let i = fireballs.length - 1; i >= 0; i--) {
            const f = fireballs[i];
            if (!f.alive) {
                fireballs.splice(i, 1);
                continue;
            }

            f.vy += 0.35;
            this.resolveFireballTileCollisions(f);
            f.x += f.vx;
            f.y += f.vy;
            f.update();

            // Fireball vs Enemy Collision
            for (let j = 0; j < entities.length; j++) {
                const enemy = entities[j];
                if (enemy.alive && f.collidesWith(enemy)) {
                    enemy.alive = false;
                    f.alive = false;
                    soundEngine.break();
                    addScore(200);
                    floatingTexts.push(new FloatingText(enemy.x, enemy.y, '200'));
                    break;
                }
            }
        }
    }

    resolveTileCollisions(mario, addScore, addCoins, powerups, particles, floatingTexts) {
        // Move Horizontally & Resolve
        mario.x += mario.vx;
        let bounds = mario.getBounds();

        let startTileX = Math.floor(bounds.left / TILE_SIZE);
        let endTileX = Math.floor((bounds.right - 0.01) / TILE_SIZE);
        let startTileY = Math.floor(bounds.top / TILE_SIZE);
        let endTileY = Math.floor((bounds.bottom - 0.01) / TILE_SIZE);

        for (let y = startTileY; y <= endTileY; y++) {
            for (let x = startTileX; x <= endTileX; x++) {
                const tile = this.map.getTile(x, y);
                if (this.map.isSolid(tile)) {
                    if (mario.vx > 0) { // Moving Right
                        mario.x = x * TILE_SIZE - mario.width;
                        mario.vx = 0;
                    } else if (mario.vx < 0) { // Moving Left
                        mario.x = (x + 1) * TILE_SIZE;
                        mario.vx = 0;
                    }
                }
            }
        }

        // Move Vertically & Resolve
        mario.y += mario.vy;
        bounds = mario.getBounds();
        startTileX = Math.floor(bounds.left / TILE_SIZE);
        endTileX = Math.floor((bounds.right - 0.01) / TILE_SIZE);
        startTileY = Math.floor(bounds.top / TILE_SIZE);
        endTileY = Math.floor((bounds.bottom - 0.01) / TILE_SIZE);

        mario.onGround = false;

        for (let y = startTileY; y <= endTileY; y++) {
            for (let x = startTileX; x <= endTileX; x++) {
                const tile = this.map.getTile(x, y);
                if (this.map.isSolid(tile)) {
                    if (mario.vy > 0) { // Falling -> Land on floor
                        mario.y = y * TILE_SIZE - mario.height;
                        mario.vy = 0;
                        mario.onGround = true;
                        mario.isJumping = false;
                    } else if (mario.vy < 0) { // Jumping -> Hit Head on Block
                        mario.y = (y + 1) * TILE_SIZE;
                        mario.vy = 0;
                        this.handleBlockHit(x, y, mario, addScore, addCoins, powerups, particles, floatingTexts);
                    }
                }
            }
        }
    }

    handleBlockHit(x, y, mario, addScore, addCoins, powerups, particles, floatingTexts) {
        const tile = this.map.getTile(x, y);

        if (tile === 'Q') {
            // Question block with Coin
            this.map.setTile(x, y, 'E');
            soundEngine.coin();
            addCoins(1);
            addScore(200);
            floatingTexts.push(new FloatingText(x * TILE_SIZE, (y - 1) * TILE_SIZE, '200'));
        } else if (tile === 'M') {
            // Question block with Power-up (Mushroom or Fire Flower)
            this.map.setTile(x, y, 'E');
            soundEngine.powerupSpawn();
            const pType = (mario.state === 'small') ? 'mushroom' : 'flower';
            powerups.push(new Powerup(x * TILE_SIZE, y * TILE_SIZE, pType));
        } else if (tile === 'B') {
            if (mario.state === 'small') {
                // Small Mario bumps brick
                soundEngine.bump();
            } else {
                // Super Mario shatters brick!
                this.map.setTile(x, y, '.');
                soundEngine.break();
                addScore(50);

                // Create 4 debris chunks
                const bx = x * TILE_SIZE;
                const by = y * TILE_SIZE;
                particles.push(new BrickDebris(bx, by, -2, -4));
                particles.push(new BrickDebris(bx + 8, by, 2, -4));
                particles.push(new BrickDebris(bx, by + 8, -2, -2));
                particles.push(new BrickDebris(bx + 8, by + 8, 2, -2));
            }
        }
    }

    resolveEnemyTileCollisions(enemy) {
        // Horizontal
        enemy.x += enemy.vx;
        let bounds = enemy.getBounds();
        let startTileX = Math.floor(bounds.left / TILE_SIZE);
        let endTileX = Math.floor((bounds.right - 0.01) / TILE_SIZE);
        let startTileY = Math.floor(bounds.top / TILE_SIZE);
        let endTileY = Math.floor((bounds.bottom - 0.01) / TILE_SIZE);

        for (let y = startTileY; y <= endTileY; y++) {
            for (let x = startTileX; x <= endTileX; x++) {
                if (this.map.isSolid(this.map.getTile(x, y))) {
                    if (enemy.vx > 0) {
                        enemy.x = x * TILE_SIZE - enemy.width;
                        enemy.vx = -enemy.vx; // Turn around
                    } else if (enemy.vx < 0) {
                        enemy.x = (x + 1) * TILE_SIZE;
                        enemy.vx = -enemy.vx; // Turn around
                    }
                }
            }
        }

        // Vertical
        enemy.y += enemy.vy;
        bounds = enemy.getBounds();
        startTileX = Math.floor(bounds.left / TILE_SIZE);
        endTileX = Math.floor((bounds.right - 0.01) / TILE_SIZE);
        startTileY = Math.floor(bounds.top / TILE_SIZE);
        endTileY = Math.floor((bounds.bottom - 0.01) / TILE_SIZE);

        for (let y = startTileY; y <= endTileY; y++) {
            for (let x = startTileX; x <= endTileX; x++) {
                if (this.map.isSolid(this.map.getTile(x, y))) {
                    if (enemy.vy > 0) {
                        enemy.y = y * TILE_SIZE - enemy.height;
                        enemy.vy = 0;
                        enemy.onGround = true;
                    }
                }
            }
        }
    }

    resolveFireballTileCollisions(fireball) {
        const bounds = fireball.getBounds();
        const tileX = Math.floor((bounds.left + bounds.right) / 2 / TILE_SIZE);
        const tileY = Math.floor((bounds.top + bounds.bottom) / 2 / TILE_SIZE);

        if (this.map.isSolid(this.map.getTile(tileX, tileY))) {
            fireball.alive = false; // Explode on wall
            soundEngine.bump();
        }
    }

    handleMarioEnemyCollision(mario, enemy, addScore, floatingTexts) {
        if (enemy instanceof Goomba && enemy.stomped) return;

        // Check Stomp Condition: Mario is falling & Mario's bottom is near top of enemy
        const isStomping = (mario.vy > 0 && (mario.y + mario.height) <= (enemy.y + 10));

        if (isStomping) {
            mario.vy = -4.5; // Bounce hop
            if (enemy instanceof Goomba) {
                enemy.stomp();
                addScore(100);
                floatingTexts.push(new FloatingText(enemy.x, enemy.y, '100'));
            } else if (enemy instanceof Koopa) {
                if (enemy.state === 'walking') {
                    enemy.stomp();
                    addScore(100);
                    floatingTexts.push(new FloatingText(enemy.x, enemy.y, '100'));
                } else if (enemy.state === 'shell_idle') {
                    enemy.kick(mario.x);
                } else if (enemy.state === 'shell_moving') {
                    enemy.stomp(); // Stop shell
                }
            }
        } else {
            // Side or Bottom hit
            if (enemy instanceof Koopa && enemy.state === 'shell_idle') {
                enemy.kick(mario.x);
            } else {
                mario.hit();
            }
        }
    }
}
