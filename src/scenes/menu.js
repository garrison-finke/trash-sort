import Phaser from 'phaser';
import {preloadFonts, preloadSound} from '../preloading.js';
import {colors} from '../colors.js';
import {Button} from '../button.js';

class MenuScene extends Phaser.Scene {

    preload() {
        preloadFonts(this);
        this.load.image('logo', import.meta.env.BASE_URL + 'assets/logo.png');
        this.click = preloadSound(this)[0];
    }
    
    create() {
        let menu = this;

        const width = menu.scale.width;
        const height = menu.scale.height;

        const centerX = width / 2;
        const centerY = height / 2;

        document.body.style.backgroundColor = Phaser.Display.Color.IntegerToColor(colors.emeraldGreen40).rgba;
        document.body.style.backgroundImage = 'none'; 

        const logo = menu.add.image(centerX, centerY - 150, 'logo');
        const logoscale = Math.min(600 / logo.width, 220 / logo.height);
        logo.setScale(logoscale);


        let howToPlayButton = new Button(menu, centerX, centerY, 'HOW TO PLAY');
        howToPlayButton.on('pointerdown', function() {
            menu.sound.play(menu.click);
            menu.scene.start('how_to_play');
        });
        menu.add.existing(howToPlayButton);

        let levelSelectButton = new Button(menu, centerX, centerY + 100, 'LOCATION SELECT');
        levelSelectButton.on('pointerdown',
            function (pointer) {
                menu.sound.play(menu.click);
                menu.scene.start('level_select');
            }
        );
        menu.add.existing(levelSelectButton);

        let trashGalleryButton = new Button(menu, centerX, centerY + 200, 'TRASH GALLERY');
        trashGalleryButton.on('pointerdown', 
            function (pointer) {
                menu.sound.play(menu.click);
                menu.scene.start('gallery');
            }
        );
        menu.add.existing(trashGalleryButton);
        
    }   
}

export {MenuScene};