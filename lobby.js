class Lobby extends Phaser.Scene {
    constructor() {
        super({ key: 'Lobby' });
    }

    preload() {
        this.load.image('lobby', 'assets/lobby.png');
        this.load.image('chico', 'assets/chico.png');
        this.load.image('cortina', 'assets/cortina.png');
    }

    create() {
        const width = this.sys.game.config.width;
        const height = this.sys.game.config.height;

        // Fondo (lobby)
        const lobbyImage = this.add.image(0, 0, 'lobby').setOrigin(0, 0);
        const imgWidth = lobbyImage.width;
        const imgHeight = lobbyImage.height;
        const scaleX = width / imgWidth;
        const scaleY = height / imgHeight;
        const scale = Math.min(scaleX, scaleY);
        const finalWidth = imgWidth * scale;
        const finalHeight = imgHeight * scale;
        const offsetX = (width - finalWidth) / 2;
        const offsetY = (height - finalHeight) / 2;
        lobbyImage.setScale(scale).setPosition(offsetX, offsetY).setOrigin(0, 0);

        // Jugador
        this.player = this.add.image(width / 2, height / 2, 'chico').setOrigin(0.5);
        this.moveSpeed = 3;

        // Cortina 1: Cuarto (izquierda, abajo)
        const cortina1X = width * 0.2;
        const cortina1Y = height - 120;
        this.cortina1 = this.add.image(cortina1X, cortina1Y, 'cortina').setOrigin(0.5);
        this.cortina1.setScale(0.8);

        // Cortina 2: Nivel2 (derecha, abajo)
        const cortina2X = width * 0.8;
        const cortina2Y = height - 120;
        this.cortina2 = this.add.image(cortina2X, cortina2Y, 'cortina').setOrigin(0.5);
        this.cortina2.setScale(0.8);

        // Cortina 3: Pantalla (superior izquierda)
        const cortina3X = width * 0.3;
        const cortina3Y = height * 0.3;
        this.cortina3 = this.add.image(cortina3X, cortina3Y, 'cortina').setOrigin(0.5);
        this.cortina3.setScale(0.6);

        // Cortina 4: Pantalla (superior derecha)
        const cortina4X = width * 0.7;
        const cortina4Y = height * 0.3;
        this.cortina4 = this.add.image(cortina4X, cortina4Y, 'cortina').setOrigin(0.5);
        this.cortina4.setScale(0.6);

        // Cortina 5: Nivel4 (centro superior)
        const cortina5X = width * 0.5;
        const cortina5Y = height * 0.2;
        this.cortina5 = this.add.image(cortina5X, cortina5Y, 'cortina').setOrigin(0.5);
        this.cortina5.setScale(0.7);

        // Controles
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
        this.keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
        this.keyW = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
        this.keyS = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);

        // Bandera anti-transición múltiple
        this.transitionStarted = false;
    }

    update() {
        const player = this.player;
        let newX = player.x;
        let newY = player.y;

        // Movimiento
        if (this.keyW.isDown || this.cursors.up.isDown) newY -= this.moveSpeed;
        if (this.keyS.isDown || this.cursors.down.isDown) newY += this.moveSpeed;
        if (this.keyA.isDown || this.cursors.left.isDown) newX -= this.moveSpeed;
        if (this.keyD.isDown || this.cursors.right.isDown) newX += this.moveSpeed;

        // Límites del canvas
        newX = Phaser.Math.Clamp(newX, 0, this.sys.game.config.width);
        newY = Phaser.Math.Clamp(newY, 0, this.sys.game.config.height);
        player.setPosition(newX, newY);

        // Solo si no hay transición en curso
        if (this.transitionStarted) return;

        // Colisión con cortina 1 → Cuarto
        if (Phaser.Geom.Intersects.RectangleToRectangle(
            player.getBounds(),
            this.cortina1.getBounds()
        )) {
            this.transitionStarted = true;
            this.scene.start('Cuarto');
            return;
        }

        // Colisión con cortina 2 → Nivel2
        if (Phaser.Geom.Intersects.RectangleToRectangle(
            player.getBounds(),
            this.cortina2.getBounds()
        )) {
            this.transitionStarted = true;
            this.scene.start('Nivel2');
            return;
        }

        // Colisión con cortina 3 → Pantalla
        if (Phaser.Geom.Intersects.RectangleToRectangle(
            player.getBounds(),
            this.cortina3.getBounds()
        )) {
            this.transitionStarted = true;
            this.scene.start('pantalla'); // ← CORREGIDO
            return;
        }

        // Colisión con cortina 4 → Pantalla
        if (Phaser.Geom.Intersects.RectangleToRectangle(
            player.getBounds(),
            this.cortina4.getBounds()
        )) {
            this.transitionStarted = true;
            this.scene.start('pantalla'); // ← CORREGIDO
            return;
        }

        // Colisión con cortina 5 → Nivel4
        if (Phaser.Geom.Intersects.RectangleToRectangle(
            player.getBounds(),
            this.cortina5.getBounds()
        )) {
            this.transitionStarted = true;
            this.scene.start('Nivel4Scene'); // ← CORRECTO (clave definida como 'Nivel4Scene')
            return;
        }
    }
}