class Pasillo extends Phaser.Scene {
    constructor() {
        super({ key: 'Pasillo' });
    }

    preload() {
        this.load.image('pasillo', 'assets/pasillo.png');

        for (let i = 1; i <= 20; i++) {
            this.load.image(`a${i}`, `assets/${i}a.png`);
        }

        this.load.image('plinterna', 'assets/plinterna.png');
        this.load.image('plinterna1', 'assets/plinterna1.png');
        this.load.image('plinterna2', 'assets/plinterna2.png');
        this.load.image('plinterna3', 'assets/plinterna3.png');
        this.load.image('plinterna4', 'assets/plinterna4.png');
        this.load.image('plinterna5', 'assets/plinterna5.png');

        this.load.image('anim1', 'assets/anim1.png');
        this.load.image('anim2', 'assets/anim2.png');
        this.load.image('anim3', 'assets/anim3.png');
        this.load.image('anim4', 'assets/anim4.png');

        for (let i = 1; i <= 16; i++) {
            this.load.image(`ps${i}`, `assets/ps${i}.png`);
        }

        // 🔊 Cargar audios
        this.load.audio('puerta', 'assets/sonidos/puerta.mp3');
        this.load.audio('caminar', 'assets/sonidos/caminar.mp3');
        this.load.audio('pasospayaso', 'assets/sonidos/pasospayaso.mp3');
        this.load.audio('cajamusical', 'assets/sonidos/cajamusical.mp3');
    }

    create() {
        const width = this.sys.game.config.width;
        const height = this.sys.game.config.height;

        this.add.image(width / 2, height / 2, 'pasillo')
            .setOrigin(0.5)
            .setDisplaySize(width, height);

        this.overlay = this.add.image(width / 2, height / 2, 'plinterna')
            .setDepth(200)
            .setVisible(true);
        this.scaleOverlay('plinterna');

        this.state = 'idle';
        this.currentView = 'right';
        this.frames = [];
        this.frameIndex = 0;
        this.animTime = 0;
        this.leftViewState = 'plinterna';

        this.baseFps = this.registry.get('animSpeed') || 30;
        this.frameDuration = 1000 / this.baseFps;
        this.sustoFps = 12;
        this.sustoFrameDuration = 1000 / this.sustoFps;

        // 🔊 Sonidos con volumen 0.15
        this.sfxPuerta = this.sound.add('puerta');
        this.sfxCaminar = this.sound.add('caminar');
        this.sfxPasosPayaso = this.sound.add('pasospayaso', { volume: 0.15 });
        this.sfxCajaMusical = this.sound.add('cajamusical', { volume: 0.15 });

        // ✅ Reproducir puerta al entrar
        this.sfxPuerta.play();

        this.input.on('pointerdown', (pointer) => {
            if (pointer.button === 2) {
                this.time.delayedCall(1000, () => {
                    if (this.sfxCaminar) {
                        this.sfxCaminar.play();
                    }
                });
            }

            if (this.state !== 'idle') return;

            const x = pointer.x;
            const width = this.sys.game.config.width;
            const leftZone = width * 0.33;
            const rightZone = width * 0.66;
            const centerX = width / 2;

            if (pointer.button === 2) {
                if (x < centerX) {
                    this.playPsAnimation();
                } else {
                    this.playReturnToRoom();
                }
                return;
            }

            if (pointer.button === 0) {
                if (x < leftZone) {
                    const returnCount = this.registry.get('returnCount') || 0;
                    const lastReturnTime = this.registry.get('lastReturnTime') || 0;
                    const now = Date.now();

                    if (returnCount >= 2 && (now - lastReturnTime) >= 10000) {
                        this.showFrame('plinterna5');
                        this.state = 'showingPlinterna5';

                        this.time.delayedCall(2000, () => {
                            if (this.state === 'showingPlinterna5') {
                                this.showFrame('plinterna');
                                this.leftViewState = 'plinterna';
                                this.state = 'idle';
                                this.registry.set('returnCount', 0);
                            }
                        });
                    } else {
                        const triggerSusto = Math.random() < 0.3;

                        if (triggerSusto) {
                            this.showFrame('plinterna1');
                            this.time.delayedCall(this.frameDuration, () => {
                                if (this.state !== 'idle') return;
                                this.showFrame('plinterna');
                                this.frames = ['anim1', 'anim2', 'anim3', 'anim4'];
                                this.frameIndex = 0;
                                this.animTime = 0;
                                this.state = 'sustoSequence';

                                // 🔊 ¡NUEVO! Reproducir sonido al iniciar sustoSequence
                                const rand = Math.random();
                                if (rand < 0.5) {
                                    this.sfxPasosPayaso.play();
                                } else {
                                    this.sfxCajaMusical.play();
                                }
                            }, [], this);
                        } else {
                            if (this.leftViewState === 'plinterna') {
                                this.showFrame('plinterna1');
                                this.leftViewState = 'plinterna1';
                            } else {
                                this.showFrame('plinterna');
                                this.leftViewState = 'plinterna';
                            }
                        }
                    }
                } else if (x > rightZone) {
                    if (this.currentView !== 'left') {
                        this.playLookLeft();
                    }
                } else {
                    if (this.currentView !== 'center') {
                        this.playLookCenter();
                    }
                }
            }
        });

        this.input.mouse.disableContextMenu();
    }

