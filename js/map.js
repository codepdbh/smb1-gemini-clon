/**
 * Super Mario Bros Level 1-1 Map Data & Tilemap Definitions
 */
const TILE_SIZE = 16;
const LEVEL_HEIGHT = 15;
const LEVEL_WIDTH = 210;

class LevelMap {
    constructor() {
        this.width = LEVEL_WIDTH;
        this.height = LEVEL_HEIGHT;
        this.tiles = Array(this.height).fill(null).map(() => Array(this.width).fill('.'));
        this.enemySpawns = [];
        this.coinSpawns = [];
        this.initLevel11();
    }

    initLevel11() {
        const t = this.tiles;

        // Fill Ground (Rows 13 & 14) with pits at gaps
        for (let x = 0; x < this.width; x++) {
            // Pit gaps at X = 69..70 and 86..88 and 153..154
            if ((x >= 69 && x <= 70) || (x >= 86 && x <= 88) || (x >= 153 && x <= 154)) {
                continue; // Empty pit
            }
            t[13][x] = 'G';
            t[14][x] = 'G';
        }

        // Helper to place horizontal block structures
        const setRow = (y, startX, str) => {
            for (let i = 0; i < str.length; i++) {
                if (startX + i < this.width) {
                    t[y][startX + i] = str[i];
                }
            }
        };

        // Helper for Pipe creation
        const setPipe = (x, height) => {
            const topY = 13 - height;
            t[topY][x] = 'p';
            t[topY][x + 1] = 'P';
            for (let y = topY + 1; y < 13; y++) {
                t[y][x] = 't';
                t[y][x + 1] = 'T';
            }
        };

        // Helper for Stairs (Pyramid) creation
        const setStairRight = (startX, height) => {
            for (let h = 1; h <= height; h++) {
                for (let x = 0; x < h; x++) {
                    t[13 - h][startX + x] = 'S';
                }
            }
        };

        const setStairLeft = (startX, height) => {
            for (let h = 1; h <= height; h++) {
                for (let x = 0; x < h; x++) {
                    t[13 - h][startX + height - 1 - x] = 'S';
                }
            }
        };

        // --- LEVEL 1-1 OBJECTS ---

        // 1. Initial Question Block & Bricks (X = 16)
        t[9][16] = 'Q';
        setRow(9, 20, 'BQBQM');
        t[5][22] = 'Q'; // Mushroom block elevated

        // 2. Pipes
        setPipe(28, 2);
        setPipe(38, 3);
        setPipe(46, 4);
        setPipe(57, 4);

        // 3. Hidden 1UP Mushroom block (X = 64)
        t[9][64] = 'M';

        // 4. Brick & Question Block structure after first pit (X = 77)
        setRow(9, 77, 'BMB');
        setRow(5, 80, 'BBBBBBBB');
        setRow(9, 89, 'BBBQ');
        t[5][94] = 'B';

        // 5. High Brick Pyramid & Question Blocks (X = 100)
        setRow(9, 100, 'BQB');
        setRow(5, 106, 'BBB');
        setRow(9, 109, 'BMB');

        // 6. Staircase 1 (X = 134)
        // 4-step up stair
        for (let x = 0; x < 4; x++) {
            for (let y = 0; y <= x; y++) {
                t[12 - y][134 + x] = 'S';
            }
        }
        // 4-step down stair
        for (let x = 0; x < 4; x++) {
            for (let y = 0; y < 4 - x; y++) {
                t[12 - y][140 + x] = 'S';
            }
        }

        // 7. Staircase 2 (X = 148)
        // 4-step up stair
        for (let x = 0; x < 4; x++) {
            for (let y = 0; y <= x; y++) {
                t[12 - y][148 + x] = 'S';
            }
        }
        // Pit at X=153..154
        // 4-step down stair at 155
        for (let x = 0; x < 4; x++) {
            for (let y = 0; y < 4 - x; y++) {
                t[12 - y][155 + x] = 'S';
            }
        }

        // 8. Pipes at end section
        setPipe(163, 2);
        setPipe(170, 2);

        // 9. Final Large Staircase to Flagpole (X = 181, height 8)
        for (let x = 0; x < 8; x++) {
            for (let y = 0; y <= x; y++) {
                t[12 - y][181 + x] = 'S';
            }
        }

        // Flagpole Base & Castle (X = 198)
        t[12][198] = 'S'; // Flagpole base block
        for (let y = 2; y <= 11; y++) {
            t[y][198] = 'f'; // Flagpole shaft
        }

        // Castle Setup (X = 202 to 207)
        for (let x = 202; x <= 206; x++) {
            for (let y = 8; y <= 12; y++) {
                t[y][x] = 'C'; // Castle brick
            }
        }

        // --- ENEMY SPAWNS ---
        this.enemySpawns = [
            { type: 'goomba', x: 22, y: 12 },
            { type: 'goomba', x: 40, y: 12 },
            { type: 'goomba', x: 53, y: 12 },
            { type: 'goomba', x: 55, y: 12 },
            { type: 'goomba', x: 80, y: 4 },
            { type: 'goomba', x: 82, y: 4 },
            { type: 'goomba', x: 97, y: 12 },
            { type: 'koopa',  x: 107, y: 11 },
            { type: 'goomba', x: 114, y: 12 },
            { type: 'goomba', x: 116, y: 12 },
            { type: 'goomba', x: 125, y: 12 },
            { type: 'goomba', x: 127, y: 12 },
            { type: 'goomba', x: 174, y: 12 },
            { type: 'goomba', x: 176, y: 12 }
        ];
    }

    getTile(x, y) {
        if (x < 0 || x >= this.width || y < 0 || y >= this.height) {
            return '.';
        }
        return this.tiles[y][x];
    }

    setTile(x, y, tileType) {
        if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
            this.tiles[y][x] = tileType;
        }
    }

    isSolid(tile) {
        return ['G', 'B', 'Q', 'M', '1', 'E', 'S', 'p', 'P', 't', 'T', 'C'].includes(tile);
    }
}
