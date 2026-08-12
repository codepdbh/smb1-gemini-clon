/**
 * Super Mario Bros Procedural Sprite Sheet Generator
 * Draws pixel-art sprites using ASCII map templates onto off-screen canvases.
 */
class SpriteSheet {
    constructor() {
        this.cache = {};
        this.tileSize = 16;
        this.initSprites();
    }

    createCanvas(w, h) {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        return { canvas: c, ctx };
    }

    // Render ASCII array map onto canvas with palette mapping
    renderAsciiMap(w, h, asciiArray, palette, flipH = false) {
        const { canvas, ctx } = this.createCanvas(w, h);
        if (flipH) {
            ctx.translate(w, 0);
            ctx.scale(-1, 1);
        }

        for (let y = 0; y < asciiArray.length; y++) {
            const row = asciiArray[y];
            for (let x = 0; x < row.length; x++) {
                const char = row[x];
                if (char !== '.' && char !== ' ') {
                    ctx.fillStyle = palette[char] || '#000000';
                    ctx.fillRect(x, y, 1, 1);
                }
            }
        }
        return canvas;
    }

    initSprites() {
        // --- MARIO PALETTES ---
        const MARIO_PALETTE = {
            R: '#b53120', // Red hat/shirt
            B: '#000000', // Boots/details
            S: '#ea9e22', // Skin
            O: '#6b4700', // Overalls brown
            Y: '#fce100', // Yellow buttons
            W: '#ffffff',
            A: '#000000'  // Outline
        };

        const FIRE_PALETTE = {
            R: '#ffffff', // White overalls
            B: '#000000',
            S: '#ea9e22',
            O: '#b53120', // Red shirt
            Y: '#fce100',
            W: '#ffffff',
            A: '#000000'
        };

        // --- SMALL MARIO ---
        const marioIdle = [
            ".....RRRRR......",
            "....RRRRRRRRR...",
            "....OOOSSBS.....",
            "...OSOSSSBSSSS..",
            "...OSOOSSSBSSS..",
            "...OOSSSSBBA....",
            ".....SSSSSSS....",
            "....OOROO.......",
            "...OOOROOROOO...",
            "..OOOORRRROOOO..",
            "..SSORYRRYROA...",
            "..SSSRRRRRRSS...",
            "..SSRRRRRRRRSS..",
            "....RRR..RRR....",
            "...OOO....OOO...",
            "..OOOO....OOOO.."
        ];
        this.cache['mario_small_idle'] = this.renderAsciiMap(16, 16, marioIdle, MARIO_PALETTE);

        const marioWalk1 = [
            ".....RRRRR......",
            "....RRRRRRRRR...",
            "....OOOSSBS.....",
            "...OSOSSSBSSSS..",
            "...OSOOSSSBSSS..",
            "...OOSSSSBBA....",
            ".....SSSSSSS....",
            "....RROOR.......",
            "...RRROOROO.....",
            "..RRRROOOORRR...",
            "..SSROYOOROSA...",
            "..SSSOOOOOOSSS..",
            "..SSOOOOOOOOA...",
            "....OOOOOOOO....",
            "....OOO...OOO...",
            "...OOOO...OOOO.."
        ];
        this.cache['mario_small_walk1'] = this.renderAsciiMap(16, 16, marioWalk1, MARIO_PALETTE);

        const marioWalk2 = [
            ".....RRRRR......",
            "....RRRRRRRRR...",
            "....OOOSSBS.....",
            "...OSOSSSBSSSS..",
            "...OSOOSSSBSSS..",
            "...OOSSSSBBA....",
            ".....SSSSSSS....",
            "....RROORR......",
            "...RRROOROR.....",
            "..RRRROOOORRR...",
            "..SSROYOOROSA...",
            "..SSSOOOOOOSSS..",
            "..SSOOOOOOOOA...",
            "....OOOOOOOO....",
            "......OOOO......",
            ".....OOOOOO....."
        ];
        this.cache['mario_small_walk2'] = this.renderAsciiMap(16, 16, marioWalk2, MARIO_PALETTE);

        const marioWalk3 = [
            ".....RRRRR......",
            "....RRRRRRRRR...",
            "....OOOSSBS.....",
            "...OSOSSSBSSSS..",
            "...OSOOSSSBSSS..",
            "...OOSSSSBBA....",
            ".....SSSSSSS....",
            "....RROORRR.....",
            "...RRROORORR....",
            "..RRRROOOORRRR..",
            "..SSROYOOROSA...",
            "..SSSOOOOOOSSS..",
            "..SSOOOOOOOOA...",
            "....OOOOOOOO....",
            "...OOO......OO..",
            "..OOOO.....OOOO."
        ];
        this.cache['mario_small_walk3'] = this.renderAsciiMap(16, 16, marioWalk3, MARIO_PALETTE);

        const marioJump = [
            "...SS...........",
            "..SSSS...RRRRR..",
            "..SSSSRRRRRRRRR.",
            "....OOOSSBS.....",
            "...OSOSSSBSSSS..",
            "...OSOOSSSBSSS..",
            "...OOSSSSBBA....",
            ".....SSSSSSS....",
            "....OOROOO......",
            "...OOOROOROOO...",
            "..OOOORRRROOOO..",
            "....RRYRRYR.....",
            "....RRRRRRR.....",
            "...RRRRRRRRR....",
            "..OOOO...OOOO...",
            ".OOOOO....OOOOO."
        ];
        this.cache['mario_small_jump'] = this.renderAsciiMap(16, 16, marioJump, MARIO_PALETTE);

        // --- SUPER MARIO (16x24) ---
        const superIdle = [
            ".....RRRRR......",
            "....RRRRRRRRR...",
            "....RRRRRRRRR...",
            "....OOOSSBS.....",
            "...OSOSSSBSSSS..",
            "...OSOOSSSBSSS..",
            "...OOSSSSBBA....",
            ".....SSSSSSS....",
            "....RROORRR.....",
            "...RRROORORRR...",
            "..RRRROOOORRRR..",
            "..SSROYOOROSA...",
            "..SSSOOOOOOSSS..",
            "..SSOOOOOOOOA...",
            "....OOOOOOOO....",
            "....OOO..OOO....",
            "....OOO..OOO....",
            "...OOOO..OOOO...",
            "...OOOO..OOOO...",
            "...OOOO..OOOO...",
            "...BBB....BBB...",
            "..BBBB....BBBB..",
            "..BBBB....BBBB..",
            "..BBBB....BBBB.."
        ];
        this.cache['mario_super_idle'] = this.renderAsciiMap(16, 24, superIdle, MARIO_PALETTE);
        this.cache['mario_super_walk1'] = this.renderAsciiMap(16, 24, superIdle, MARIO_PALETTE);
        this.cache['mario_super_walk2'] = this.renderAsciiMap(16, 24, superIdle, MARIO_PALETTE);
        this.cache['mario_super_walk3'] = this.renderAsciiMap(16, 24, superIdle, MARIO_PALETTE);
        this.cache['mario_super_jump'] = this.renderAsciiMap(16, 24, superIdle, MARIO_PALETTE);

        // --- FIRE MARIO (16x24) ---
        this.cache['mario_fire_idle'] = this.renderAsciiMap(16, 24, superIdle, FIRE_PALETTE);
        this.cache['mario_fire_walk1'] = this.renderAsciiMap(16, 24, superIdle, FIRE_PALETTE);
        this.cache['mario_fire_walk2'] = this.renderAsciiMap(16, 24, superIdle, FIRE_PALETTE);
        this.cache['mario_fire_walk3'] = this.renderAsciiMap(16, 24, superIdle, FIRE_PALETTE);
        this.cache['mario_fire_jump'] = this.renderAsciiMap(16, 24, superIdle, FIRE_PALETTE);

        // --- ENEMIES ---
        // Goomba
        const GOOMBA_PALETTE = {
            B: '#742d08',
            D: '#000000',
            S: '#fce100',
            W: '#ffffff',
            A: '#000000'
        };
        const goomba1 = [
            ".....BBBBBB.....",
            "....BBBBBBBB....",
            "...BBBBBBBBBB...",
            "..BBBBBBBBBBBB..",
            "..BBWWBBBBWWBB..",
            ".BBWWDWBBWWDWBB.",
            ".BBWWDWBBWWDWBB.",
            ".BBBWWSWSWWBBBB.",
            "..BBSSDDSSBB....",
            "...SSDDDDSS.....",
            "...SSSSSSSSSS...",
            "..SSSSSSSSSSSS..",
            "..DDDD....DDDD..",
            ".DDDDDD..DDDDDD.",
            ".DDDDDD..DDDDDD.",
            "..DDDD....DDDD.."
        ];
        this.cache['goomba_walk1'] = this.renderAsciiMap(16, 16, goomba1, GOOMBA_PALETTE);

        const goomba2 = [
            ".....BBBBBB.....",
            "....BBBBBBBB....",
            "...BBBBBBBBBB...",
            "..BBBBBBBBBBBB..",
            "..BBWWBBBBWWBB..",
            ".BBWWDWBBWWDWBB.",
            ".BBWWDWBBWWDWBB.",
            ".BBBWWSWSWWBBBB.",
            "..BBSSDDSSBB....",
            "...SSDDDDSS.....",
            "...SSSSSSSSSS...",
            "..SSSSSSSSSSSS..",
            "....DD....DD....",
            "...DDDD..DDDD...",
            "...DDDD..DDDD...",
            "....DD....DD...."
        ];
        this.cache['goomba_walk2'] = this.renderAsciiMap(16, 16, goomba2, GOOMBA_PALETTE);

        const goombaFlat = [
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            ".....BBBBBB.....",
            "...BBBBBBBBBB...",
            "..BBWDBBBBWDAB..",
            ".BBBBSSSSSSSSBB.",
            ".DDDDDDDDDDDDDD.",
            ".DDDDDDDDDDDDDD."
        ];
        this.cache['goomba_flat'] = this.renderAsciiMap(16, 16, goombaFlat, GOOMBA_PALETTE);

        // Koopa Troopa
        const KOOPA_PALETTE = {
            G: '#00a800',
            W: '#ffffff',
            Y: '#fce100',
            B: '#000000',
            A: '#000000'
        };
        const koopaWalk1 = [
            ".....GGGG.......",
            "....GGGGGGWW....",
            "...GGGGGGWWBW...",
            "...GGGGGGWWWW...",
            "....GGGGGGWW....",
            ".....GGGG.......",
            "....GGGGGG......",
            "...GGGWWGGG.....",
            "..GGGWWWWGGG....",
            ".GGGWWWWWWGGG...",
            ".GGGWWWWWWGGG...",
            ".GGGWWWWWWGGG...",
            ".GGGGWWWWGGGG...",
            "..GGGGGGGGGG....",
            "...GGGGGGGG.....",
            "....YY..YY......",
            "....YYY.YYY.....",
            "..YYYY..YYYY....",
            "..BBBB..BBBB...."
        ];
        this.cache['koopa_walk1'] = this.renderAsciiMap(16, 20, koopaWalk1, KOOPA_PALETTE);

        const koopaWalk2 = [
            ".....GGGG.......",
            "....GGGGGGWW....",
            "...GGGGGGWWBW...",
            "...GGGGGGWWWW...",
            "....GGGGGGWW....",
            ".....GGGG.......",
            "....GGGGGG......",
            "...GGGWWGGG.....",
            "..GGGWWWWGGG....",
            ".GGGWWWWWWGGG...",
            ".GGGWWWWWWGGG...",
            ".GGGWWWWWWGGG...",
            ".GGGGWWWWGGGG...",
            "..GGGGGGGGGG....",
            "...GGGGGGGG.....",
            "......YY........",
            ".....YYYY.......",
            "....YYYYYY......",
            "....BBBBBB......"
        ];
        this.cache['koopa_walk2'] = this.renderAsciiMap(16, 20, koopaWalk2, KOOPA_PALETTE);

        const koopaShell = [
            ".....GGGG.......",
            "....GGGGGG......",
            "...GGGWWGGG.....",
            "..GGGWWWWGGG....",
            ".GGGWWWWWWGGG...",
            ".GGGWWWWWWGGG...",
            ".GGGWWWWWWGGG...",
            ".GGGGWWWWGGGG...",
            "..GGGGGGGGGG....",
            "...GGGGGGGG.....",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................"
        ];
        this.cache['koopa_shell'] = this.renderAsciiMap(16, 16, koopaShell, KOOPA_PALETTE);

        // --- TILES & BLOCKS ---
        const GROUND_PALETTE = {
            O: '#d86800',
            B: '#000000',
            C: '#fc9838',
            D: '#802000',
            A: '#d86800'
        };
        const tileGround = [
            "CCCCCCCCCCCCCCCB",
            "COOOOOOOOOOOOOAB",
            "CODDDDDDDDDDDDOB",
            "CODOOOOOOOOODOOB",
            "CODOOOOOOOOODOOB",
            "CODOOOOOOOOODOOB",
            "CODOOOOOOOOODOOB",
            "CODDDDDDDDDDDDOB",
            "COOOOOOOOOOOOOOB",
            "CDDDDDDDDDDDDDDB",
            "COOOOOOOOOOOOOOB",
            "CODDDDDDDDDDDDOB",
            "CODOOOOOOOOODOOB",
            "CODOOOOOOOOODOOB",
            "CODDDDDDDDDDDDOB",
            "BBBBBBBBBBBBBBBB"
        ];
        this.cache['tile_ground'] = this.renderAsciiMap(16, 16, tileGround, GROUND_PALETTE);

        // Brick Tile
        const BRICK_PALETTE = {
            B: '#000000',
            R: '#b53120',
            O: '#d86800',
            H: '#fc9838',
            A: '#000000'
        };
        const tileBrick = [
            "HHHHHHHBHHHHHHHB",
            "OOOOOOOBOOOOOOOB",
            "RRRRRRRBRRRRRRRB",
            "BBBBBBBBBBBBBBBB",
            "HHHBHHHHHHHHHBHH",
            "OOOBOOOOOOOOOBOO",
            "RRRBRRRRRRRRRBRR",
            "BBBBBBBBBBBBBBBB",
            "HHHHHHHBHHHHHHHB",
            "OOOOOOOBOOOOOOOB",
            "RRRRRRRBRRRRRRRB",
            "BBBBBBBBBBBBBBBB",
            "HHHBHHHHHHHHHBHH",
            "OOOBOOOOOOOOOBOO",
            "RRRBRRRRRRRRRBRR",
            "BBBBBBBBBBBBBBBB"
        ];
        this.cache['tile_brick'] = this.renderAsciiMap(16, 16, tileBrick, BRICK_PALETTE);

        // Question Block
        const QBLOCK_PALETTE = {
            B: '#000000',
            Y: '#fc9838',
            L: '#fce100',
            W: '#ffffff',
            D: '#802000',
            A: '#fce100'
        };
        const tileQBlock = [
            "BBBBBBBBBBBBBBBB",
            "BLLLLLLLLLLLLLLB",
            "BLYYYYYYYYYYYYLB",
            "BLYBBBBBBBBBBBYL",
            "BLYBLLLLLLLLBYL.",
            "BLYBLYYBBYYLLBYL",
            "BLYBLYYBBYYLLBYL",
            "BLYBLLLBBYYLLBYL",
            "BLYBLLLLYYLLLLBY",
            "BLYBLLLLYYLLLLBY",
            "BLYBLLLBBYLLLLBY",
            "BLYBLLLBBYLLLLBY",
            "BLYBLLLLLLLLBYL.",
            "BLYBBBBBBBBBBBYL",
            "BLYYYYYYYYYYYYLB",
            "BBBBBBBBBBBBBBBB"
        ];
        this.cache['tile_qblock'] = this.renderAsciiMap(16, 16, tileQBlock, QBLOCK_PALETTE);

        // Empty Block
        const tileEmpty = [
            "BBBBBBBBBBBBBBBB",
            "BDDDDDDDDDDDDDDB",
            "BDOOOOOOOOOOOODB",
            "BDOOOOOOOOOOOODB",
            "BDOOOOOOOOOOOODB",
            "BDOOOOOOOOOOOODB",
            "BDOOOOOOOOOOOODB",
            "BDOOOOOOOOOOOODB",
            "BDOOOOOOOOOOOODB",
            "BDOOOOOOOOOOOODB",
            "BDOOOOOOOOOOOODB",
            "BDOOOOOOOOOOOODB",
            "BDOOOOOOOOOOOODB",
            "BDOOOOOOOOOOOODB",
            "BDDDDDDDDDDDDDDB",
            "BBBBBBBBBBBBBBBB"
        ];
        this.cache['tile_empty'] = this.renderAsciiMap(16, 16, tileEmpty, GROUND_PALETTE);

        // Pipe Tiles
        const PIPE_PALETTE = {
            G: '#00a800',
            L: '#80d010',
            D: '#005000',
            B: '#000000',
            A: '#000000'
        };
        const pipeTL = [
            "BBBBBBBBBBBBBBBB",
            "BLLLLGGGGGGGGDDB",
            "BLLLLGGGGGGGGDDB",
            "BLLLLGGGGGGGGDDB",
            "BLLLLGGGGGGGGDDB",
            "BLLLLGGGGGGGGDDB",
            "BLLLLGGGGGGGGDDB",
            "BLLLLGGGGGGGGDDB",
            "BLLLLGGGGGGGGDDB",
            "BLLLLGGGGGGGGDDB",
            "BLLLLGGGGGGGGDDB",
            "BLLLLGGGGGGGGDDB",
            "BLLLLGGGGGGGGDDB",
            "BLLLLGGGGGGGGDDB",
            "BLLLLGGGGGGGGDDB",
            "BBBBBBBBBBBBBBBB"
        ];
        this.cache['pipe_top_left'] = this.renderAsciiMap(16, 16, pipeTL, PIPE_PALETTE);
        this.cache['pipe_top_right'] = this.renderAsciiMap(16, 16, pipeTL, PIPE_PALETTE, true);

        const pipeBody = [
            "BLLLGGGGGGGGGDDB",
            "BLLLGGGGGGGGGDDB",
            "BLLLGGGGGGGGGDDB",
            "BLLLGGGGGGGGGDDB",
            "BLLLGGGGGGGGGDDB",
            "BLLLGGGGGGGGGDDB",
            "BLLLGGGGGGGGGDDB",
            "BLLLGGGGGGGGGDDB",
            "BLLLGGGGGGGGGDDB",
            "BLLLGGGGGGGGGDDB",
            "BLLLGGGGGGGGGDDB",
            "BLLLGGGGGGGGGDDB",
            "BLLLGGGGGGGGGDDB",
            "BLLLGGGGGGGGGDDB",
            "BLLLGGGGGGGGGDDB",
            "BLLLGGGGGGGGGDDB"
        ];
        this.cache['pipe_body_left'] = this.renderAsciiMap(16, 16, pipeBody, PIPE_PALETTE);
        this.cache['pipe_body_right'] = this.renderAsciiMap(16, 16, pipeBody, PIPE_PALETTE, true);

        // --- ITEMS ---
        const MUSHROOM_PALETTE = {
            R: '#b53120',
            W: '#ffffff',
            S: '#fce100',
            B: '#000000',
            A: '#000000'
        };
        const mushroom = [
            ".....BBBBBB.....",
            "...BBRRRRRRRBB..",
            "..BRRWWWRRWWWRRB",
            ".BRRWWWWWRWWWWWR",
            ".BRWWWWWWWRWWWWW",
            "BRRWWWWWRRRWWWW.",
            "BRRRWWRRRRRWWRRR",
            "BRRRRRRRRRRRRRRR",
            "BBBSSSSSSSSSSSBB",
            "..BSSBSSSSBSSB..",
            "..BSSBSSSSBSSB..",
            "..SSSSSSSSSSSS..",
            "..SSSSSSSSSSSS..",
            "..SSSSSSSSSSSS..",
            "...BSSSSSSSSB...",
            "....BBBBBBBB...."
        ];
        this.cache['item_mushroom'] = this.renderAsciiMap(16, 16, mushroom, MUSHROOM_PALETTE);

        const FIRE_FLOWER_PALETTE = {
            O: '#ea9e22',
            R: '#b53120',
            W: '#ffffff',
            G: '#00a800',
            B: '#000000',
            A: '#000000'
        };
        const flower = [
            ".....BBBBBB.....",
            "...BBOOOOOOBB...",
            "..BOORRRRRROOB..",
            ".BOORWWWWWWROOB.",
            ".BORWBWWWWRWROB.",
            "BORRWBWWWWRRROB.",
            "BORRWWWWWWWRROB.",
            "BORRRWWWWWRRRROB",
            ".BOORRRRRRROOB..",
            "..BOOOOOOOOOB...",
            "...BBGGGGGBB....",
            "..GGBGGGGBGG....",
            ".GGGGBGGBGGGG...",
            ".GGGGBGGBGGGG...",
            "..GGBGGGGBGG....",
            ".....BBBB......."
        ];
        this.cache['item_flower'] = this.renderAsciiMap(16, 16, flower, FIRE_FLOWER_PALETTE);
    }

    get(name) {
        return this.cache[name] || null;
    }
}

const sprites = new SpriteSheet();
