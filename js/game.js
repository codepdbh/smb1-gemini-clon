/**
 * Super Mario Bros Main Game Controller & Render Loop
 */
class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.ctx.imageSmoothingEnabled = false;

        this.map = new LevelMap();
        this.physics = new PhysicsEngine(this.map);
        this.mario = new Mario(32, 193);

        this.cameraX = 0;
        this.score = 0;
        this.coins = 0;
        this.lives = 3;
        this.time = 400;
        this.timerInterval = null;

        this.entities = [];
        this.powerups = [];
        this.fireballs = [];
        this.particles = [];
        this.floatingTexts = [];
        this.spawnedEnemies = new Set();

        this.state = 'START'; // 'START', 'LIVES', 'PLAYING', 'PAUSED', 'CLEAR', 'GAMEOVER'
        this.keys = { left: false, right: false, jump: false, run: false };
        this.fireKeyCooldown = false;

        this.initInputListeners();
        this.initUI();
    }

    initUI() {
        document.getElementById('startBtn').addEventListener('click', () => this.startGame());
        document.getElementById('restartBtn').addEventListener('click', () => this.resetGame());
        document.getElementById('playAgainBtn').addEventListener('click', () => this.resetGame());

        document.getElementById('soundToggle').addEventListener('click', () => {
            const enabled = soundEngine.toggleSound();
            document.getElementById('soundIcon').innerText = enabled ? '🔊' : '🔇';
        });
    }

    initInputListeners() {
        const handleKeyDown = (e) => {
            const code = e.code || '';
            const key = e.key || '';

            if (this.state === 'START' && (code === 'Enter' || code === 'Space' || key === 'Enter' || key === ' ')) {
                this.startGame();
                return;
            }

            if (code === 'KeyP' || code === 'Escape' || key === 'p' || key === 'P') {
                this.togglePause();
                return;
            }

            if (this.state !== 'PLAYING') return;

            if (code === 'ArrowLeft' || code === 'KeyA' || key === 'ArrowLeft' || key === 'a' || key === 'A') {
                this.keys.left = true;
            }
            if (code === 'ArrowRight' || code === 'KeyD' || key === 'ArrowRight' || key === 'd' || key === 'D') {
                this.keys.right = true;
            }
            if (code === 'ArrowUp' || code === 'KeyW' || code === 'Space' || code === 'KeyZ' || key === 'ArrowUp' || key === 'w' || key === ' ' || key === 'z' || key === 'Z') {
                this.keys.jump = true;
            }
            if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyX' || code === 'KeyF' || key === 'Shift' || key === 'x' || key === 'f' || key === 'F') {
                this.keys.run = true;
                this.shootFireball();
            }
        };

        const handleKeyUp = (e) => {
            const code = e.code || '';
            const key = e.key || '';

            if (code === 'ArrowLeft' || code === 'KeyA' || key === 'ArrowLeft' || key === 'a' || key === 'A') {
                this.keys.left = false;
            }
            if (code === 'ArrowRight' || code === 'KeyD' || key === 'ArrowRight' || key === 'd' || key === 'D') {
                this.keys.right = false;
            }
            if (code === 'ArrowUp' || code === 'KeyW' || code === 'Space' || code === 'KeyZ' || key === 'ArrowUp' || key === 'w' || key === ' ' || key === 'z' || key === 'Z') {
                this.keys.jump = false;
            }
            if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyX' || code === 'KeyF' || key === 'Shift' || key === 'x' || key === 'f' || key === 'F') {
                this.keys.run = false;
                this.fireKeyCooldown = false;
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);

        // Touch & Mouse Control Listeners for On-Screen Buttons
        const setupButton = (id, key) => {
            const btn = document.getElementById(id);
            if (!btn) return;

            const startPress = (e) => {
                e.preventDefault();
                this.keys[key] = true;
                if (key === 'run') this.shootFireball();
            };

            const endPress = (e) => {
                e.preventDefault();
                this.keys[key] = false;
                if (key === 'run') this.fireKeyCooldown = false;
            };

            btn.addEventListener('mousedown', startPress);
            btn.addEventListener('mouseup', endPress);
            btn.addEventListener('mouseleave', endPress);

            btn.addEventListener('touchstart', startPress, { passive: false });
            btn.addEventListener('touchend', endPress, { passive: false });
        };

        setupButton('btnLeft', 'left');
        setupButton('btnRight', 'right');
        setupButton('btnJump', 'jump');
        setupButton('btnRun', 'run');
    }

    shootFireball() {
        if (this.mario.state === 'fire' && !this.fireKeyCooldown && this.fireballs.length < 2) {
            this.fireKeyCooldown = true;
            const fx = this.mario.facingRight ? this.mario.x + 12 : this.mario.x - 4;
            this.fireballs.push(new Fireball(fx, this.mario.y + 8, this.mario.facingRight));
            soundEngine.fireball();
        }
    }

    startGame() {
        this.hideOverlays();
        this.showLivesCard();
    }

    showLivesCard() {
        this.state = 'LIVES';
        document.getElementById('cardOverlay').classList.remove('hidden');
        document.getElementById('livesCount').innerText = this.lives;

        setTimeout(() => {
            document.getElementById('cardOverlay').classList.add('hidden');
            this.state = 'PLAYING';
            soundEngine.startMusic();
            this.startTimer();
        }, 1800);
    }

    startTimer() {
        if (this.timerInterval) clearInterval(this.timerInterval);
        this.timerInterval = setInterval(() => {
            if (this.state === 'PLAYING' && !this.mario.dead && !this.mario.flagState) {
                this.time--;
                document.getElementById('hudTime').innerText = String(this.time).padStart(3, '0');
                if (this.time <= 0) {
                    this.mario.die();
                }
            }
        }, 1000);
    }

    togglePause() {
        if (this.state === 'PLAYING') {
            this.state = 'PAUSED';
            soundEngine.stopMusic();
            document.getElementById('pauseOverlay').classList.remove('hidden');
        } else if (this.state === 'PAUSED') {
            this.state = 'PLAYING';
            soundEngine.startMusic();
            document.getElementById('pauseOverlay').classList.add('hidden');
        }
    }

    resetGame() {
        this.score = 0;
        this.coins = 0;
        this.lives = 3;
        this.time = 400;
        this.respawnMario();
    }

    respawnMario() {
        this.map = new LevelMap();
        this.physics = new PhysicsEngine(this.map);
        this.mario = new Mario(32, 193);
        this.cameraX = 0;
        this.entities = [];
        this.powerups = [];
        this.fireballs = [];
        this.particles = [];
        this.floatingTexts = [];
        this.spawnedEnemies.clear();
        this.time = 400;
        this.updateHUD();

        this.hideOverlays();
        this.showLivesCard();
    }

    hideOverlays() {
        const ids = ['startOverlay', 'cardOverlay', 'pauseOverlay', 'gameOverOverlay', 'winOverlay'];
        ids.forEach(id => document.getElementById(id).classList.add('hidden'));
    }

    addScore(pts) {
        this.score += pts;
        document.getElementById('hudScore').innerText = String(this.score).padStart(6, '0');
    }

    addCoins(c) {
        this.coins += c;
        if (this.coins >= 100) {
            this.coins -= 100;
            this.lives++;
            soundEngine.powerup();
        }
        document.getElementById('hudCoins').innerText = String(this.coins).padStart(2, '0');
    }

    updateHUD() {
        document.getElementById('hudScore').innerText = String(this.score).padStart(6, '0');
        document.getElementById('hudCoins').innerText = String(this.coins).padStart(2, '0');
        document.getElementById('hudTime').innerText = String(this.time).padStart(3, '0');
    }

    checkEnemySpawns() {
        const spawnDistance = this.cameraX + 512 + 64;
        this.map.enemySpawns.forEach((spawn, idx) => {
            if (!this.spawnedEnemies.has(idx) && (spawn.x * TILE_SIZE) <= spawnDistance) {
                this.spawnedEnemies.add(idx);
                if (spawn.type === 'goomba') {
                    this.entities.push(new Goomba(spawn.x * TILE_SIZE, spawn.y * TILE_SIZE));
                } else if (spawn.type === 'koopa') {
                    this.entities.push(new Koopa(spawn.x * TILE_SIZE, spawn.y * TILE_SIZE));
                }
            }
        });
    }

    checkFlagpole() {
        const flagpoleX = 198 * TILE_SIZE;
        if (!this.mario.flagState && this.mario.x >= flagpoleX - 4 && this.mario.x <= flagpoleX + 16) {
            this.mario.flagState = 'sliding';
            this.mario.vx = 0;
            this.mario.x = flagpoleX - 4;
            soundEngine.stopMusic();
            soundEngine.flagpole();

            setTimeout(() => {
                this.mario.flagState = 'walking_castle';
                soundEngine.stageClear();

                setTimeout(() => {
                    this.triggerWin();
                }, 3000);
            }, 1200);
        }
    }

    triggerWin() {
        this.state = 'CLEAR';
        if (this.timerInterval) clearInterval(this.timerInterval);
        const timeBonus = this.time * 50;
        this.addScore(timeBonus);
        document.getElementById('winScoreText').innerText = `SCORE FINAL: ${String(this.score).padStart(6, '0')}`;
        document.getElementById('winOverlay').classList.remove('hidden');
    }

    handleMarioDeath() {
        if (this.mario.dead) {
            this.mario.dyingTimer--;
            if (this.mario.dyingTimer <= 0) {
                this.lives--;
                if (this.lives <= 0) {
                    this.state = 'GAMEOVER';
                    if (this.timerInterval) clearInterval(this.timerInterval);
                    document.getElementById('gameOverOverlay').classList.remove('hidden');
                } else {
                    this.respawnMario();
                }
            }
        }
    }

    update() {
        if (this.state !== 'PLAYING') return;

        // Update Mario
        this.mario.update(this.keys, soundEngine);

        if (typeof this.mario.collidesWith !== 'function') {
            console.error("MARIO COLLIDES WITH IS NOT A FUNCTION!", this.mario);
        }

        // Update Camera (Only scroll right, never back left)
        if (this.mario.x - this.cameraX > 220) {
            this.cameraX = this.mario.x - 220;
        }

        // Spawn Enemies
        this.checkEnemySpawns();

        // Run Physics Engine
        this.physics.update(
            this.mario,
            this.entities,
            this.powerups,
            this.fireballs,
            this.particles,
            this.floatingTexts,
            (pts) => this.addScore(pts),
            (c) => this.addCoins(c)
        );

        // Particles & Floating Text updates
        this.particles.forEach(p => p.update());
        this.particles = this.particles.filter(p => p.alive);

        this.floatingTexts.forEach(ft => ft.update());
        this.floatingTexts = this.floatingTexts.filter(ft => ft.alive);

        // Check Flagpole
        this.checkFlagpole();

        // Check Mario Death
        this.handleMarioDeath();
    }

    render() {
        // Clear background with sky blue
        this.ctx.fillStyle = '#5c94fc';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Render Tilemap
        const startX = Math.max(0, Math.floor(this.cameraX / TILE_SIZE));
        const endX = Math.min(this.map.width, Math.ceil((this.cameraX + this.canvas.width) / TILE_SIZE) + 1);

        for (let y = 0; y < this.map.height; y++) {
            for (let x = startX; x < endX; x++) {
                const tile = this.map.getTile(x, y);
                const rx = Math.round(x * TILE_SIZE - this.cameraX);
                const ry = y * TILE_SIZE;

                if (tile === 'G') {
                    const sprite = sprites.get('tile_ground');
                    if (sprite) this.ctx.drawImage(sprite, rx, ry);
                } else if (tile === 'B') {
                    const sprite = sprites.get('tile_brick');
                    if (sprite) this.ctx.drawImage(sprite, rx, ry);
                } else if (tile === 'Q' || tile === 'M') {
                    const sprite = sprites.get('tile_qblock');
                    if (sprite) this.ctx.drawImage(sprite, rx, ry);
                } else if (tile === 'E' || tile === 'S') {
                    const sprite = sprites.get('tile_empty');
                    if (sprite) this.ctx.drawImage(sprite, rx, ry);
                } else if (tile === 'p') {
                    const sprite = sprites.get('pipe_top_left');
                    if (sprite) this.ctx.drawImage(sprite, rx, ry);
                } else if (tile === 'P') {
                    const sprite = sprites.get('pipe_top_right');
                    if (sprite) this.ctx.drawImage(sprite, rx, ry);
                } else if (tile === 't') {
                    const sprite = sprites.get('pipe_body_left');
                    if (sprite) this.ctx.drawImage(sprite, rx, ry);
                } else if (tile === 'T') {
                    const sprite = sprites.get('pipe_body_right');
                    if (sprite) this.ctx.drawImage(sprite, rx, ry);
                } else if (tile === 'f') {
                    // Flagpole shaft
                    this.ctx.fillStyle = '#00a800';
                    this.ctx.fillRect(rx + 6, ry, 4, 16);
                } else if (tile === 'C') {
                    // Castle brick wall
                    this.ctx.fillStyle = '#b53120';
                    this.ctx.fillRect(rx, ry, 16, 16);
                    this.ctx.strokeStyle = '#000000';
                    this.ctx.strokeRect(rx, ry, 16, 16);
                }
            }
        }

        // Render Powerups & Entities
        this.powerups.forEach(p => p.render(this.ctx, this.cameraX));
        this.entities.forEach(e => e.render(this.ctx, this.cameraX));
        this.fireballs.forEach(f => f.render(this.ctx, this.cameraX));
        this.particles.forEach(p => p.render(this.ctx, this.cameraX));
        this.floatingTexts.forEach(ft => ft.render(this.ctx, this.cameraX));

        // Render Mario
        this.mario.render(this.ctx, this.cameraX);
    }

    loop(timestamp) {
        if (!this.lastTime) this.lastTime = timestamp;
        let dt = timestamp - this.lastTime;
        this.lastTime = timestamp;
        
        if (dt > 250) dt = 250; // Cap delta time to avoid large jumps if tab is inactive
        
        if (!this.accumulator) this.accumulator = 0;
        this.accumulator += dt;
        
        const step = 1000 / 60; // 60 physics updates per second
        
        while (this.accumulator >= step) {
            this.update();
            this.accumulator -= step;
        }

        this.render();
        requestAnimationFrame((ts) => this.loop(ts));
    }
}

// Instantiate and start Game Loop
window.addEventListener('load', () => {
    const game = new Game();
    requestAnimationFrame((ts) => game.loop(ts));
});
