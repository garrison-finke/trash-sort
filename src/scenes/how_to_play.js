import Phaser from "phaser";
import { Button } from "../button.js";
import { preloadSound } from "../preloading.js";

class HowToPlayScene extends Phaser.Scene {
  preload() {
    this.click = preloadSound(this)[0];
  }

  create() {
    let howToPlay = this;

    howToPlay.add
      .text(450, 150, "HOW TO PLAY", {
        fontFamily: "avenir_demi",
        fontSize: "48px",
        color: "#510c76",
      })
      .setOrigin(0.5);

    let instructions = [
      "You can drag each item into the correct bin with your mouse.",
      "You can also hold A to move left, hold D to move right, and tap Space to drop fast.",
      "Each correct sort earns 100 points.",
      "You start with 3 lives. You lose one if you use the wrong bin or let an item fall off the screen.",
    ].join("\n\n");

    howToPlay.add
      .text(450, 365, instructions, {
        fontFamily: "avenir_regular",
        fontSize: "28px",
        color: "#000000",
        align: "center",
        wordWrap: { width: 650 },
      })
      .setOrigin(0.5);

    let playButton = new Button(howToPlay, 450, 650, "PLAY");
    playButton.on("pointerdown", function () {
      howToPlay.sound.play(howToPlay.click);

      // Start the regular level even if a building was selected earlier.
      howToPlay.registry.set("selectedLevel", "regular");
      howToPlay.scene.start("game");
    });
    howToPlay.add.existing(playButton);

    let backButton = new Button(howToPlay, 450, 755, "BACK");
    backButton.on("pointerdown", function () {
      howToPlay.sound.play(howToPlay.click);
      howToPlay.scene.start("menu");
    });
    howToPlay.add.existing(backButton);
  }
}

export { HowToPlayScene };
