/**
 * Wave Function Collapse Algorithm for Procedural Terrain Generation
 * This implementation uses p5.js to visualize the algorithm
 */

// Configuration object for canvas and grid properties
const GridConfig = {
    canvasSize: 720,   // Size of the canvas in pixels
    gridSize: 120,     // Number of cells in each dimension
    cellSize: 6        // Size of each cell in pixels
};

// Array to store all cells in the grid
let gridCells = [];

// Terrain type definitions with their rendering functions
const TerrainTypes = {
    /**
     * Draws a land tile at the specified cell
     * @param {Object} cell - The cell to draw land on
     */
    land: function(cell) {
        // Draw base land color (sandy yellow)
        fill(240, 170, 100);
        ellipse(
            cell.i * GridConfig.cellSize + GridConfig.cellSize / 2, 
            cell.j * GridConfig.cellSize + GridConfig.cellSize / 2, 
            GridConfig.cellSize * 1.5, 
            GridConfig.cellSize * 1.5
        );
        
        // Add texture to the land
        fill(190, 100, 30, 180);
        ellipse(
            cell.i * GridConfig.cellSize + GridConfig.cellSize / 2, 
            cell.j * GridConfig.cellSize + GridConfig.cellSize / 2, 
            GridConfig.cellSize * random(0.6, 1.3), 
            GridConfig.cellSize * random(0.6, 1.3)
        );
    },

    /**
     * Draws a forest tile at the specified cell
     * @param {Object} cell - The cell to draw forest on
     */
    forest: function(cell) {
        // Draw tree canopy
        fill(30, 220, 30, 200);
        ellipse(
            cell.i * GridConfig.cellSize + GridConfig.cellSize / 2, 
            cell.j * GridConfig.cellSize + GridConfig.cellSize / 2, 
            GridConfig.cellSize * 1.1, 
            GridConfig.cellSize * 1.1
        );
        
        // Draw tree trunk
        fill(0, floor(100 + 100 * random(0, 1)), 0);
        rect(
            cell.i * GridConfig.cellSize + GridConfig.cellSize / 2, 
            cell.j * GridConfig.cellSize + GridConfig.cellSize * random(0, 0.5), 
            GridConfig.cellSize * random(0.5, 1.2), 
            GridConfig.cellSize * random(0.5, 1.2)
        );
    },

    /**
     * Draws a lake tile at the specified cell
     * @param {Object} cell - The cell to draw a lake on
     */
    lake: function(cell) {
        // Draw water surface
        fill(0, 180, 250, 200);
        ellipse(
            cell.i * GridConfig.cellSize + GridConfig.cellSize / 2, 
            cell.j * GridConfig.cellSize + GridConfig.cellSize / 2, 
            GridConfig.cellSize * 1.3, 
            GridConfig.cellSize * 1.3
        );
        
        // Add wave effects
        if (random(0, 1) > 0.5) fill(0, 100, 255);
        else fill(255);
        ellipse(
            cell.i * GridConfig.cellSize + GridConfig.cellSize / 2, 
            cell.j * GridConfig.cellSize + GridConfig.cellSize * random(0, 0.5), 
            GridConfig.cellSize * random(1.7, 2.1), 
            GridConfig.cellSize * 0.3
        );
    }
};

/**
 * p5.js setup function - Initializes the canvas and grid
 */
function setup() {
    createCanvas(GridConfig.canvasSize, GridConfig.canvasSize);
    background(255);
    
    // Initialize grid with cells
    for (let i = 0; i < GridConfig.gridSize; i++) {
        for (let j = 0; j < GridConfig.gridSize; j++) {
            gridCells.push({
                i: i,                           // x-coordinate
                j: j,                           // y-coordinate
                collapsed: false,               // Whether the cell's state is determined
                options: ['lake', 'forest', 'land'], // Possible terrain types
            });
        }
    }
    
    noStroke();
    
    // Initial terrain seeding
    const initialSeeds = 30;
    for (let seed = 0; seed < initialSeeds; seed++) {
        const randomCell = random(gridCells);
        
        // Skip if cell is already collapsed
        if (randomCell.collapsed) {
            seed--;
            continue;
        }
        
        // Distribute initial terrain types
        if (seed < 0.33 * initialSeeds) collapseCell(randomCell, 'lake');
        else if (seed < 0.6 * initialSeeds) collapseCell(randomCell, 'forest');
        else collapseCell(randomCell, 'land');
    }
}

