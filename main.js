const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    backgroundColor: '#000',
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 500 },
            debug: false
        }
    },
    scene: [
        Menu,
        Lobby,
        Cuarto,
        Pasillo,
        Closet,
        Sala,
        Nivel2,
        CocinaScene,      
        PantallaScene,   
        PasiScene,
        Nivel4Scene,    
        VentanaScene   
    ],
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    callbacks: {
        postBoot: function (game) {
            game.registry.set('animSpeed', 120);
        }
    }
};

const game = new Phaser.Game(config);