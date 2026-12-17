
/** 
 * Load the St. Thomas brand fonts: Avenir Next LT Pro Regular & Demi, and 
 * BodoniModa Regular & Semibold so that they can be used by a scene
 * @param {Phaser.Scene} scene - The scene which the fonts will be loaded for
 */
function preloadFonts(scene) {
    scene.load.font(
        'avenir_regular', 
        'assets/fonts/Avenir_Next_LT_Pro_Regular.otf',
        'opentype'
    );
    scene.load.font(
        'avenir_demi', 
        'assets/fonts/Avenir_Next_LT_Pro_Demi.otf', 
        'opentype'
    );
    scene.load.font(
        'bodoni_regular', 
        'assets/fonts/BodoniModa_9pt-Regular.ttf', 
        'truetype'
    );
    scene.load.font(
        'bodoni_semibold', 
        'assets/fonts/BodoniModa_9pt-SemiBold.ttf', 
        'truetype'
    );
}

/**
 * Load the trash images so that they can be displayed by the scene
 * @param {Phaser.Scene} scene - The scene which the images will be loaded for
 * @returns the list of keys by which the different trash types can be 
 * referenced
 */
function preloadTrash(scene) {
    let keys = [];
    let trash = import.meta.glob('../public/assets/trash/*.png');
    Object.entries(trash).forEach(([path]) => {
        let local = path.split('/').slice(2).join('/');
        let key = path.split('/').pop().replace('.png', '');
        scene.load.image(key, local);
        keys.push(key);
    });
    return keys;
}

/**
 * Load the bin images so that they can be displayed by the scene
 * @param {Phaser.Scene} scene - The scene which the images will be loaded for
 */
function preloadBins(scene) {
    let bins = import.meta.glob('../public/assets/bins/*.png');
    Object.entries(bins).forEach(([path]) => {
        let local = path.split('/').slice(2).join('/');
        let key = path.split('/').pop().replace('.png', '-bin');
        scene.load.image(key, local);
    });
}

/**
 * Load the sounds so that they can be played by the scene
 * @param {Phaser.Scene} scene - The scene which the sounds will be loaded for
 * @returns the list of keys by which the different sounds can be referenced
 */
function preloadSound(scene) {
    let keys = [];
    let sounds = import.meta.glob('../public/assets/sound/*.mp3');
    Object.entries(sounds).forEach(([path]) => {
        let local = path.split('/').slice(2).join('/');
        let key = path.split('/').pop().replace('.mp3', '');
        scene.load.audio(key, local);
        keys.push(key);
    });
    return keys;
}

export {preloadFonts, preloadTrash, preloadBins, preloadSound};