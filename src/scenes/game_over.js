import Phaser from 'phaser';
import { preloadFonts } from '../preloading.js';
import {Button} from '../button.js';

class GameOverScene extends Phaser.Scene {

    // Load fonts into the scene
    preload() {
        preloadFonts(this);
    }

    create() {

        let gameOver = this;

        // Save width and x coordinate of center
        const width = gameOver.scale.width;
        const centerX = width / 2;

        // If a new high score was set, save it to the cookie
        if(Number(getCookie("score")) > Number(getCookie("highScore"))){
            document.cookie = "highScore=" + Number(getCookie("score"));
        }
        
        // Add header text to the scene
        this.add.text(
            centerX, 
            200, 
            'Game Over!', {
            fontFamily: 'avenir_regular',
            fontSize: '64px',
            color: '#000000'
        }).setOrigin(0.5);

        // Add earned score below the header
        this.add.text(
            centerX, 
            270, 
            'Your Score: ' + getCookie("score"), {
            fontFamily: 'avenir_regular',
            fontSize: '32px',
            color: '#000000'
        }).setOrigin(0.5);

        // Add high score below the earned score
        this.add.text(
            centerX, 
            330, 
            'Your Personal Best: ' + getCookie("highScore"), {
            fontFamily: 'avenir_regular',
            fontSize: '32px',
            color: '#000000'
        }).setOrigin(0.5);
        
        // Create "PLAY AGAIN" button, set its behavior, and add it to the 
        // screen
        let playAgainButton = new Button(
            gameOver, 
            centerX, 
            450, 
            'PLAY AGAIN'
        );
        playAgainButton.on('pointerdown',
            function () {
                /**
                 * Switch to a fresh game scene
                 */
                gameOver.scene.start('game');
            }
        );
        gameOver.add.existing(playAgainButton);

        // Create "QUIT" button, set its behavior, and add it to the screen
        let quitButton = new Button(
            gameOver, 
            centerX, 
            550, 
            'QUIT'
        );
        quitButton.on('pointerdown',
            /**
             * Switch to the menu scene
             */
            function () {
                gameOver.scene.start('menu');
            }
        );
        gameOver.add.existing(quitButton);
    }
}

/**
 * Extracts the value from a cookie
 * @param {String} cname - The name of the cookie
 * @returns the value of a cookie as a String
 */
function getCookie(cname) {
    let name = cname + "=";
    let decodedCookie = decodeURIComponent(document.cookie);
    let ca = decodedCookie.split(';');
    for (let i = 0; i <ca.length; i++) {
        let c = ca[i];
        // Strip the whitespace from the beginning of the cookie segment
        while (c.charAt(0) == ' ') {
            c = c.substring(1);
        }
        if (c.indexOf(name) == 0) {
            return c.substring(name.length, c.length);
        }
    }
    return "";
}

export {GameOverScene};