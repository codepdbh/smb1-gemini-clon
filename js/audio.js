/**
 * Super Mario Bros 8-Bit Web Audio Synthesizer
 */
class SoundEngine {
    constructor() {
        this.ctx = null;
        this.enabled = true;
        this.musicPlaying = false;
        this.musicInterval = null;
        this.initAudioContext();
    }

    initAudioContext() {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
            this.ctx = new AudioCtx();
        }
    }

    resume() {
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    toggleSound() {
        this.enabled = !this.enabled;
        if (!this.enabled && this.musicInterval) {
            this.stopMusic();
        }
        return this.enabled;
    }

    // Play square wave pulse with optional pitch ramp
    playPulse(freqStart, freqEnd, duration, type = 'square', volume = 0.15) {
        if (!this.enabled || !this.ctx) return;
        this.resume();

        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = type;
            osc.frequency.setValueAtTime(freqStart, this.ctx.currentTime);
            if (freqEnd && freqEnd !== freqStart) {
                osc.frequency.exponentialRampToValueAtTime(Math.max(10, freqEnd), this.ctx.currentTime + duration);
            }

            gain.gain.setValueAtTime(volume, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start();
            osc.stop(this.ctx.currentTime + duration);
        } catch (e) {
            console.warn('Audio playback error:', e);
        }
    }

    // Play noise burst (for brick breaks, stomps, fireballs)
    playNoise(duration, volume = 0.2) {
        if (!this.enabled || !this.ctx) return;
        this.resume();

        try {
            const bufferSize = this.ctx.sampleRate * duration;
            const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1;
            }

            const noise = this.ctx.createBufferSource();
            noise.buffer = buffer;

            const filter = this.ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.value = 1000;

            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(volume, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

            noise.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);

            noise.start();
        } catch (e) {
            console.warn('Noise audio error:', e);
        }
    }

    // Specific Mario Sound Effects
    jump() {
        this.playPulse(150, 600, 0.18, 'square', 0.15);
    }

    superJump() {
        this.playPulse(200, 750, 0.22, 'square', 0.18);
    }

    stomp() {
        this.playPulse(120, 40, 0.08, 'triangle', 0.25);
    }

    coin() {
        if (!this.enabled || !this.ctx) return;
        this.resume();
        const now = this.ctx.currentTime;
        
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc1.type = 'square';
        osc2.type = 'square';

        osc1.frequency.setValueAtTime(987.77, now); // B5
        osc2.frequency.setValueAtTime(1318.51, now + 0.08); // E6

        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(this.ctx.destination);

        osc1.start(now);
        osc1.stop(now + 0.08);
        osc2.start(now + 0.08);
        osc2.stop(now + 0.35);
    }

    bump() {
        this.playPulse(130, 40, 0.1, 'square', 0.2);
    }

    break() {
        this.playNoise(0.15, 0.25);
    }

    powerupSpawn() {
        if (!this.enabled || !this.ctx) return;
        this.resume();
        const notes = [330, 392, 659, 523, 587, 784];
        const now = this.ctx.currentTime;
        notes.forEach((freq, idx) => {
            this.playPulse(freq, freq, 0.05, 'square', 0.1);
        });
    }

    powerup() {
        if (!this.enabled || !this.ctx) return;
        this.resume();
        const notes = [330, 392, 659, 523, 587, 784, 659, 523];
        notes.forEach((freq, i) => {
            setTimeout(() => {
                this.playPulse(freq, freq, 0.06, 'square', 0.15);
            }, i * 50);
        });
    }

    fireball() {
        this.playPulse(800, 150, 0.07, 'triangle', 0.12);
    }

    flagpole() {
        if (!this.enabled || !this.ctx) return;
        this.resume();
        // Descending pitch whistle slide
        this.playPulse(700, 100, 1.0, 'sawtooth', 0.2);
    }

    stageClear() {
        if (!this.enabled || !this.ctx) return;
        this.resume();
        const fanfare = [
            { f: 261, d: 0.1 }, { f: 329, d: 0.1 }, { f: 392, d: 0.1 },
            { f: 523, d: 0.15 }, { f: 659, d: 0.15 }, { f: 784, d: 0.3 }
        ];
        fanfare.forEach((note, i) => {
            setTimeout(() => {
                this.playPulse(note.f, note.f, note.d, 'square', 0.2);
            }, i * 140);
        });
    }

    marioDie() {
        if (!this.enabled || !this.ctx) return;
        this.stopMusic();
        this.resume();
        const notes = [500, 400, 350, 300, 250, 200, 150];
        notes.forEach((freq, i) => {
            setTimeout(() => {
                this.playPulse(freq, freq, 0.08, 'square', 0.2);
            }, i * 70);
        });
    }

    // Simple SMB Chip Tune Music Loop Generator
    startMusic() {
        if (this.musicPlaying || !this.enabled) return;
        this.musicPlaying = true;
        let step = 0;

        // Iconic main theme notes sequence (simplified pitch map)
        const notes = [
            659, 659, 0, 659, 0, 523, 659, 0, 784, 0, 0, 0, 392, 0, 0, 0,
            523, 0, 0, 392, 0, 0, 329, 0, 0, 440, 0, 493, 0, 466, 440, 0,
            392, 659, 784, 880, 0, 698, 784, 0, 659, 0, 523, 587, 493, 0
        ];

        this.musicInterval = setInterval(() => {
            if (!this.musicPlaying || !this.enabled) return;
            const freq = notes[step % notes.length];
            if (freq > 0) {
                this.playPulse(freq, freq, 0.08, 'square', 0.04);
            }
            step++;
        }, 150);
    }

    stopMusic() {
        this.musicPlaying = false;
        if (this.musicInterval) {
            clearInterval(this.musicInterval);
            this.musicInterval = null;
        }
    }
}

const soundEngine = new SoundEngine();
