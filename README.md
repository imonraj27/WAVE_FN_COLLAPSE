# Wave Function Collapse - Procedural Terrain Generator

A JavaScript implementation of the Wave Function Collapse algorithm for procedural terrain generation, visualized using p5.js. This project creates natural-looking terrain with lakes, forests, and landmasses that follow specific generation rules.

## Features

- **Procedural Generation**: Creates unique terrain patterns using the Wave Function Collapse algorithm
- **Multiple Terrain Types**: Generates three distinct terrain types:
  - **Land**: Sandy, open areas
  - **Forest**: Dense tree-covered regions
  - **Lakes**: Water bodies with wave effects
- **Smart Placement**: Terrain types are placed according to natural-looking rules:
  - Lakes and forests avoid direct adjacency
  - Land acts as a buffer between different terrain types
  - Clustering of similar terrain types for natural-looking formations

## How It Works

The algorithm works by:
1. Starting with a grid where each cell can be any terrain type
2. Iteratively "collapsing" cells to a single terrain type based on their neighbors
3. Using constraints to ensure natural-looking terrain generation:
   - Lakes and forests don't directly border each other
   - Similar terrain types tend to cluster together
   - The generation follows a minimum entropy heuristic for optimal results

## Running the Project

1. Open `index.html` in a modern web browser
2. The terrain will generate automatically
3. Refresh the page to generate a new terrain pattern

## Code Structure

- `index.html`: Basic HTML container for the p5.js sketch
- `main.js`: Contains all the logic for the Wave Function Collapse algorithm and rendering
  - `GridConfig`: Configuration for the canvas and grid
  - `TerrainTypes`: Object containing rendering functions for each terrain type
  - Core functions:
    - `setup()`: Initializes the canvas and grid
    - `draw()`: Main animation loop that handles the wave function collapse
    - `analyzeNeighbors()`: Determines possible terrain types based on neighbors
    - `collapseCell()`: Sets a cell's terrain type and renders it

## Customization

You can modify the following parameters in `main.js` to change the generation:
- `GridConfig.canvasSize`: Size of the output canvas
- `GridConfig.gridSize`: Number of cells in each dimension
- `GridConfig.cellSize`: Size of each cell in pixels
- Initial terrain distribution in the `setup()` function

## Dependencies

- [p5.js](https://p5js.org/): A JavaScript library for creative coding

## License

This project is open source and available under the [MIT License](LICENSE).
