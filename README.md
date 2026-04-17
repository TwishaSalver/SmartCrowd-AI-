# SmartCrowd AI+ | Cyber Safety Simulator

SmartCrowd AI+ is a lightweight, frontend-only 2D visualization system designed to simulate real-time crowd dynamics, heatmaps, and smart navigational routing within a virtual stadium grid. It combines real-time crowd simulation with density-aware pathfinding to optimize fan flow and ensure safety during peak attendance or emergency events.

## 🎯 Project Overview
The project is built to demonstrate AI-powered stadium crowd management without heavy backend dependencies, ensuring ultra-low latency. It visually renders user density, identifies collision risks, and recalculates safe routing (via A* pathfinding) continuously on a dynamic Canvas.

## ✨ Features
1. **Real-time Live Heatmap & Analytics**: Visualizes spectator density using an active grid mapped to an HSLA color scale. Tracks "Nodes Explored" and "Path Cost" live in the side panel.
2. **Neural Pathfinding Engine (A*)**: Uses A* pathfinding to dynamically route users from source to destination, avoiding dynamically assigned high-density cells using a Quadratic Penalty Model.
3. **Emergency Response Protocol**: A single-click override that reroutes all users to the mathematically nearest "Safe Exit," identifying localized hotspots and structural failure points dynamically.
4. **Mocked Real-time Sync**: Includes a simulation (`mockFirebaseSync`) mimicking stochastic real-time location updates simulating live backend payload ingestion.
5. **Robust Security**: No usage of unsafe `innerHTML` mapping on the DOM. Strict input validation and regex sanitization applied to user and seat inputs.
6. **Optimised Performance**: Limit default crowd load (~30 max simulated agents) to guarantee 60fps operation. Uses efficient `requestAnimationFrame` loops.
7. **Proactive UX (Find My Friend)**: Real-time meeting point synchronization with safety-optimized intercept logic.

## ⚙️ How it works
- **Coordinates & Rendering**: A virtual discrete grid architecture (16x12 cells) processes entities using custom spatial mapping (`HeatmapEngine`).
- **Pathing**: The application runs an optimized binary `MinHeap` queue inside the `Navigator` module to iteratively calculate Manhattan-distance Heuristics penalized by cell density. 
- **Modules**: Designed inherently as a single, highly-optimized monolithic Javascript file (`script.js`) organized logically into strict functional silos (State, Drawing, AI Engine, Navigator, UI) to avoid multi-file overheads.
- **Testing**: Pre-built diagnostic hooks enable fast sanity-checks of edge cases (routing limits, validation constraints) natively in the browser console via `window.runTests()`.

## 🤔 Assumptions
- **Dependency Scope**: Assume raw performance outweighs the latency of heavy frameworks (e.g. Next.js/React). The UI leverages vanilla Javascript with strict DOM manipulation.
- **Backend Flow**: Assume backend real-time syncing uses Firebase/WebSockets. This is currently simulated mathematically in the frontend via localized perturbations on agent vectors.

## 🚀 Future Improvements
- **True Web-Socket Integration**: Transition the locally-mocked `mockFirebaseSync` payload to accept dynamic PubSub streaming via Firebase Realtime Database.
- **Worker Offloading**: Shift the heavy A* path recalculation loads onto a Web Worker thread to guarantee UI fluidity during peak congestion recalculations.
- **3D Transition**: Upgrade the vanilla `Canvas2DContext` rendering to `WebGL` (Three.js) for true volumetric analysis.
