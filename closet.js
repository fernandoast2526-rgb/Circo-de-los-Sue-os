class Closet extends Phaser.Scene {
    constructor() {
        super({ key: 'Closet' });
    }

    preload() {
        this.load.image('c', 'assets/c.png');
        this.load.image('c1', 'assets/c1.png');
        this.load.image('c2', 'assets/c2.png');
    }

    create() {
        const width = this.sys.game.config.width;
        const height = this.sys.game.config.height;

        // Crear una imagen que cubra todo el canvas
        this.overlay = this.add.image(width / 2, height / 2, 'c').setDepth(200);

        // Escalar la imagen para que quepa completamente (manteniendo proporción)
        this.scaleImageToFit(this.overlay, 'c');

        // Estado actual: 0 = c.png, 1 = estado activo (c1 o c2)
        this.currentImage = 0;

        // Verificar si el closet está degradado (desde Cuarto.js)
        this.closetDegraded = this.registry.get('closetDegraded') || false;

        // Manejar clics
        this.input.on('pointerdown', (pointer) => {
            if (pointer.button === 0) { // clic izquierdo: alternar imágenes
                if (this.currentImage === 0) {
                    // Si está degradado, usar c2; si no, usar c1
                    const textureKey = this.closetDegraded ? 'c2' : 'c1';
                    this.overlay.setTexture(textureKey);
                    this.scaleImageToFit(this.overlay, textureKey);
                    this.currentImage = 1;
                } else {
                    // Volver a c.png
                    this.overlay.setTexture('c');
                    this.scaleImageToFit(this.overlay, 'c');
                    this.currentImage = 0;
                }
            } else if (pointer.button === 2) { // clic derecho: regresar al Cuarto
                this.scene.start('Cuarto');
                this.scene.get('Cuarto').registry.set('cameFromCloset', true);
            }
        });

        this.input.mouse.disableContextMenu();
    }

    // Función auxiliar: escalar una imagen para que quepa completamente en el canvas
    scaleImageToFit(image, key) {
        const texture = this.textures.get(key);
        const img = texture.getSourceImage();
        if (!img) return;

        const imgWidth = img.width;
        const imgHeight = img.height;
        const canvasWidth = this.sys.game.config.width;
        const canvasHeight = this.sys.game.config.height;

        // Calcular escala para que la imagen quepa completamente
        const scaleX = canvasWidth / imgWidth;
        const scaleY = canvasHeight / imgHeight;
        const scale = Math.min(scaleX, scaleY); // Ajusta para que toda la imagen sea visible

        // Aplicar escala
        image.setScale(scale);

        // Centrar la imagen
        image.x = canvasWidth / 2;
        image.y = canvasHeight / 2;
    }
}