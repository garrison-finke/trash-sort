import Phaser from 'phaser';
import {preloadFonts, preloadSound} from '../preloading.js';
import {colors} from '../colors.js';
import {Button} from '../button.js';

class MenuScene extends Phaser.Scene {

    // Load fonts, logo, and click sound into the scene
    preload() {
        preloadFonts(this);
        this.load.image('logo', import.meta.env.BASE_URL + 'assets/logo.png');
        this.click = preloadSound(this)[0];
    }
    
    create() {

        let menu = this;

        // Save width and height
        const width = menu.scale.width;
        const height = menu.scale.height;

        // Save x and y coordinate of center
        const centerX = width / 2;
        const centerY = height / 2;

        // Set background color of scene
        document.body.style.backgroundColor = Phaser.Display.Color
            .IntegerToColor(colors.mediumPurple40).rgba;
        document.body.style.backgroundImage = 'none'; 

        // Add Trash Sort logo to scene
        const logo = menu.add.image(centerX, centerY - 150, 'logo');
        const logoscale = Math.min(600 / logo.width, 220 / logo.height);
        logo.setScale(logoscale);

        // Create "HOW TO PLAY" button, set its behavior, and add it to the 
        // scene
        let howToPlayButton = new Button(
            menu, 
            centerX, 
            centerY, 
            'HOW TO PLAY'
        );
        howToPlayButton.on('pointerdown', 
            /**
             * Play sound and switch to corresponding scene when button is 
             * clicked
             */
            function() {
                menu.sound.play(menu.click);
                menu.scene.start('how_to_play');
            }
        );
        menu.add.existing(howToPlayButton);

        // Create "LOCATION SELECT" button, set its behavior, and add it to the 
        // scene
        let levelSelectButton = new Button(
            menu, 
            centerX, 
            centerY + 100, 
            'LOCATION SELECT'
        );
        levelSelectButton.on('pointerdown',
            /**
             * Play sound and switch to corresponding scene when button is 
             * clicked
             */
            function () {
                menu.sound.play(menu.click);
                menu.scene.start('level_select');
            }
        );
        menu.add.existing(levelSelectButton);

        // Create "TRASH GALLERY" button, set its behavior, and add it to the 
        // scene
        let trashGalleryButton = new Button(
            menu, 
            centerX, 
            centerY + 200, 
            'TRASH GALLERY'
        );
        trashGalleryButton.on('pointerdown', 
            /**
             * Play sound and switch to corresponding scene when button is 
             * clicked
             */
            function () {
                menu.sound.play(menu.click);
                menu.scene.start('gallery');
            }
        );
        menu.add.existing(trashGalleryButton);
    }   
}

export {MenuScene};