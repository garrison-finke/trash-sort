import Phaser from "phaser";
import { Button } from "../button.js";
import { preloadSound } from "../preloading.js";
import { colors } from "../colors.js";

class HowToPlayScene extends Phaser.Scene {

  // Load click sound into the scene
  preload() {
      this.click = preloadSound(this)[0];
  }

  create() {

        let howToPlay = this;

        // Save width and x coordinate of center
        const width = howToPlay.scale.width;
        const centerX = width / 2;

        // Set background color of scene
        document.body.style.backgroundColor = Phaser.Display.Color
            .IntegerToColor(colors.mediumPurple40).rgba;

        // Add scene header
        howToPlay.add.text(centerX, 150, "HOW TO PLAY", {
            fontFamily: "avenir_demi",
            fontSize: "48px",
            color: "#510c76"
        }).setOrigin(0.5);

        // Add instructions
        let instructions = [
            "You can drag each item into the correct bin with your mouse.",
            "You can also hold A to move left, hold D to move right, and tap Space to drop fast.",
            "Each correct sort earns 100 points.",
            "You start with 3 lives. You lose one if you use the wrong bin or let an item fall off the screen.",
        ].join("\n\n");
        howToPlay.add.text(centerX, 365, instructions, {
            fontFamily: "avenir_regular",
            fontSize: "28px",
            color: "#000000",
            align: "center",
            wordWrap: { width: 650 }
        }).setOrigin(0.5);

        // Create play button, set its behavior, and add it to the scene
        let playButton = new Button(howToPlay, centerX, 650, "PLAY");
        playButton.on("pointerdown", 
            /**
             * Play sound, save the selection, and switch to game scene
             */
            function () {
                howToPlay.sound.play(howToPlay.click);
                
                // Start the regular level even if a building was selected 
                // earlier.
                howToPlay.registry.set("selectedLevel", "regular"); 

                howToPlay.scene.start("game");
            }
        );
        howToPlay.add.existing(playButton);

        // Create back button, set its behavior, and add it to the scene
        let backButton = new Button(howToPlay, centerX, 755, "BACK");
        backButton.on("pointerdown", 
            /**
             * Play sound and switch to the menu screen
             */
            function () {
                howToPlay.sound.play(howToPlay.click);
                howToPlay.scene.start("menu");
            }
        );
        howToPlay.add.existing(backButton);
        }
    }

    export { HowToPlayScene };
