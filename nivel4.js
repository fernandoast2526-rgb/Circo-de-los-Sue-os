class Nivel4Scene extends Phaser.Scene {
    constructor() {
        super({ key: 'Nivel4Scene' });
    }

    preload() {
        this.load.image('baño', 'assets/baño.png');
        this.load.image('bañol', 'assets/bañol.png');
        this.load.image('bañol1', 'assets/bañol1.png');
        this.load.image('bañol2', 'assets/bañol2.png');
        this.load.image('bañol3', 'assets/bañol3.png');
        this.load.image('clown_1', 'assets/clown_1.png');
    }

    create() {
        const { width, height } = this.scale;

        // Fondo inicial
        this.fondo = this.add.image(width / 2, height / 2, 'baño')
            .setOrigin(0.5)
            .setDisplaySize(width, height);

        // Estado de la imagen bañol
        this.bañolVisible = false;
        this.bañolImage = null;
        this.clownImage = null;
        this.hasLeftClicked = false;

        // Evitar que el menú contextual del navegador aparezca
        this.input.mouse.disableContextMenu();

        // Temporizador: si no hay clic izquierdo en 10 segundos, aparece clown_1.png
        this.clownTimer = this.time.delayedCall(10000, () => {
            if (!this.hasLeftClicked && !this.clownImage) {
                this.clownImage = this.add.image(width / 2, height / 2, 'clown_1')
                    .setOrigin(0.5)
                    .setDisplaySize(width, height);
            }
        });

        // Escuchar clics
        this.input.on('pointerdown', (pointer) => {
            if (pointer.button === 0) {
                // Clic izquierdo
                this.hasLeftClicked = true;

                // Cancelar el temporizador si aún está activo
                if (this.clownTimer) {
                    this.clownTimer.remove();
                    this.clownTimer = null;
                }

                if (!this.bañolVisible) {
                    // Primera vez: mostrar bañol.png
                    if (this.bañolImage) this.bañolImage.destroy();
                    this.bañolImage = this.add.image(width / 2, height / 2, 'bañol')
                        .setOrigin(0.5)
                        .setDisplaySize(width, height);
                    this.bañolVisible = true;
                } else {
                    // Segunda vez: quitar bañol.png
                    if (this.bañolImage) {
                        this.bañolImage.destroy();
                        this.bañolImage = null;
                    }
                    this.bañolVisible = false;
                }
            } else if (pointer.button === 2) {
                // Clic derecho: reproducir animación y transicionar
                if (this.animating) return;

                this.animating = true;

                // Cancelar temporizador al iniciar la animación
                if (this.clownTimer) {
                    this.clownTimer.remove();
                    this.clownTimer = null;
                }

                // Ocultar fondo y bañol si están visibles
                if (this.fondo) this.fondo.setVisible(false);
                if (this.bañolImage) {
                    this.bañolImage.destroy();
                    this.bañolImage = null;
                }
                if (this.clownImage) {
                    this.clownImage.destroy();
                    this.clownImage = null;
                }

                // Mostrar primer frame
                let currentFrame = this.add.image(width / 2, height / 2, 'bañol1')
                    .setOrigin(0.5)
                    .setDisplaySize(width, height);

                // Secuencia de animación
                this.time.delayedCall(300, () => {
                    if (currentFrame) currentFrame.destroy();
                    currentFrame = this.add.image(width / 2, height / 2, 'bañol2')
                        .setOrigin(0.5)
                        .setDisplaySize(width, height);
                });

                this.time.delayedCall(600, () => {
                    if (currentFrame) currentFrame.destroy();
                    currentFrame = this.add.image(width / 2, height / 2, 'bañol3')
                        .setOrigin(0.5)
                        .setDisplaySize(width, height);
                });

                this.time.delayedCall(900, () => {
                    if (currentFrame) currentFrame.destroy();
                    this.scene.start('VentanaScene');
                });
            }
        });
    }
}