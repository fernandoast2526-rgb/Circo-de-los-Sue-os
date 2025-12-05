class Cuarto extends Phaser.Scene {
    constructor() {
        super({ key: 'Cuarto' });
    }

    preload() {
        this.load.image('cuarto', 'assets/cuarto.png');
        this.load.image('l1', 'assets/linterna1.png');
        this.load.image('l2', 'assets/linterna2.png');
        this.load.image('l3', 'assets/linterna3.png');
        this.load.image('l4', 'assets/linterna4.png');
        this.load.image('l5', 'assets/linterna5.png');
        this.load.image('l6', 'assets/linterna6.png');
        this.load.image('l7', 'assets/linterna7.png');

        this.load.image('p1', 'assets/p1.png');
        this.load.image('pp', 'assets/pp.png');

        for (let i = 1; i <= 20; i++) {
            this.load.image(`a${i}`, `assets/${i}a.png`);
        }

        for (let i = 1; i <= 30; i++) {
            this.load.image(`lin${i}`, `assets/lin${i}.png`);
        }

        for (let i = 1; i <= 5; i++) {
            this.load.image(`bed${i}`, `assets/${i.toString().padStart(2, '0')}.png`);
        }

        for (let i = 1; i <= 17; i++) {
            this.load.image(`payasus${i}`, `assets/payasus.${i}.png`);
        }

        // === Cargar audios ===
        this.load.audio('caminar', 'assets/sonidos/caminar.mp3');
        this.load.audio('linterna', 'assets/sonidos/linterna.mp3');
        this.load.audio('ambiente', 'assets/sonidos/ambiente.mp3');
        this.load.audio('pasospayaso', 'assets/sonidos/pasospayaso.mp3');
        this.load.audio('cajamusical', 'assets/sonidos/cajamusical.mp3');
        this.load.audio('respirar', 'assets/sonidos/respirar.mp3');
    }

    create() {
        const width = this.sys.game.config.width;
        const height = this.sys.game.config.height;

        const vieneDeSustoSala = this.registry.get('vieneDeSustoSala');
        if (vieneDeSustoSala) {
            this.registry.set('vieneDeSustoSala', false);

            this.viñetaBlanca = this.add.rectangle(0, 0, width, height, 0xffffff)
                .setOrigin(0, 0)
                .setAlpha(1)
                .setDepth(9999);

            this.tweens.add({
                targets: this.viñetaBlanca,
                alpha: 0,
                duration: 2000,
                ease: 'Linear',
                onComplete: () => {
                    this.viñetaBlanca.destroy();
                }
            });
        }

        this.cuarto = this.add.image(0, 0, 'cuarto').setOrigin(0);
        const scale = width * 1.2 / this.cuarto.width;
        this.cuarto.setScale(scale);

        this.scaleFactor = scale;
        this.width = width;
        this.height = height;
        this.scrollSpeed = 5;

        this.keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
        this.keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
        this.keyW = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
        this.keyS = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);

        this.overlay = this.add.image(width / 2, height / 2, 'l1').setDepth(200).setVisible(false);
        this.eyeOverlay = this.add.rectangle(0, 0, width, height, 0x000000).setOrigin(0).setAlpha(0).setDepth(300).setVisible(false);

        const returnCount = this.registry.get('returnCount') || 0;
        this.usePPMode = false;
        this.timerActive = false;
        this.closetDegraded = this.registry.get('closetDegraded') || false;
        this.closetInactivityTimer = null;

        this.fps_linterna = 50;
        this.fps_cama = 30;
        this.fps_closet = 60;
        this.fps_closet_regreso = 50;
        this.fps_susto_pasillo = 60;
        this.fps_payasus = 17;

        this.inactivityTimer = null;
        this.startInactivityTimer();

        const estadoPrevio = this.registry.get('cuarto_estado_previo');
        if (estadoPrevio) {
            this.currentView = estadoPrevio.currentView;
            this.isWActive = estadoPrevio.isWActive;
            this.previousState = estadoPrevio.previousState;
            this.state = 'idle';

            if (this.isWActive) {
                this.showFrame('l4');
            } else if (this.currentView === 'A') {
                this.showFrame('l3');
            } else if (this.currentView === 'D') {
                this.showFrame(this.usePPMode ? 'pp' : 'l7');
            } else {
                this.hideOverlay();
            }

            this.registry.set('cuarto_estado_previo', null);
        } else {
            this.state = 'idle';
            this.currentView = null;
            this.isWActive = false;
            this.previousState = null;
            this.hideOverlay();
        }

        if (this.registry.get('cameFromCloset')) {
            this.registry.set('cameFromCloset', false);
            this.reverseClosetAnimation();
        } else {
            const closetVisits = this.registry.get('closetVisits') || 0;
            if (closetVisits >= 2 && !this.closetDegraded) {
                this.startClosetInactivityTimer();
            }
        }

        if (returnCount >= 2) {
            console.log("Iniciando temporizador de 13 segundos...");
            this.timerActive = true;
            this.time.delayedCall(13000, () => {
                if (this.timerActive) {
                    this.usePPMode = true;
                    console.log("MODO PP ACTIVADO después de 13 segundos en Cuarto");
                    if (this.currentView === 'D') {
                        this.showFrame('pp');
                    }
                    this.startInactivityTimer();
                }
            }, [], this);
        } else {
            console.log("returnCount =", returnCount, "(<2)");
        }

        this.frameIndex = 0;
        this.frames = [];
        this.animTime = 0;
        this.centerDuration = 300;

        // === Sonidos ===
        this.sfxCaminar = this.sound.add('caminar');
        this.sfxLinterna = this.sound.add('linterna');
        this.sfxAmbiente = this.sound.add('ambiente', { loop: true, volume: 0.7 });

        // Sonidos ambientales aleatorios (15% volumen)
        this.sfxPasosPayaso = this.sound.add('pasospayaso', { volume: 0.10 });
        this.sfxCajaMusical = this.sound.add('cajamusical', { volume: 0.7 });

        // Sonido de respiración al entrar (60% volumen)
        this.sfxRespirar = this.sound.add('respirar', { volume: 0.2 });

        // === Reproducir ambiente ===
        this.sfxAmbiente.play();

        // Reproducir respiración una vez al entrar
        this.sfxRespirar.play();

        // Iniciar secuencia de sonidos ambientales: 5s → luego cada 20s
        this.startRandomAmbientSound();

        // === INTERACCIÓN CON EL MOUSE ===
        this.input.on('pointerdown', (pointer) => {
            this.startInactivityTimer();

            // Clic derecho → caminar.mp3 con 1s de retardo
            if (pointer.button === 2) {
                this.time.delayedCall(1000, () => {
                    if (this.sfxCaminar) {
                        this.sfxCaminar.play();
                    }
                });
            }

            const x = pointer.x;
            const y = pointer.y;
            const width = this.sys.game.config.width;
            const height = this.sys.game.config.height;
            const leftZone = width * 0.33;
            const rightZone = width * 0.66;
            const centerX = width / 2;
            const centerY = height / 2;
            const centerTolerance = width * 0.15;

            if (pointer.button === 2) {
                if (x < width * 0.4) {
                    this.goToCloset();
                    return;
                }
                if (x > width * 0.6) {
                    this.goToPasillo();
                }
            } else if (pointer.button === 0) {
                if (Math.abs(x - centerX) <= centerTolerance && Math.abs(y - centerY) <= centerTolerance) {
                    this.sfxLinterna.play();
                }

                if (x < leftZone) {
                    this.startTransition('A');
                } else if (x > rightZone) {
                    this.startTransition('D');
                } else {
                    if (y > centerY) {
                        this.playBedAnimation();
                    } else {
                        this.activateW();
                    }
                }
            }
        });

        this.input.keyboard.on('keydown', (event) => {
            this.startInactivityTimer();
        });

        this.input.mouse.disableContextMenu();
    }

    // 🔊 Sonidos ambientales aleatorios
    startRandomAmbientSound() {
        this.time.delayedCall(5000, () => {
            this.playRandomAmbientSound();
            this.ambientSoundTimer = this.time.addEvent({
                delay: 20000,
                callback: this.playRandomAmbientSound,
                callbackScope: this,
                loop: true
            });
        });
    }

    playRandomAmbientSound() {
        const rand = Math.random();
        if (rand < 0.5) {
            this.sfxPasosPayaso.play();
        } else {
            this.sfxCajaMusical.play();
        }
    }

    shutdown() {
        if (this.sfxAmbiente) {
            this.sfxAmbiente.stop();
        }
        if (this.ambientSoundTimer) {
            this.ambientSoundTimer.destroy();
        }
        // Nota: no detenemos sonidos puntuales (caminar, linterna, respirar, etc.)
    }

    // === Resto de métodos (sin cambios) ===
    goToPasillo() {
        if (this.inactivityTimer) {
            this.inactivityTimer.destroy();
            this.inactivityTimer = null;
        }

        if (this.usePPMode) {
            console.log("¡NO SE PUEDE IR AL PASILLO EN MODO PP!");
            return;
        }

        if (this.timerActive) {
            console.log("Temporizador cancelado: saliendo al Pasillo");
            this.timerActive = false;
        }

        this.registry.set('cuarto_estado_previo', {
            currentView: this.currentView,
            isWActive: this.isWActive,
            previousState: this.previousState
        });

        this.hideOverlay();
        this.frames = [];

        for (let i = 1; i <= 20; i++) {
            const key = `a${i}`;
            if (this.textures.exists(key)) {
                this.frames.push(key);
            } else {
                console.warn(`Imagen faltante: assets/${i}a.png`);
            }
        }

        if (this.frames.length === 0) {
            console.error("No hay frames de susto.");
            this.scene.start('Pasillo');
            return;
        }

        this.frameIndex = 0;
        this.showFrame(this.frames[0]);
        this.animTime = 0;
        this.state = 'clickRightAnim';
    }

    goToCloset() {
        let closetVisits = this.registry.get('closetVisits') || 0;
        closetVisits++;
        this.registry.set('closetVisits', closetVisits);

        if (this.closetInactivityTimer) {
            this.closetInactivityTimer.destroy();
            this.closetInactivityTimer = null;
        }

        this.registry.set('cuarto_estado_previo', {
            currentView: this.currentView,
            isWActive: this.isWActive,
            previousState: this.previousState
        });

        this.hideOverlay();
        this.frames = [];
        for (let i = 1; i <= 30; i++) {
            const key = `lin${i}`;
            if (this.textures.exists(key)) {
                this.frames.push(key);
            } else {
                console.warn(`Imagen faltante: assets/lin${i}.png`);
            }
        }

        if (this.frames.length === 0) {
            console.error("No hay frames para la animación del closet.");
            this.scene.start('Closet');
            return;
        }

        this.frameIndex = 0;
        this.showFrame(this.frames[0]);
        this.animTime = 0;
        this.state = 'closetAnim';
    }

    reverseClosetAnimation() {
        this.hideOverlay();
        this.frames = [];
        for (let i = 30; i >= 1; i--) {
            const key = `lin${i}`;
            if (this.textures.exists(key)) {
                this.frames.push(key);
            } else {
                console.warn(`Imagen faltante: assets/lin${i}.png`);
            }
        }

        if (this.frames.length === 0) {
            console.error("No hay frames para la animación inversa del closet.");
            return;
        }

        this.frameIndex = 0;
        this.showFrame(this.frames[0]);
        this.animTime = 0;
        this.state = 'reverseClosetAnim';
    }

    playD() {
        this.previousState = 'D';
        if (this.usePPMode) {
            this.showFrame('pp');
            this.state = 'idle';
            this.currentView = 'D';
            this.isWActive = false;

            this.time.delayedCall(4000, () => {
                if (this.currentView === 'D' && this.usePPMode) {
                    const rand = Math.random();
                    if (rand < 0.7) {
                        this.showFrame('l7');
                    } else {
                        this.showFrame('p1');
                    }
                }
            });
        } else {
            this.frames = ['l4', 'l5', 'l6', 'l7'];
            this.frameIndex = 0;
            this.showFrame(this.frames[0]);
            this.state = 'playing';
            this.currentView = 'D';
            this.isWActive = false;
            this.animTime = 0;
        }
    }

    reverseD() {
        if (this.usePPMode) {
            this.showFrame('pp');
            this.state = 'idle';
            this.currentView = 'D';
            this.isWActive = false;
        } else {
            this.frames = ['l7', 'l6', 'l5', 'l4'];
            this.frameIndex = 0;
            this.showFrame(this.frames[0]);
            this.state = 'reversing';
            this.animTime = 0;
        }
    }

    restorePreviousView() {
        if (this.previousState === 'A') {
            this.showFrame('l3');
            this.currentView = 'A';
        } else if (this.previousState === 'D') {
            this.showFrame(this.usePPMode ? 'pp' : 'l7');
            this.currentView = 'D';
        } else {
            this.hideOverlay();
            this.currentView = null;
        }
        this.isWActive = false;
    }

    startTransition(toView) {
        this.hideOverlay();
        if (this.currentView === toView && !this.isWActive) return;

        if (this.isWActive) {
            this.previousState = 'W';
            this.isWActive = false;
        }

        this.targetView = toView;

        if (this.currentView === 'W' || this.currentView === null) {
            if (toView === 'A') this.playA();
            else if (toView === 'D') this.playD();
        } else if (this.currentView === 'A' && toView === 'D') {
            this.reverseA();
        } else if (this.currentView === 'D' && toView === 'A') {
            this.reverseD();
        } else {
            if (toView === 'A') this.playA();
            else if (toView === 'D') this.playD();
        }
    }

    playBedAnimation() {
        this.hideOverlay();
        this.frames = [];
        for (let i = 1; i <= 5; i++) {
            const key = `bed${i}`;
            if (this.textures.exists(key)) {
                this.frames.push(key);
            } else {
                console.warn(`Imagen faltante: assets/${i.toString().padStart(2, '0')}.png`);
            }
        }

        if (this.frames.length === 0) {
            console.error("No hay frames para la animación de la cama.");
            return;
        }

        this.frameIndex = 0;
        this.showFrame(this.frames[0]);
        this.animTime = 0;
        this.state = 'bedAnim';
    }

    activateW() {
        this.hideOverlay();
        if (this.isWActive) {
            this.restorePreviousView();
        } else {
            if (this.currentView !== 'W') {
                this.previousState = this.currentView;
            }
            this.showFrame('l4');
            this.isWActive = true;
            this.currentView = 'W';
            this.state = 'idle';
        }
    }

    hideOverlay() {
        this.overlay.setVisible(false);
    }

    showFrame(key) {
        if (!this.textures.exists(key)) {
            console.warn(`Textura no encontrada: ${key}`);
            return;
        }
        this.overlay.setTexture(key);
        this.overlay.setVisible(true);

        const texture = this.textures.get(key);
        const img = texture.getSourceImage();
        if (!img) return;

        const imgWidth = img.width;
        const imgHeight = img.height;
        const scaleX = this.width / imgWidth;
        const scaleY = this.height / imgHeight;
        const scale = Math.max(scaleX, scaleY);
        this.overlay.setScale(scale);
    }

    playA() {
        this.previousState = 'A';
        this.frames = ['l4', 'l1', 'l2', 'l3'];
        this.frameIndex = 0;
        this.showFrame(this.frames[0]);
        this.state = 'playing';
        this.currentView = 'A';
        this.isWActive = false;
        this.animTime = 0;
    }

    reverseA() {
        this.frames = ['l3', 'l2', 'l1', 'l4'];
        this.frameIndex = 0;
        this.showFrame(this.frames[0]);
        this.state = 'reversing';
        this.animTime = 0;
    }

    startInactivityTimer() {
        if (this.inactivityTimer) {
            this.inactivityTimer.destroy();
        }

        const delay = this.usePPMode ? 4000 : 20000;

        this.inactivityTimer = this.time.addEvent({
            delay: delay,
            callback: () => {
                console.log(`¡${delay / 1000} segundos de inactividad! Reproduciendo animación de payasus...`);
                this.playPayasusAnimation();
            },
            callbackScope: this,
            loop: false
        });
    }

    playPayasusAnimation() {
        this.hideOverlay();
        this.frames = [];
        for (let i = 1; i <= 17; i++) {
            const key = `payasus${i}`;
            if (this.textures.exists(key)) {
                this.frames.push(key);
            } else {
                console.warn(`Imagen faltante: assets/payasus.${i}.png`);
            }
        }

        if (this.frames.length === 0) {
            console.error("No hay frames para la animación payasus.");
            return;
        }

        this.payasusImage = this.add.image(this.width / 2, this.height / 2, this.frames[0]).setDepth(300);
        const texture = this.textures.get(this.frames[0]);
        const img = texture.getSourceImage();
        if (img) {
            const scaleX = this.width / img.width;
            const scaleY = this.height / img.height;
            const scale = Math.max(scaleX, scaleY);
            this.payasusImage.setScale(scale);
        }

        this.frameIndex = 0;
        this.animTime = 0;
        this.state = 'payasusAnim';
    }

    startClosetInactivityTimer() {
        if (this.closetInactivityTimer) {
            this.closetInactivityTimer.destroy();
        }

        if (!this.closetDegraded) {
            this.closetInactivityTimer = this.time.addEvent({
                delay: 15000,
                callback: () => {
                    console.log("CLOSET DEGRADADO: 15 segundos sin visitar");
                    this.closetDegraded = true;
                    this.registry.set('closetDegraded', true);
                },
                callbackScope: this,
                loop: false
            });
        }
    }

    update(time, delta) {
        if (this.state === 'restarting') {
            return;
        }

        if (this.state === 'payasusAnim') {
            this.animTime += delta;
            const frameDuration = 1000 / this.fps_payasus;
            if (this.animTime >= frameDuration) {
                this.frameIndex++;
                if (this.frameIndex < this.frames.length) {
                    this.payasusImage.setTexture(this.frames[this.frameIndex]);
                    this.animTime = 0;
                } else {
                    this.payasusImage.destroy();

                    const width = this.sys.game.config.width;
                    const height = this.sys.game.config.height;
                    const viñeta = this.add.rectangle(0, 0, width, height, 0xffffff)
                        .setOrigin(0, 0)
                        .setAlpha(1)
                        .setDepth(9999);

                    this.tweens.add({
                        targets: viñeta,
                        alpha: 0,
                        duration: 2000,
                        ease: 'Linear',
                        onComplete: () => {
                            viñeta.destroy();
                            this.scene.restart();
                        }
                    });

                    this.state = 'restarting';
                }
            }
            return;
        }

        if (Phaser.Input.Keyboard.JustDown(this.keyS)) {
            if (this.sfxAmbiente) {
                this.sfxAmbiente.stop();
            }

            if (!this.eyeOverlay.visible) {
                this.eyeOverlay.setVisible(true).setAlpha(0);
                this.tweens.add({
                    targets: this.eyeOverlay,
                    alpha: 1,
                    duration: 3000,
                    ease: 'Linear',
                    onComplete: () => {
                        this.scene.start('Lobby');
                    }
                });
            }
        }

        let scrollX = this.cameras.main.scrollX;
        if (this.keyA.isDown) scrollX -= this.scrollSpeed;
        if (this.keyD.isDown) scrollX += this.scrollSpeed;
        const maxScrollX = Math.max(0, this.cuarto.width * this.scaleFactor - this.width);
        scrollX = Phaser.Math.Clamp(scrollX, 0, maxScrollX);
        this.cameras.main.setScroll(scrollX, 0);

        if (Phaser.Input.Keyboard.JustDown(this.keyW)) {
            this.activateW();
            return;
        }
        if (Phaser.Input.Keyboard.JustDown(this.keyA)) {
            this.startTransition('A');
        }
        if (Phaser.Input.Keyboard.JustDown(this.keyD)) {
            this.startTransition('D');
        }

        if (this.state === 'playing' || this.state === 'reversing') {
            this.animTime += delta;
            const frameDuration = 1000 / this.fps_linterna;
            if (this.animTime >= frameDuration) {
                this.frameIndex++;
                if (this.frameIndex < this.frames.length) {
                    this.showFrame(this.frames[this.frameIndex]);
                    this.animTime = 0;
                } else {
                    if (this.state === 'reversing') {
                        this.hideOverlay();
                        this.state = 'center';
                        this.animTime = 0;
                    } else {
                        this.state = 'idle';
                    }
                }
            }
        }

        if (this.state === 'center') {
            this.animTime += delta;
            if (this.animTime >= this.centerDuration) {
                if (this.targetView === 'A') this.playA();
                else if (this.targetView === 'D') this.playD();
            }
        }

        if (this.state === 'clickRightAnim') {
            this.animTime += delta;
            const frameDuration = 1000 / this.fps_susto_pasillo;
            if (this.animTime >= frameDuration) {
                this.frameIndex++;
                if (this.frameIndex < this.frames.length) {
                    this.showFrame(this.frames[this.frameIndex]);
                    this.animTime = 0;
                } else {
                    this.scene.start('Pasillo');
                }
            }
        }

        if (this.state === 'closetAnim') {
            this.animTime += delta;
            const frameDuration = 1000 / this.fps_closet;
            if (this.animTime >= frameDuration) {
                this.frameIndex++;
                if (this.frameIndex < this.frames.length) {
                    this.showFrame(this.frames[this.frameIndex]);
                    this.animTime = 0;
                } else {
                    this.scene.start('Closet');
                }
            }
        }

        if (this.state === 'reverseClosetAnim') {
            this.animTime += delta;
            const frameDuration = 1000 / this.fps_closet_regreso;
            if (this.animTime >= frameDuration) {
                this.frameIndex++;
                if (this.frameIndex < this.frames.length) {
                    this.showFrame(this.frames[this.frameIndex]);
                    this.animTime = 0;
                } else {
                    this.state = 'idle';
                    this.hideOverlay();
                    if (this.previousState === 'A') {
                        this.playA();
                    } else if (this.previousState === 'D') {
                        this.playD();
                    } else if (this.previousState === 'W') {
                        this.activateW();
                    } else {
                        this.hideOverlay();
                    }
                    const closetVisits = this.registry.get('closetVisits') || 0;
                    if (closetVisits >= 2 && !this.closetDegraded) {
                        this.startClosetInactivityTimer();
                    }
                    this.startInactivityTimer();
                }
            }
        }

        if (this.state === 'bedAnim') {
            this.animTime += delta;
            const frameDuration = 1000 / this.fps_cama;
            if (this.animTime >= frameDuration) {
                this.frameIndex++;
                if (this.frameIndex < this.frames.length) {
                    this.showFrame(this.frames[this.frameIndex]);
                    this.animTime = 0;
                } else {
                    this.state = 'idle';
                }
            }
        }
    }
}