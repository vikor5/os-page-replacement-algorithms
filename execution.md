# OS Visualizer: Execution Guide (Page Replacement Algorithms)

This document provides instructions on how to set up and use the Page Replacement Algorithm visualizer (FIFO, LRU, Optimal).

## 1. Setup Instructions

The application is a standalone, client-side tool. No web server or special environment is needed.

1.  **Unzip:** Unzip the provided source code package into a folder on your computer.
2.  **Open File:** Navigate into the unzipped folder.
3.  **Run in Browser:** Double-click the `index.html` file. It will open directly in your default web browser.

## 2. User Interface Guide

The interface is divided into a 2-column layout.

* **Left Panel (Controls)**
    * **Configuration:**
        * **Page Reference String:** Input your comma-separated list of pages.
        * **Number of Memory Frames:** Set the number of available frames.
        * **Algorithm:** **Use the dropdown menu to select FIFO, LRU, or Optimal.**
        * **Animation Speed:** Adjust the slider; the current millisecond value is displayed.
    * **Animation Controls:** Use the **Play/Pause**, **Step Back**, **Step Forward**, and **Reset** buttons to navigate the simulation.

* **Right Panel (Visualization & Stats)**
    * **Real-time Statistics:** This box shows the current step, page faults, page hits, and hit ratio.
    * **Status:** This box displays a plain English message describing the current action.
    * **Visualization:** This is the main animation area where the algorithm's state is shown.

## 3. Animation Features & Color Coding

The visualization area is built with HTML `div` elements.

* **Page Reference String (Top):**
    * The full list of pages is shown as boxes.
    * **Blue Highlight:** The page currently being processed.

* **Memory Frames (Bottom):**
    * Represents the physical memory frames, each with a label (e.g., `Frame 0:`).
    * **Grey Box ("Empty"):** An empty, available frame.
    * **Green Box:** A **Page Hit**. The requested page was found in this frame.
    * **Red Box:** A **Page Fault**. The page was either loaded into an empty frame or replaced an existing page in this frame.

## 4. Browser Requirements

This application uses modern HTML5 and JavaScript (ES6+ Modules). It is compatible with the latest versions of all major browsers:

* **Google Chrome** (v80 or later)
* **Mozilla Firefox** (v78 or later)
* **Microsoft Edge** (v80 or later)
* **Apple Safari** (v14 or later)

***Note:*** *The application may not run if opened directly from a `.zip` file. Please make sure to extract all files first.*