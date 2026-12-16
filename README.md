# Trash Sort

Trash Sort is a browser game developed for the Office of Sustainability at the University of St. Thomas as a CISC 480 Senior Capstone project. It helps students practice sorting everyday campus waste into recycling, organics, specialty waste, and trash.

## Play online

[Play Trash Sort on GitHub Pages](https://garrison-finke.github.io/trash-sort/). Open the link in a browser to play without installing anything. You can also access the game link from [the capstone gallery website](https://ericaganske.github.io/capstoneGameGallery/index.html)

- **How to Play** explains the controls and starts a general round.
- **Location Select** lets you use the full item pool in General or practice with items you might find in Anderson Student Center, Schoenecker Hall North, or Schoenecker Center.
- **Trash Gallery** lets you browse items by waste category and click an item to read about how to dispose of it.

### Controls and scoring

| Input | Action |
| --- | --- |
| Mouse | Drag a falling item into a bin |
| **A** / **D** | Move the item left or right |
| **Space** | Drop the item faster |

Each correct sort earns 100 points. You start with three lives and lose one when you sort an item into the wrong bin or let it fall off the screen.

## Run locally

Install Git and Node.js 22.12 or later, which includes npm. The project uses Phaser 4.2.1 for the game and Vite 7 for development and builds. The install command below uses the versions recorded in `package-lock.json`.

```bash
git clone https://github.com/garrison-finke/trash-sort.git
cd trash-sort
npm ci
npm run dev
```

Open [http://localhost:5173/trash-sort/](http://localhost:5173/trash-sort/), or use the URL printed in the terminal if Vite selects a different port.

To build and preview the production version locally, run the following commands and open the preview URL printed in the terminal.

```bash
npm run build
npm run preview
```

The build writes to `dist/`. GitHub Actions builds and deploys the game to GitHub Pages on pushes to `main`.

## Team Members

- Garrison Finke
- Jack Johnson
- Stan Katane
- Carson Logelin
