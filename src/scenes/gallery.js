import Phaser from 'phaser';
import { colors } from '../colors.js'
import { Button } from '../button.js';
import { preloadTrash, preloadSound } from '../preloading.js';
import { trashInfo } from '../trashInfo.js';


class GalleryScene extends Phaser.Scene {

    constructor(key) {
        super(key);
        this.keys = [];
    }

    preload() {
        this.keys = preloadTrash(this);
        this.click = preloadSound(this)[0];
    }

    create() {
        let gallery = this;
        //console.log('Gallery trash images:', gallery.keys);
        
        const width = gallery.scale.width;
        const centerX = width / 2;
        const buttonSpacing = width / 4;

        const descriptionWidth = width * 0.85;
        const descriptionLeft = centerX - descriptionWidth / 2;

        gallery.itemImages = gallery.add.group();


        // Outline that moves to the selected item.
        gallery.selectionOutline = gallery.add.rectangle(
            0, 0, 150, 120
        );
        gallery.selectionOutline.setStrokeStyle(3, colors.mediumPurple0);
        gallery.selectionOutline.setVisible(false);

        // Background for the description area.
        gallery.add.rectangle(
            centerX, 690, descriptionWidth, 200, colors.coolGray10, 0.65)
            .setStrokeStyle(2, colors.black);
            
        // Selected item's name.
        gallery.itemNameText = gallery.add.text(
            descriptionLeft + 30, 610, 'Select an item', {
            fontFamily: 'avenir_regular',
            fontSize: '28px',
            color: Phaser.Display.Color.IntegerToColor(colors.black).rgba
        }
        );

        // Selected item's description.
        gallery.itemDescriptionText = gallery.add.text(
            descriptionLeft + 30, 655, 'Click an item to learn how to sort it.', {
            fontFamily: 'avenir_regular',
            fontSize: '22px',
            color: Phaser.Display.Color.IntegerToColor(colors.black).rgba,
            wordWrap: {
                width: descriptionWidth - 60
            }
        }
        );

        gallery.add.text(centerX, 80, 'TRASH GALLERY', {
            fontFamily: 'avenir_regular',
            fontSize: '48px',
            color: Phaser.Display.Color.IntegerToColor(colors.black).rgba
        }
        ).setOrigin(0.5);

        let trashButton = new Button(gallery, buttonSpacing * 0.5, 170, 'Trash');
        trashButton.on('pointerdown',
            function (pointer) {
                gallery.sound.play(gallery.click);
                gallery.showItems('trash');
            }
        );
        gallery.add.existing(trashButton);

        let recyclingButton = new Button(gallery, buttonSpacing * 1.5, 170, 'Recycling');
        recyclingButton.on('pointerdown',
            function (pointer) {
                gallery.sound.play(gallery.click);
                gallery.showItems('recycling');
            }
        );
        gallery.add.existing(recyclingButton);

        let organicsButton = new Button(gallery, buttonSpacing * 2.5, 170, 'Organics');
        organicsButton.on('pointerdown',
            function (pointer) {
                gallery.sound.play(gallery.click);
                gallery.showItems('organics');
            }
        );
        gallery.add.existing(organicsButton);

        let specialtyButton = new Button(gallery, buttonSpacing * 3.5, 170, 'Specialty');
        specialtyButton.on('pointerdown',
            function (pointer) {
                gallery.sound.play(gallery.click);
                gallery.showItems('specialty');
            }
        );
        gallery.add.existing(specialtyButton);

        let backButton = new Button(gallery, centerX, 840, 'BACK');
        backButton.on('pointerdown',
            function (pointer) {
                gallery.sound.play(gallery.click);
                gallery.scene.start('menu');
            }
        );
        gallery.add.existing(backButton);
    }

    showItems(category) {
        let gallery = this;

        const width = gallery.scale.width;
        const columns = 6;
        const xSpacing = width / columns;
        const ySpacing = 130;


        // Reset the previous selection when switching categories.
        gallery.selectionOutline.setVisible(false);
        gallery.itemNameText.setText('Select an item');
        gallery.itemDescriptionText.setText(
            'Click an item to learn how to sort it.'
        );

        // Remove and destroy the images from the previous category.
        gallery.itemImages.clear(true, true);

        // Find the image keys belonging to this category.
        let items = gallery.keys.filter(function (key) {
            return key.startsWith(category + '-');
        });

        // Display up to 6 items per row
        for (let i = 0; i < items.length; i++) {
            let column = i % columns;
            let row = Math.floor(i / columns);

            // Determine num items in current row
            let itemsInRow = Math.min(
                columns,
                items.length - row * columns
            );

            // Center current row
            let startX = (width - (itemsInRow - 1) * xSpacing) / 2;

            let x = startX + column * xSpacing;
            let y = 270 + row * ySpacing;

            let image = gallery.add.image(x, y, items[i]);

            // Fit inside a 150 × 130 area without stretching the image.
            let scale = Math.min(
                (xSpacing - 20) / image.width,
                (ySpacing - 10) / image.height
            );

            image.setScale(scale);
            image.setInteractive({ useHandCursor: true });

            image.on('pointerdown', function (pointer) {
                gallery.showDescription(image.texture.key);

                // Move the outline to the selected image.
                gallery.selectionOutline.setPosition(image.x, image.y);
                gallery.selectionOutline.setVisible(true);
            });

            gallery.itemImages.add(image);
        }
    }

    showDescription(key) {
        let gallery = this;

        let info = trashInfo[key];

        gallery.sound.play(gallery.click);

        gallery.itemNameText.setText(info.name);

        gallery.itemDescriptionText.setText(info.description);
    }
}

export { GalleryScene };