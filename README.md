# OS Concepts Visualizer: FIFO Page Replacement (DOM Edition)

This is a web-based interactive animation and simulation tool designed to visualize the **First-In, First-Out (FIFO) Page Replacement** algorithm, a core concept in Operating System memory management.

This version is built entirely with standard HTML, CSS, and JavaScript (ES6+). It uses **DOM manipulation** (creating and styling `div` elements) to render the animation, offering a more flexible and responsive layout than a fixed canvas.

## Features

* **Interactive Parameters:** Users can define a custom **Page Reference String** and set the **Number of Memory Frames**.
* **Step-by-Step Control:** Full animation controls including Play/Pause, Step Forward, Step Backward, and Reset.
* **Configurable Speed:** An animation speed slider allows users to control the playback pace.
* **Real-time Visualization:**
    * **2-Column Layout:** Controls are on the left; visualization and stats are on the right.
    * **Page String:** The entire reference string is displayed as boxes. The *currently processed page* is highlighted in **blue**.
    * **Memory Frames:** The physical memory frames are visualized as labeled boxes.
* **Color-Coded Events:**
    * **Page Hit:** The frame containing the page is highlighted in **green**.
    * **Page Fault (Add or Replace):** The frame that is newly loaded or replaced is highlighted in **red**.
* **Real-time Statistics:** A dedicated panel on the right shows:
    * Current Step / Total Steps
    * Total Page Faults
    * Total Page Hits
    * Page Hit Ratio (%)
* **Status Messages:** A clear, human-readable message describes the algorithm's current action (e.g., "Page 7 replaced by Page 4 in frame 0 (Fault).").

## Code Architecture

The source code is modular, separating logic, UI, and visualization.

* `index.html`: Contains the 2-column UI structure (inputs, buttons, and a container `div` for the animation).
* `style.css`: Provides all styling for the layout, controls, and the DOM-based frames and pages (including color-coding).
* `js/`
    * `main.js`: The "controller." It handles all user events (button clicks) and connects the logic to the visualizer.
    * `fifo.js`: The "model." This module contains the `FIFOSimulator` class, which pre-computes every step of the algorithm and stores it in an array of "states." **This file is unchanged from the canvas version.**
    * `visualizer.js`: The "view." This module contains the `DOMVisualizer` class, which is responsible for creating, styling, and appending HTML elements (`div`s) to the simulation area based on the current state.