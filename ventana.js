class VentanaScene extends Phaser.Scene {
    constructor() {
        super({ key: 'VentanaScene' });
    }

    preload() {
        this.load.image('ventana', 'assets/ventana.png');
        this.load.image('ventanal3', 'assets/ventanal3.png');
        this.load.image('clown2', 'assets/clown2.png');
    }

    create() {
        const { width, height } = this.scale;

        this.currentImage = null;
        this.mostrandoVentana = false;
        this.hasClicked = false;

        // Temporizador para clown2.png (10 segundos)
        this.clownTimer = this.time.delayedCall(10000, () => {
            if (!this.hasClicked) {
                if (this.currentImage) {
                    this.currentImage.destroy();
                }
                this.currentImage = this.add.image(width / 2, height / 2, 'clown2')
                    .setOrigin(0.5)
                    .setDisplaySize(width, height);
            }
        });

        // Evitar menú contextual
        this.input.mouse.disableContextMenu();

        // Escuchar clics
        this.input.on('pointerdown', (pointer) => {
            // Registrar que hubo interacción
            this.hasClicked = true;

            // Cancelar el temporizador si aún no se ha ejecutado
            if (this.clownTimer) {
                this.clownTimer.remove();
                this.clownTimer = null;
            }

            if (pointer.button === 0) {
                // Clic izquierdo
                if (this.currentImage) {
                    this.currentImage.destroy();
                }

                if (!this.mostrandoVentana) {
                    this.currentImage = this.add.image(width / 2, height / 2, 'ventana')
                        .setOrigin(0.5)
                        .setDisplaySize(width, height);
                    this.mostrandoVentana = true;
                } else {
                    this.currentImage = this.add.image(width / 2, height / 2, 'ventanal3')
                        .setOrigin(0.5)
                        .setDisplaySize(width, height);
                    this.mostrandoVentana = false;
                }
            } else if (pointer.button === 2) {
                // Clic derecho: regresar a nivel4
                this.scene.start('Nivel4Scene');
            }
        });
    }
}