    scaleOverlay(key) {
        if (!this.textures.exists(key)) return;
        const texture = this.textures.get(key);
        const img = texture.getSourceImage();
        if (!img) return;

        const width = this.sys.game.config.width;
        const height = this.sys.game.config.height;
        const scaleX = width / img.width;
        const scaleY = height / img.height;
        const scale = Math.max(scaleX, scaleY);
        this.overlay.setScale(scale);
    }

    showFrame(key) {
        if (!this.textures.exists(key)) {
            console.warn(` Textura no encontrada: ${key}`);
            return;
        }
        this.overlay.setTexture(key);
        this.overlay.setVisible(true);
        this.scaleOverlay(key);
    }

    playLookLeft() {
        this.frames = ['plinterna4', 'plinterna3', 'plinterna2'];
        this.frameIndex = 0;
        this.showFrame(this.frames[0]);
        this.state = 'playing';
        this.animTime = 0;
    }

    playLookCenter() {
        this.frames = ['plinterna2', 'plinterna3', 'plinterna4'];
        this.frameIndex = 0;
        this.showFrame(this.frames[0]);
        this.state = 'playing';
        this.animTime = 0;
    }

    playReturnToRoom() {
        const now = Date.now();
        let returnCount = this.registry.get('returnCount') || 0;
        this.registry.set('returnCount', returnCount + 1);
        this.registry.set('lastReturnTime', now);

        this.frames = [];
        for (let i = 20; i >= 1; i--) {
            const key = `a${i}`;
            if (this.textures.exists(key)) {
                this.frames.push(key);
            }
        }

        if (this.frames.length === 0) {
            console.error(" No hay frames para regresar al cuarto");
            this.scene.start('Cuarto');
            return;
        }

        this.frameIndex = 0;
        this.showFrame(this.frames[0]);
        this.state = 'returning';
        this.animTime = 0;
    }

    playPsAnimation() {
        this.state = 'psAnimating';
        this.frames = [];
        for (let i = 1; i <= 16; i++) {
            const key = `ps${i}`;
            if (this.textures.exists(key)) {
                this.frames.push(key);
            } else {
                console.warn(`Imagen faltante: assets/ps${i}.png`);
            }
        }

        if (this.frames.length === 0) {
            console.error("No se encontraron imágenes para la animación ps.");
            this.scene.start('Sala');
            return;
        }

        this.frameIndex = 0;
        this.fps_ps = 24;
        this.psFrameDuration = 1000 / this.fps_ps;
        this.updatePsAnimation();
    }

    updatePsAnimation() {
        if (this.frameIndex >= this.frames.length) {
            this.state = 'idle';
            this.scene.start('Sala');
            return;
        }

        const key = this.frames[this.frameIndex];
        this.showFrame(key);

        this.frameIndex++;

        if (this.frameIndex < this.frames.length) {
            this.time.delayedCall(this.psFrameDuration, () => {
                this.updatePsAnimation();
            });
        } else {
            this.state = 'idle';
            this.scene.start('Sala');
        }
    }

    update(time, delta) {
        this.baseFps = this.registry.get('animSpeed') || 30;
        this.frameDuration = 1000 / this.baseFps;

        if (this.state === 'sustoSequence') {
            this.animTime += delta;
            if (this.animTime >= this.sustoFrameDuration) {
                this.frameIndex++;
                if (this.frameIndex < this.frames.length) {
                    this.showFrame(this.frames[this.frameIndex]);
                    this.animTime = 0;
                } else {
                    this.state = 'idle';
                    this.leftViewState = 'plinterna';
                }
            }
        }

        if (this.state === 'playing') {
            this.animTime += delta;
            if (this.animTime >= this.frameDuration) {
                this.frameIndex++;
                if (this.frameIndex < this.frames.length) {
                    this.showFrame(this.frames[this.frameIndex]);
                    this.animTime = 0;
                } else {
                    if (this.frames[this.frames.length - 1] === 'plinterna2') {
                        this.currentView = 'left';
                    } else if (this.frames[this.frames.length - 1] === 'plinterna4') {
                        this.currentView = 'center';
                    }
                    this.state = 'idle';
                }
            }
        }

        if (this.state === 'returning') {
            this.animTime += delta;
            if (this.animTime >= this.frameDuration) {
                this.frameIndex++;
                if (this.frameIndex < this.frames.length) {
                    this.showFrame(this.frames[this.frameIndex]);
                    this.animTime = 0;
                } else {
                    this.scene.start('Cuarto');
                }
            }
        }
    }
}