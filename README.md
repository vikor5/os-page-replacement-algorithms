# OS Page Replacement Algorithm Visualizer

Hosted on GitHub Pages: https://vikor5.github.io/os-page-replacement-algorithms/

This is a web-based interactive animation and simulation tool designed to visualize and compare core Operating System page replacement algorithms:
* **FIFO** (First-In, First-Out)
* **LRU** (Least Recently Used)
* **Optimal** (OPT)

The tool is built entirely with client-side HTML, CSS, and JavaScript (ES6+), using **DOM manipulation** to render the animation. It runs locally in any modern browser without requiring a server.

## Features

* **Algorithm Selection:** Choose between FIFO, LRU, and Optimal algorithms from a dropdown menu.
* **Interactive Parameters:** Users can define a custom **Page Reference String** and set the **Number of Memory Frames**.
* **Step-by-Step Control:** Full animation controls including Play/Pause, Step Forward, Step Backward, and Reset.
* **Click-to-Jump Navigation:** Click any page in the reference string to instantly pause the animation and jump the simulation to that specific step.
* **Configurable Speed:** An animation speed slider with a real-time value display.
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
* **Status Messages:** A clear, human-readable message describes the algorithm's current action (e.g., "LRU Page 0 replaced by Page 4 in frame 1 (Fault).").
* **Export Functionality:**
    * **Export PNG:** Save a screenshot of the current visualization and statistics panel.
    * **Export Trace (.txt):** Download a text file containing a summary and step-by-step log of the entire simulation.

## Code Architecture

The source code is modular, separating logic, UI, and visualization.

* `index.html`: Contains the 2-column UI structure, including the algorithm selector.
* `style.css`: Provides all styling for the layout, controls, and the DOM-based frames.
* `js/`
    * `main.js`: The "controller." It handles all user events, reads the selected algorithm, and connects the correct logic to the visualizer.
    * `visualizer.js`: The "view." This module contains the `DOMVisualizer` class, which is responsible for rendering the animation state as HTML elements.
    * `fifo.js`: The "model" for the FIFO algorithm.
    * `lru.js`: The "model" for the LRU algorithm.
    * `optimal.js`: The "model" for the Optimal algorithm.
