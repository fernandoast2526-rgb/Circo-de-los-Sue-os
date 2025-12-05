class Sala extends Phaser.Scene {
    constructor() {
        super({ key: 'Sala' });
    }

    preload() {
        // Animación izquierda: sr1, sr2, sr3
        this.load.image('sr1', 'assets/sr1.png');
        this.load.image('sr2', 'assets/sr2.png');
        this.load.image('sr3', 'assets/sr3.png');

        // Imagen base
        this.load.image('s1', 'assets/s1.png');
        this.load.image('s2', 'assets/s2.png');
        this.load.image('s3', 'assets/s3.png');
        this.load.image('s4', 'assets/s4.png');
        this.load.image('s5', 'assets/s5.png');

        // Imágenes de reemplazo con 50% de probabilidad
        this.load.image('sp', 'assets/sp.png');
        this.load.image('sp1', 'assets/sp1.png');

        // Animación clic derecho izquierdo: s6 a s27
        for (let i = 6; i <= 27; i++) {
            this.load.image(`s${i}`, `assets/s${i}.png`);
        }

        // Imágenes de cierre
        this.load.image('CIERRE T1', 'assets/CIERRE T1.jpg');
        for (let i = 2; i <= 8; i++) {
            this.load.image(`CIERRE T${i}`, `assets/CIERRE T${i}.jpg`);
        }

        // Animación de susto: payasus.1.png a payasus.17.png
        for (let i = 1; i <= 17; i++) {
            this.load.image(`payasus${i}`, `assets/payasus.${i}.png`);
        }

        // Cargar animación ps1 a ps16 (para regresar al Pasillo)
        for (let i = 1; i <= 16; i++) {
            this.load.image(`ps${i}`, `assets/ps${i}.png`);
        }

        // 🔊 Cargar nuevos audios
        this.load.audio('screamer', 'assets/sonidos/screamer.mp3');
        this.load.audio('tini', 'assets/sonidos/tini.mp3');
    }

    create() {
        const width = this.sys.game.config.width;
        const height = this.sys.game.config.height;

        this.background = this.add.image(width / 2, height / 2, 's1').setOrigin(0.5);
        this.scaleToCover(this.background, 's1');

        this.animating = false;
        this.centerX = width / 2;
        this.sustoActivo = false;
        this.enCierreT1 = false;
        this.sustoTimer = null;

        // 🔊 Crear instancias de sonido
        this.sfxScreamer = this.sound.add('screamer', { volume: 0.6 });
        this.sfxTini = this.sound.add('tini', { volume: 0.6 });

        // Configuración de FPS
        this.fps_animacion_derecha = 18;
        this.fps_animacion_izquierda = 18;
        this.fps_cierre = 18;
        this.fps_susto = 24;
        this.fps_ps = 24;

        if (this.registry.get('sala_susto_activo')) {
            this.background.setTexture('sp1');
            this.scaleToCover(this.background, 'sp1');
            this.sustoActivo = true;
            this.startSustoTimer();
        }

        this.input.on('pointerdown', (pointer) => {
            if (this.animating) return;

            const x = pointer.x;

            if (pointer.button === 0) { // Clic izquierdo
                if (this.enCierreT1) {
                    const frames = [];
                    for (let i = 2; i <= 8; i++) {
                        frames.push(`CIERRE T${i}`);
                    }
                    this.playAnimation(frames, () => {
                        this.enCierreT1 = false;
                    }, this.fps_cierre);
                    return;
                }

                if (x < this.centerX) {
                    this.playAnimation(['sr1', 'sr2', 'sr3'], () => {
                        this.background.setTexture('s1');
                        this.scaleToCover(this.background, 's1');
                    }, this.fps_animacion_izquierda);
                } else {
                    this.playAnimationDerecha();
                }
            } else if (pointer.button === 2) { // Clic derecho
                if (this.enCierreT1) {
                    const frames = [];
                    for (let i = 27; i >= 6; i--) {
                        frames.push(`s${i}`);
                    }
                    frames.push('s1');
                    this.playAnimation(frames, () => {
                        this.enCierreT1 = false;
                    }, this.fps_cierre);
                    return;
                }

                if (x < this.centerX) {
                    const frames = [];
                    for (let i = 6; i <= 27; i++) {
                        frames.push(`s${i}`);
                    }
                    this.playAnimation(frames, () => {
                        this.background.setTexture('CIERRE T1');
                        this.scaleToCover(this.background, 'CIERRE T1');
                        this.enCierreT1 = true;
                    }, this.fps_cierre);
                } else {
                    this.playPsAnimationToPasillo();
                }
            }
        });

        this.input.mouse.disableContextMenu();
    }

    playAnimationDerecha() {
        this.animating = true;
        const frames = ['s1', 's2', 's3', 's4', 's5'];
        this.frameIndex = 0;
        this.frames = frames;
        this.fps = this.fps_animacion_derecha;
        this.frameDuration = 1000 / this.fps;

        this.updateAnimationFrameDerecha();
    }

    updateAnimationFrameDerecha() {
        if (this.frameIndex >= this.frames.length) {
            this.animating = false;
            if (!this.sustoActivo && Math.random() < 0.5) {
                this.sustoActivo = true;
                this.registry.set('sala_susto_activo', true);
                this.background.setTexture('sp1');
                this.scaleToCover(this.background, 'sp1');
                this.startSustoTimer();
            }
            return;
        }

        const key = this.frames[this.frameIndex];
        this.background.setTexture(key);
        this.scaleToCover(this.background, key);

        this.frameIndex++;

        if (this.frameIndex < this.frames.length) {
            this.time.delayedCall(this.frameDuration, () => {
                this.updateAnimationFrameDerecha();
            });
        } else {
            this.animating = false;
            if (!this.sustoActivo && Math.random() < 0.5) {
                this.sustoActivo = true;
                this.registry.set('sala_susto_activo', true);
                this.background.setTexture('sp1');
                this.scaleToCover(this.background, 'sp1');
                this.startSustoTimer();
            }
        }
    }

    playAnimation(frameSequence, onComplete = null, fps = 18) {
        this.animating = true;
        this.frameIndex = 0;
        this.frames = frameSequence;
        this.fps = fps;
        this.frameDuration = 1000 / this.fps;

        this.updateGenericAnimation(onComplete);
    }

    updateGenericAnimation(onComplete) {
        if (this.frameIndex >= this.frames.length) {
            this.animating = false;
            if (onComplete) onComplete();
            return;
        }

        const key = this.frames[this.frameIndex];
        this.background.setTexture(key);
        this.scaleToCover(this.background, key);

        this.frameIndex++;

        if (this.frameIndex < this.frames.length) {
            this.time.delayedCall(this.frameDuration, () => {
                this.updateGenericAnimation(onComplete);
            });
        } else {
            this.animating = false;
            if (onComplete) onComplete();
        }
    }

    startSustoTimer() {
        this.stopSustoTimer();
        this.sustoTimer = this.time.delayedCall(1000, () => {
            this.ejecutarAnimacionSusto();
        });
    }

    stopSustoTimer() {
        if (this.sustoTimer) {
            this.sustoTimer.remove();
            this.sustoTimer = null;
        }
    }

    ejecutarAnimacionSusto() {
        // 🔊 ¡REPRODUCIR SCREAMER AL INICIAR LA ANIMACIÓN DE SUSTO!
        this.sfxScreamer.play();

        this.animating = true;
        const frames = [];
        for (let i = 1; i <= 17; i++) {
            frames.push(`payasus${i}`);
        }
        this.frameIndex = 0;
        this.frames = frames;
        this.fps = this.fps_susto;
        this.frameDuration = 1000 / this.fps;

        this.updateAnimacionSusto();
    }

    updateAnimacionSusto() {
        if (this.frameIndex >= this.frames.length) {
            this.animating = false;
            this.iniciarTransicionAblancoYCuarto();
            return;
        }

        const key = this.frames[this.frameIndex];
        this.background.setTexture(key);
        this.scaleToCover(this.background, key);

        this.frameIndex++;

        if (this.frameIndex < this.frames.length) {
            this.time.delayedCall(this.frameDuration, () => {
                this.updateAnimacionSusto();
            });
        } else {
            this.animating = false;
            this.iniciarTransicionAblancoYCuarto();
        }
    }

    iniciarTransicionAblancoYCuarto() {
        const width = this.sys.game.config.width;
        const height = this.sys.game.config.height;

        // 🔊 ¡REPRODUCIR TINI AL MOSTRAR LA VIÑETA BLANCA!
        this.sfxTini.play();

        const overlay = this.add.rectangle(0, 0, width, height, 0xffffff).setOrigin(0, 0).setAlpha(1);
        this.registry.set('vieneDeSustoSala', true);
        this.scene.start('Cuarto');
    }

    playPsAnimationToPasillo() {
        this.stopSustoTimer();
        this.registry.set('sala_susto_activo', false);

        this.animating = true;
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
            console.error("No hay frames para la animación ps.");
            this.scene.start('Pasillo');
            return;
        }

        this.frameIndex = 0;
        this.fps = this.fps_ps;
        this.frameDuration = 1000 / this.fps;
        this.updatePsAnimationToPasillo();
    }

    updatePsAnimationToPasillo() {
        if (this.frameIndex >= this.frames.length) {
            this.animating = false;
            this.scene.start('Pasillo');
            return;
        }

        const key = this.frames[this.frameIndex];
        this.background.setTexture(key);
        this.scaleToCover(this.background, key);

        this.frameIndex++;

        if (this.frameIndex < this.frames.length) {
            this.time.delayedCall(this.frameDuration, () => {
                this.updatePsAnimationToPasillo();
            });
        } else {
            this.animating = false;
            this.scene.start('Pasillo');
        }
    }

    scaleToCover(image, key) {
        const texture = this.textures.get(key);
        if (!texture) {
            console.error(`Textura no encontrada: ${key}`);
            return;
        }

        const img = texture.getSourceImage();
        if (!img) return;

        const canvasWidth = this.sys.game.config.width;
        const canvasHeight = this.sys.game.config.height;
        const imgWidth = img.width;
        const imgHeight = img.height;

        const scaleX = canvasWidth / imgWidth;
        const scaleY = canvasHeight / imgHeight;
        const scale = Math.max(scaleX, scaleY);

        image.setScale(scale);
        image.setPosition(canvasWidth / 2, canvasHeight / 2);
    }
}