# SmartCrowd AI+ — Intelligent Stadium Intelligence

**SmartCrowd AI+** is a next-generation stadium management and navigation platform. It combines real-time crowd simulation with density-aware pathfinding to optimize fan flow and ensure safety during peak attendance or emergency events.

---

## 🚀 Key Features

### 🧠 Neural Pathfinding Engine (A*)
The heart of SmartCrowd AI+ is a highly optimized, density-aware A* implementation.
- **Dynamic Cost Normalization**: Paths are calculated not just by distance, but by "crowd friction." The algorithm avoids high-density zones automatically.
- **Quadratic Penalty Model**: We use a non-linear cost curve ($1 + d^2 \times weight$) to ensure the AI proactively steers users away from congestion.
- **Real-time Instrumentation**: Track "Nodes Explored" and "Path Cost" live in the side panel.

### 🗺️ High-Fidelity Heatmap Analytics
- **Simulation Layer**: 100+ active agents simulated with velocity-based soft-bounce physics.
- **Spatial Convolution**: Uses a multi-pass 3x3 box-blur for smooth, interpretable density visualizations.
- **Perceptual Coloring**: Optimized HSLA ramp (Green → Yellow → Red) for immediate situational awareness.

### 🚨 Emergency Response Protocol
- **Global Evacuation**: A single-click override that reroutes all users to the mathematically nearest "Safe Exit."
- **Danger Zone Identification**: Real-time identification of hotspots and structural failure points (e.g., Food Court collapse simulation).
- **Haptic UI**: Toasts and high-contrast red overlays for zero-latency crisis communication.

### 📂 Proactive UX
- **Seat Locator**: Resolves natural language queries like "Gate NW" or "Stand A" into spatial coordinates.
- **Find My Friend**: Real-time meeting point synchronization with safety-optimized intercept logic.
- **AI Scan Pulses**: Visual signals that radiate across the map when the AI engine initiates a recalculation.

---

## 🛠️ Technical Stack
- **Core Engine**: Vanilla JavaScript (ES6+) with zero external dependencies for maximum performance and portability.
- **Renderer**: High-performance HTML5 Canvas with hardware acceleration.
- **Styling**: Premium Glassmorphism UI using CSS Variables and HSL color tokens.
- **Algorithm**: Binary Min-Heap based A* with Manhattan heuristics.

---

## 🏆 For Evaluators: 'Showcase' Mode
To see the system at its peak:
1.  **Login**: Use any username and a seat like `A12`.
2.  **Observe**: Watch the 'AI Engine Analytics' panel as you move or as crowds shift.
3.  **Emergency**: Trigger the 'Activate Emergency' button in the bottom right to see the global evacuation logic in action.

---
*Created for the High-Stakes AI Evaluation — Prompt War Edition.*