/**
 * Checks if the given grid indices are valid
 * @param {number} i - Row index
 * @param {number} j - Column index
 * @returns {boolean} True if indices are within grid bounds
 */
function isValidIndices(i, j) {
    return (i >= 0 && j >= 0 && i < GridConfig.gridSize && j < GridConfig.gridSize);
}

/**
 * Updates the possible terrain options for a specific cell
 * @param {number} row - Row index of the cell
 * @param {number} col - Column index of the cell
 * @param {string[]} options - New array of possible terrain types
 */
function updateCellOptions(row, col, options) {
    const index = row * GridConfig.gridSize + col;
    gridCells[index].options = options;
}

/**
 * Analyzes neighboring cells to determine possible terrain types for the current cell
 * @param {number} row - Row index of the current cell
 * @param {number} col - Column index of the current cell
 */
function analyzeNeighbors(row, col) {
    const neighborCount = {
        'forest': 0, 
        'lake': 0, 
        'land': 0, 
        'undecided': 0
    };
    
    // Count neighboring terrain types
    for (let i = row - 1; i <= row + 1; i++) {
        for (let j = col - 1; j <= col + 1; j++) {
            if (!isValidIndices(i, j)) continue;
            
            const index = i * GridConfig.gridSize + j;
            if (!gridCells[index].collapsed) {
                neighborCount['undecided']++;
            } else {
                neighborCount[gridCells[index].options[0]]++;
            }
        }
    }

    // Apply terrain placement rules
    // Rule 1: If both lake and forest neighbors exist, prefer land
    if ((neighborCount['lake'] > 0 && neighborCount['forest'] > 0) || 
        (neighborCount['lake'] + neighborCount['forest'] === 0 && neighborCount['land'] > 0)) {
        updateCellOptions(row, col, ['land']);
        return;
    }

    // Rule 2: Handle lake-biased placement
    if (neighborCount['lake'] > 0) {
        if (neighborCount['land'] < neighborCount['lake']) {
            updateCellOptions(row, col, ['lake']);
        } else if (neighborCount['land'] === neighborCount['lake']) {
            updateCellOptions(row, col, ['lake', 'land']);
        } else {
            updateCellOptions(row, col, ['land']);
        }
        return;
    }

    // Rule 3: Handle forest-biased placement
    if (neighborCount['forest'] > 0) {
        if (neighborCount['land'] < neighborCount['forest']) {
            updateCellOptions(row, col, ['forest']);
        } else if (neighborCount['land'] === neighborCount['forest']) {
            updateCellOptions(row, col, ['forest', 'land']);
        } else {
            updateCellOptions(row, col, ['land']);
        }
    }
}

/**
 * Collapses a cell's state to a specific terrain type and renders it
 * @param {Object} cell - The cell to collapse
 * @param {string} terrainType - The terrain type to set
 */
function collapseCell(cell, terrainType) {
    cell.collapsed = true;
    cell.options = [terrainType];
    TerrainTypes[terrainType](cell);
}

/**
 * p5.js draw function - Main animation loop
 */
function draw() {
    // Process multiple cells per frame for better performance
    const cellsPerFrame = 70;
    
    for (let count = 0; count < cellsPerFrame; count++) {
        let candidates = [];
        let minOptions = 4; // More than maximum possible options (3)
        
        // Find cells with the fewest remaining options
        for (let i = 0; i < GridConfig.gridSize; i++) {
            for (let j = 0; j < GridConfig.gridSize; j++) {
                const index = i * GridConfig.gridSize + j;
                const cell = gridCells[index];
                
                // Skip already collapsed cells
                if (cell.collapsed) continue;
                
                // Update possible options based on neighbors
                analyzeNeighbors(i, j);
                
                // Track cells with minimum remaining options
                if (cell.options.length > minOptions) continue;
                if (cell.options.length < minOptions) {
                    candidates = [];
                    minOptions = cell.options.length;
                }
                candidates.push(cell);
            }
        }
        
        // If no candidates left, we're done
        if (candidates.length === 0) {
            noLoop(); // Stop the draw loop when complete
            return;
        }
        
        // Randomly select a cell from candidates and collapse it
        const selectedCell = random(candidates);
        const randomTerrain = random(selectedCell.options);
        collapseCell(selectedCell, randomTerrain);
    }
}