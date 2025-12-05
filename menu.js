class Menu extends Phaser.Scene {
    constructor() {
        super({ key: "Menu" });
    }

    preload() {
        this.load.image("fondo", "assets/fondo_menu.jpg");
        this.load.image("jugar", "assets/jugar.jpg");
    }

    create() {
        const { width, height } = this.scale;

        // Fondo que cubre toda la pantalla
        const fondo = this.add.image(width / 2, height / 2, "fondo")
            .setOrigin(0.5)
            .setDisplaySize(width, height); // Ajusta al tamaño exacto del canvas

        // Botón Jugar
        const botonJugar = this.add.image(width * 0.5, height * 0.75, "jugar")
            .setScale(0.6)
            .setInteractive();

        botonJugar.on("pointerdown", () => {
            this.scene.start("Lobby");
        });
    }
}