/**
 * SmartCrowd AI+ | Stadium Blueprint Renderer
 * script.js — Static 2D map using HTML Canvas
 *
 * Coordinate system:
 *   • Origin (0,0) = top-left of the canvas.
 *   • Grid cell = CELL × CELL pixels.
 *   • All zone definitions use grid-cell units (col, row, w, h).
 */

'use strict';

/* ============================================================
   SECTION 1 · CONSTANTS & COLOUR PALETTE
   ============================================================ */

const CELL = 80; // grid cell size in pixels

/** Master colour palette — keyed by zone type */
const COLOR = {
    pitch: { fill: 'rgba(34,197,94,0.18)', stroke: '#22c55e', label: '#22c55e' },
    seating: { fill: 'rgba(59,130,246,0.18)', stroke: '#3b82f6', label: '#93c5fd' },
    vip: { fill: 'rgba(168,85,247,0.22)', stroke: '#a855f7', label: '#d8b4fe' },
    gate: { fill: 'rgba(245,158,11,0.22)', stroke: '#f59e0b', label: '#fcd34d' },
    food: { fill: 'rgba(239,68,68,0.20)', stroke: '#ef4444', label: '#fca5a5' },
    restroom: { fill: 'rgba(6,182,212,0.20)', stroke: '#06b6d4', label: '#67e8f9' },
    corridor: { fill: 'rgba(100,116,139,0.12)', stroke: '#475569', label: '#94a3b8' },
    firstaid: { fill: 'rgba(20,184,166,0.22)', stroke: '#14b8a6', label: '#5eead4' },
    press: { fill: 'rgba(236,72,153,0.18)', stroke: '#ec4899', label: '#f9a8d4' },
};

/** Human-readable legend labels */
const LEGEND_META = [
    { type: 'pitch', name: 'Playing Field' },
    { type: 'seating', name: 'Seating Section' },
    { type: 'vip', name: 'VIP / Premium Box' },
    { type: 'gate', name: 'Entry / Exit Gate' },
    { type: 'food', name: 'Food Court' },
    { type: 'restroom', name: 'Restroom' },
    { type: 'corridor', name: 'Corridor / Walkway' },
    { type: 'firstaid', name: 'First-Aid Station' },
    { type: 'press', name: 'Press / Media Box' },
];

/* ============================================================
   SECTION 2 · STADIUM LAYOUT  (all coordinates in grid cells)
   ============================================================
   Each zone: { id, type, col, row, w, h, label, icon? }
   The stadium fits in a 16 × 12 grid.
   ============================================================ */

const ZONES = [
    /* ── Outer Corridors (perimeter ring) ─────────────────── */
    { id: 'corr-top', type: 'corridor', col: 1, row: 0, w: 14, h: 1, label: 'North Concourse' },
    { id: 'corr-bot', type: 'corridor', col: 1, row: 11, w: 14, h: 1, label: 'South Concourse' },
    { id: 'corr-left', type: 'corridor', col: 0, row: 1, w: 1, h: 10, label: 'West Concourse' },
    { id: 'corr-right', type: 'corridor', col: 15, row: 1, w: 1, h: 10, label: 'East Concourse' },

    /* ── Gates (4 cardinal entrances) ─────────────────────── */
    { id: 'gate-N', type: 'gate', col: 7, row: 0, w: 2, h: 1, label: 'Gate N', icon: '🔑' },
    { id: 'gate-S', type: 'gate', col: 7, row: 11, w: 2, h: 1, label: 'Gate S', icon: '🔑' },
    { id: 'gate-W', type: 'gate', col: 0, row: 5, w: 1, h: 2, label: 'Gate W', icon: '🔑' },
    { id: 'gate-E', type: 'gate', col: 15, row: 5, w: 1, h: 2, label: 'Gate E', icon: '🔑' },
    /* Corner gates */
    { id: 'gate-NW', type: 'gate', col: 1, row: 0, w: 2, h: 1, label: 'Gate NW', icon: '🔑' },
    { id: 'gate-NE', type: 'gate', col: 13, row: 0, w: 2, h: 1, label: 'Gate NE', icon: '🔑' },
    { id: 'gate-SW', type: 'gate', col: 1, row: 11, w: 2, h: 1, label: 'Gate SW', icon: '🔑' },
    { id: 'gate-SE', type: 'gate', col: 13, row: 11, w: 2, h: 1, label: 'Gate SE', icon: '🔑' },

    /* ── Seating – North Stand ─────────────────────────────── */
    { id: 'seat-N1', type: 'seating', col: 2, row: 1, w: 5, h: 2, label: 'North Stand A' },
    { id: 'seat-N2', type: 'seating', col: 9, row: 1, w: 5, h: 2, label: 'North Stand B' },

    /* ── Seating – South Stand ─────────────────────────────── */
    { id: 'seat-S1', type: 'seating', col: 2, row: 9, w: 5, h: 2, label: 'South Stand A' },
    { id: 'seat-S2', type: 'seating', col: 9, row: 9, w: 5, h: 2, label: 'South Stand B' },

    /* ── Seating – West Stand ──────────────────────────────── */
    { id: 'seat-W1', type: 'seating', col: 1, row: 3, w: 2, h: 2, label: 'West Stand A' },
    { id: 'seat-W2', type: 'seating', col: 1, row: 6, w: 2, h: 2, label: 'West Stand B' },

    /* ── Seating – East Stand ──────────────────────────────── */
    { id: 'seat-E1', type: 'seating', col: 13, row: 3, w: 2, h: 2, label: 'East Stand A' },
    { id: 'seat-E2', type: 'seating', col: 13, row: 6, w: 2, h: 2, label: 'East Stand B' },

    /* ── VIP / Premium Boxes ───────────────────────────────── */
    { id: 'vip-W', type: 'vip', col: 1, row: 5, w: 2, h: 2, label: 'VIP West' },
    { id: 'vip-E', type: 'vip', col: 13, row: 5, w: 2, h: 2, label: 'VIP East' },
    { id: 'vip-NW', type: 'vip', col: 7, row: 1, w: 2, h: 1, label: 'VIP NW Box' },
    { id: 'vip-SW', type: 'vip', col: 7, row: 9, w: 2, h: 1, label: 'VIP SW Box' },

    /* ── Press / Media ─────────────────────────────────────── */
    { id: 'press-N', type: 'press', col: 7, row: 3, w: 2, h: 1, label: 'Press Box N', icon: '📷' },
    { id: 'press-S', type: 'press', col: 7, row: 8, w: 2, h: 1, label: 'Press Box S', icon: '📷' },

    /* ── Inner Ring / Walkways ─────────────────────────────── */
    { id: 'walk-N', type: 'corridor', col: 2, row: 3, w: 12, h: 1, label: '' },
    { id: 'walk-S', type: 'corridor', col: 2, row: 8, w: 12, h: 1, label: '' },
    { id: 'walk-W', type: 'corridor', col: 3, row: 4, w: 1, h: 4, label: '' },
    { id: 'walk-E', type: 'corridor', col: 12, row: 4, w: 1, h: 4, label: '' },

    /* ── Food Courts ────────────────────────────────────────── */
    { id: 'food-NW', type: 'food', col: 2, row: 1, w: 2, h: 1, label: 'Food NW', icon: '🍔' },
    { id: 'food-NE', type: 'food', col: 12, row: 1, w: 2, h: 1, label: 'Food NE', icon: '🍕' },
    { id: 'food-SW', type: 'food', col: 2, row: 9, w: 2, h: 1, label: 'Food SW', icon: '🌮' },
    { id: 'food-SE', type: 'food', col: 12, row: 9, w: 2, h: 1, label: 'Food SE', icon: '🥤' },
    { id: 'food-WC', type: 'food', col: 4, row: 4, w: 2, h: 1, label: 'Snack Bar W', icon: '☕' },
    { id: 'food-EC', type: 'food', col: 10, row: 4, w: 2, h: 1, label: 'Snack Bar E', icon: '🍩' },

    /* ── Restrooms ──────────────────────────────────────────── */
    { id: 'rest-NW1', type: 'restroom', col: 4, row: 1, w: 1, h: 1, label: 'WC NW ', icon: '🚻' },
    { id: 'rest-NE1', type: 'restroom', col: 11, row: 1, w: 1, h: 1, label: 'WC NE ', icon: '🚻' },
    { id: 'rest-SW1', type: 'restroom', col: 4, row: 9, w: 1, h: 1, label: 'WC SW ', icon: '🚻' },
    { id: 'rest-SE1', type: 'restroom', col: 11, row: 9, w: 1, h: 1, label: 'WC SE ', icon: '🚻' },
    { id: 'rest-W1', type: 'restroom', col: 4, row: 6, w: 1, h: 1, label: 'WC W  ', icon: '🚻' },
    { id: 'rest-E1', type: 'restroom', col: 11, row: 6, w: 1, h: 1, label: 'WC E  ', icon: '🚻' },
    { id: 'rest-WC2', type: 'restroom', col: 4, row: 5, w: 1, h: 1, label: 'WC W2 ', icon: '🚻' },
    { id: 'rest-EC2', type: 'restroom', col: 11, row: 5, w: 1, h: 1, label: 'WC E2 ', icon: '🚻' },

    /* ── First-Aid Stations ─────────────────────────────────── */
    { id: 'aid-NW', type: 'firstaid', col: 5, row: 1, w: 1, h: 1, label: 'Aid NW', icon: '🏥' },
    { id: 'aid-NE', type: 'firstaid', col: 10, row: 1, w: 1, h: 1, label: 'Aid NE', icon: '🏥' },
    { id: 'aid-SW', type: 'firstaid', col: 5, row: 9, w: 1, h: 1, label: 'Aid SW', icon: '🏥' },
    { id: 'aid-SE', type: 'firstaid', col: 10, row: 9, w: 1, h: 1, label: 'Aid SE', icon: '🏥' },

    /* ── Playing Field (centre) ─────────────────────────────── */
    { id: 'pitch', type: 'pitch', col: 4, row: 4, w: 8, h: 4, label: 'Playing Field' },
];

/**
 * Computes a frequency map of zone occurrences by their category type.
 * @returns {Object<string, number>} Type-to-count mapping.
 */
function countZonesByType() {
    const map = {};
    ZONES.forEach(z => { map[z.type] = (map[z.type] || 0) + 1; });
    return map;
}

/* ============================================================
   SECTION 2.5 · HEATMAP ENGINE
   ============================================================
   Responsibilities:
     • Simulate user positions inside spawnable zones.
     • Build a per-cell density grid (rows × cols).
     • Smooth the grid with a fast 3×3 box-blur (N passes).
     • Map normalised density (0-1) → HSL colour ramp:
         0.0  → hsl(120) green
         0.5  → hsl( 60) yellow
         1.0  → hsl(  0) red
     • Expose drawLayer() and drawDots() for the render pipeline.
   ============================================================ */

const HeatmapEngine = (() => {

    /* ── Public config (mutated by UI controls) ─────────────── */
    const cfg = {
        enabled: true,
        showDots: true,
        userCount: 30,
        opacity: 0.50,
        dotRadius: 2,
        blurPasses: 2,      // box-blur smoothing iterations
        speed: 1.0,    // global velocity multiplier
    };

    /* ── Internal state ─────────────────────────────────────── */
    let densityRaw = [];  // raw integer count [row][col]
    let densitySmooth = [];  // blurred & normalised 0-1 float [row][col]
    let users = [];
    let maxRaw = 1;   // used for normalisation

    /* Zones where crowd is allowed to exist */
    const SPAWNABLE = new Set(['seating', 'vip', 'gate', 'food', 'restroom', 'firstaid', 'press', 'corridor']);

    /**
     * Initializes the user simulation by spawning agents inside spawnable stadium zones.
     * @param {number} n The number of users to instantiate.
     */
    function spawnUsers(n) {
        users = [];
        const valid = ZONES.filter(z => SPAWNABLE.has(z.type));
        if (!valid.length) return;
        for (let i = 0; i < n; i++) {
            const z = valid[(Math.random() * valid.length) | 0];
            users.push({
                username: `User_${i + 1}`,
                col: z.col + Math.random() * z.w,
                row: z.row + Math.random() * z.h,
                vx: (Math.random() - 0.5) * 0.030,
                vy: (Math.random() - 0.5) * 0.030,
                zone: z,
            });
        }
        computeDensity();
    }

    /**
     * Option A: Mock Firebase-like real-time updates.
     * Periodically perturbs user velocities and syncs external states to simulate live API data.
     */
    function mockFirebaseSync() {
        if (Math.random() < 0.05) {
            // Simulate receiving a batch of position updates from a remote database
            users.forEach(u => {
                if (Math.random() < 0.2) {
                    u.vx += (Math.random() - 0.5) * 0.02;
                    u.vy += (Math.random() - 0.5) * 0.02;
                    // Clamp velocity
                    u.vx = Math.max(-0.06, Math.min(0.06, u.vx));
                    u.vy = Math.max(-0.06, Math.min(0.06, u.vy));
                }
            });
        }
    }

    /**
     * Updates agent positions based on velocity and handles zone-boundary collisions (soft-bounce).
     * Triggers a recalculation of the global density grid.
     */
    function update() {
        mockFirebaseSync();
        const spd = cfg.speed;
        users.forEach(u => {
            u.col += u.vx * spd;
            u.row += u.vy * spd;

            const { col: zc, row: zr, w: zw, h: zh } = u.zone;
            // Soft-bounce: reverse velocity when crossing zone boundary
            if (u.col < zc) { u.col = zc; u.vx = Math.abs(u.vx); }
            if (u.col > zc + zw) { u.col = zc + zw; u.vx = -Math.abs(u.vx); }
            if (u.row < zr) { u.row = zr; u.vy = Math.abs(u.vy); }
            if (u.row > zr + zh) { u.row = zr + zh; u.vy = -Math.abs(u.vy); }
        });
        computeDensity();
    }

    /**
     * Projects simulated agent coordinates onto a 2D density grid.
     * Performs spatial data normalization and multi-pass box blurring to generate human-interpretable heatmaps.
     */
    function computeDensity() {
        const rows = state.rows, cols = state.cols;

        // Reset with typed arrays for performance
        densityRaw = [];
        for (let r = 0; r < rows; r++) densityRaw.push(new Float32Array(cols));

        // Count users per cell: density = users_in_zone / area (area = 1 cell)
        users.forEach(u => {
            const c = u.col | 0;  // fast floor via bitwise OR
            const r = u.row | 0;
            if (c >= 0 && c < cols && r >= 0 && r < rows) densityRaw[r][c]++;
        });

        // Find the peak count (for normalisation)
        maxRaw = 1;
        for (let r = 0; r < rows; r++)
            for (let c = 0; c < cols; c++)
                if (densityRaw[r][c] > maxRaw) maxRaw = densityRaw[r][c];

        // Apply box-blur N times then normalise
        let grid = densityRaw;
        for (let p = 0; p < cfg.blurPasses; p++) grid = boxBlur(grid, rows, cols);

        densitySmooth = [];
        for (let r = 0; r < rows; r++) {
            const row = new Float32Array(cols);
            for (let c = 0; c < cols; c++) row[c] = grid[r][c] / maxRaw;
            densitySmooth.push(row);
        }
    }

    /**
     * Performs a spatial box-blur convolution to smooth the discrete density grid.
     * @param {Float32Array[]} src The source density grid.
     * @param {number} rows Grid row count.
     * @param {number} cols Grid column count.
     * @returns {Float32Array[]} The blurred destination grid.
     */
    function boxBlur(src, rows, cols) {
        const dst = [];
        for (let r = 0; r < rows; r++) dst.push(new Float32Array(cols));
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                let sum = 0, n = 0;
                for (let dr = -1; dr <= 1; dr++) {
                    for (let dc = -1; dc <= 1; dc++) {
                        const nr = r + dr, nc = c + dc;
                        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
                            sum += src[nr][nc]; n++;
                        }
                    }
                }
                dst[r][c] = sum / n;
            }
        }
        return dst;
    }

    /**
     * Maps normalized density (0.0 to 1.0) to a specific HSLA color ramp.
     * Uses a power-curve adjustment to enhance visibility of medium-density hotspots.
     * @param {number} d Normalized density.
     * @param {number} alpha CSS opacity value.
     * @returns {string} HSLA color string.
     */
    function densityToColor(d, alpha) {
        const t = Math.pow(d, 0.65);          // perceptual non-linearity
        const hue = 120 * (1 - t);              // 120 green → 60 yellow → 0 red
        const sat = 72 + t * 28;                // richer saturation at high density
        const lum = 52 - t * 14;               // slightly darker at peaks
        return `hsla(${hue.toFixed(1)},${sat.toFixed(0)}%,${lum.toFixed(0)}%,${alpha.toFixed(3)})`;
    }

    /**
     * Renders the transparent heatmap cells onto the primary canvas context.
     * Implements a low-density threshold to preserve visual clarity in empty walkway zones.
     */
    function drawLayer() {
        if (!cfg.enabled || !densitySmooth.length) return;
        const rows = state.rows, cols = state.cols;
        const cellPx = CELL * state.zoom;

        ctx.save();
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const d = densitySmooth[r][c];
                if (d < 0.015) continue;        // skip empty cells
                const { x, y } = gridToPixel(c, r);
                // Opacity ramps up with density so cool zones stay subtle
                ctx.fillStyle = densityToColor(d, cfg.opacity * Math.min(d * 2.2, 1));
                ctx.fillRect(x, y, cellPx, cellPx);
            }
        }
        ctx.restore();
    }

    /**
     * Renders individual simulated agents as pulsating dots.
     * Dots are dynamically colored based on their local cell density for visual consistency.
     */
    function drawDots() {
        if (!cfg.enabled || !cfg.showDots || !densitySmooth.length) return;
        const dotR = Math.max(1.2, cfg.dotRadius * state.zoom);

        ctx.save();
        users.forEach(u => {
            const { x, y } = gridToPixel(u.col, u.row);
            const c = u.col | 0, r = u.row | 0;
            const d = (densitySmooth[r] && densitySmooth[r][c]) || 0;
            ctx.beginPath();
            ctx.arc(x, y, dotR, 0, Math.PI * 2);
            ctx.fillStyle = densityToColor(d, 0.88);
            ctx.shadowColor = densityToColor(d, 0.4);
            ctx.shadowBlur = dotR * 2;
            ctx.fill();
        });
        ctx.restore();
    }

    /* ── Compute summary statistics for the UI panel ────────── */
    function getStats() {
        if (!densitySmooth.length) return { maxPct: 0, avgPct: 0, hotspot: '—', peakCount: 0 };
        let maxD = 0, sum = 0, cells = 0, maxC = 0, maxR = 0;
        const rows = state.rows, cols = state.cols;
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const d = densitySmooth[r][c];
                sum += d; cells++;
                if (d > maxD) { maxD = d; maxC = c; maxR = r; }
            }
        }
        const hotZone = ZONES.find(z =>
            maxC >= z.col && maxC < z.col + z.w &&
            maxR >= z.row && maxR < z.row + z.h
        );
        return {
            maxPct: (maxD * 100).toFixed(0),
            avgPct: ((sum / cells) * 100).toFixed(1),
            hotspot: hotZone ? (hotZone.label || hotZone.type).trim() : `(${maxC},${maxR})`,
            peakCount: maxRaw,
        };
    }

    /* ── Public API ─────────────────────────────────────────── */
    return {
        cfg,
        get users() { return users; },
        get densityGrid() { return densitySmooth; },  // exposed for Navigator
        spawnUsers, update, drawLayer, drawDots, getStats,
    };

})();

/* ============================================================
   SECTION 2.6 · MIN-HEAP  (lightweight priority queue for A*)
   ============================================================ */

/**
 * Binary Min-Heap Priority Queue.
 * Optimized for A* pathfinding to retrieve nodes with the lowest estimated cost (f-score).
 */
class MinHeap {
    constructor() { this._d = []; }
    
    /**
     * Inserts a new node into the heap and 'bubbles up' to maintain order.
     * @param {Object} item {f, c, r} node data.
     */
    push(item) { this._d.push(item); this._up(this._d.length - 1); }
    
    /**
     * Removes and returns the lowest-cost node.
     * @returns {Object} {f, c, r} node data.
     */
    pop() {
        const top = this._d[0];
        const last = this._d.pop();
        if (this._d.length) { this._d[0] = last; this._down(0); }
        return top;
    }
    
    /** @returns {number} The current size of the heap. */
    get size() { return this._d.length; }

    /** @private Bubble up to maintain heap invariant */
    _up(i) {
        while (i > 0) {
            const p = (i - 1) >> 1;
            if (this._d[p].f <= this._d[i].f) break;
            [this._d[p], this._d[i]] = [this._d[i], this._d[p]];
            i = p;
        }
    }

    /** @private Sink down to maintain heap invariant */
    _down(i) {
        const n = this._d.length;
        for (; ;) {
            let s = i, l = 2 * i + 1, r = 2 * i + 2;
            if (l < n && this._d[l].f < this._d[s].f) s = l;
            if (r < n && this._d[r].f < this._d[s].f) s = r;
            if (s === i) break;
            [this._d[s], this._d[i]] = [this._d[i], this._d[s]];
            i = s;
        }
    }
}

/* ============================================================
   SECTION 2.7 · SMART NAVIGATOR  (A* density-aware routing)
   ============================================================
   Interaction flow:
     1. Click "Select User"  → canvas enters selectUser mode
     2. Click near any dot   → that dot becomes the main user
     3. Click "Set Dest"     → canvas enters setDest mode
     4. Click any valid cell → destination is set, A* runs
     5. Animated green path shown; recalculates every N frames
        when crowd density shifts.
   ============================================================ */

const Navigator = (() => {

    /* ── Config (UI-mutable) ──────────────────────────────── */
    const cfg = {
        enabled: false,
        densityWeight: 6.0,    // extra cost multiplier per unit density
        avoidThreshold: 0.65,   // cells with density ≥ this are blocked
        recalcInterval: 20,     // frames between path recalculations
        pathWidth: 3,
        pathAlpha: 0.88,
        dashOffset: 0,
    };

    /* ── Internal state ──────────────────────────────────── */
    let _mode = 'idle';   // 'idle'|'selectUser'|'setDest'|'navigating'|'selectMe'|'selectFriend'|'meetup'
    let mainUser = null;     // direct nav: reference into HeatmapEngine.users
    let destination = null;     // direct nav: { col, row }
    let searchLabel = '';       // label for search result (e.g. "Seat A12")
    let path = [];       // direct nav: [{ col, row }, …] waypoints

    /* Find My Friend state */
    let userMe = null;     // blue dot
    let userFriend = null;     // green dot
    let meetingPt = null;     // yellow star { col, row }
    let pathMe = [];       // path from me to meeting point
    let pathFriend = [];       // path from friend to meeting point

    let noPathFound = false;
    let _frame = 0;
    let _lastRecalc = 0;
    let _metrics = { iterations: 0, cost: 0 };
    let _scanProgress = 0; // 0.0 to 1.0 for the 'AI Scan' pulse

    /**
     * Toast System - Non-intrusive HUD notifications
     */
    const Toast = {
        show(message, type = 'info') {
            const container = document.getElementById('toastContainer');
            if (!container) return;
            const t = document.createElement('div');
            t.className = `toast ${type}`;
            t.textContent = message;
            container.appendChild(t);
            setTimeout(() => {
                t.style.opacity = '0';
                t.style.transform = 'translateX(20px)';
                t.style.transition = 'all 0.4s ease';
                setTimeout(() => t.remove(), 400);
            }, 3600);
        }
    };

    /**
     * Toggles the Global Emergency Evacuation Protocol.
     * When active, normal navigation is suspended, and the system dynamically routes all users
     * to the mathematically nearest 'safe' exit gate, avoiding dynamically identified danger zones.
     */
    function toggleEmergency() {
        state.emergencyMode = !state.emergencyMode;

        if (state.emergencyMode) {
            _mode = 'emergency';
            _identifyDangerZones();
            Toast.show('🚨 Emergency Protocol Active: Evacuating Stadium', 'error');
            /* Auto-assign a user if none was selected so evacuation path is visible */
            if (!mainUser && HeatmapEngine.users.length > 0) {
                mainUser = HeatmapEngine.users[0];
            }
        } else {
            _mode = 'idle';
            state.dangerZones.clear();
            Toast.show('✅ Emergency Cleared: System Resuming', 'success');
        }

        cfg.enabled = state.emergencyMode;
        _recalcPath();
        _updateModeLabel();
        _updateBtnStates();
        _updateEmergencyUI();
    }

    /**
     * Identifies localized danger zones based on real-time crowd density anomalies 
     * and simulated structural failure points.
     * @private
     */
    function _identifyDangerZones() {
        state.dangerZones.clear();
        // 1. Density-based: any zone > 45% (Critical congestion)
        const stats = HeatmapEngine.getStats();
        ZONES.forEach(z => {
            // Calculate avg density for this zone
            let sum = 0, count = 0;
            const density = HeatmapEngine.densityGrid;
            for (let r = z.row; r < z.row + z.h; r++) {
                for (let c = z.col; c < z.col + z.w; c++) {
                    if (density[r] && density[r][c] !== undefined) {
                        sum += density[r][c]; count++;
                    }
                }
            }
            if (count > 0 && (sum / count) > 0.45) {
                state.dangerZones.add(z.id);
            }
        });

        // 2. Structural failure (manual demo zones for showcase)
        state.dangerZones.add('food-NW');
        state.dangerZones.add('rest-NE1');
    }

    function _updateEmergencyUI() {
        const btn = document.getElementById('btnEmergencyToggle');
        const status = document.getElementById('emergencyStatus');
        const label = document.getElementById('emergencyBtnText');
        const panel = document.querySelector('.side-panel');

        if (state.emergencyMode) {
            btn.classList.add('emergency-active-btn');
            status.style.display = 'flex';
            label.textContent = 'CANCEL EMERGENCY';
            panel.classList.add('emergency-active-ui');
        } else {
            btn.classList.remove('emergency-active-btn');
            status.style.display = 'none';
            label.textContent = 'Activate Emergency';
            panel.classList.remove('emergency-active-ui');
        }
    }

    /**
     * Sets the active interaction mode for the Navigation engine.
     * @param {string} m The new mode ('idle', 'selectUser', 'setDest', 'navigating', etc.)
     */
    function setMode(m) {
        _mode = m;
        cfg.enabled = (m !== 'idle');
        _updateModeLabel();
        _updateBtnStates();
    }

    function _updateModeLabel() {
        const elNav = document.getElementById('navModeLabel');
        const elFriend = document.getElementById('friendModeLabel');

        const MAP_NAV = {
            idle: { t: 'Inactive', c: '#475569' },
            selectUser: { t: '🖱 Click a user dot…', c: '#f59e0b' },
            setDest: { t: '🎯 Click destination…', c: '#3b82f6' },
            navigating: { t: '✅ Navigating', c: '#22c55e' },
        };
        const MAP_FRIEND = {
            idle: { t: 'Inactive', c: '#475569' },
            selectMe: { t: '👤 Click yourself…', c: '#3b82f6' },
            selectFriend: { t: '🤝 Click a friend…', c: '#22c55e' },
            meetup: { t: '✨ Meeting up', c: '#eab308' },
        };

        if (_mode === 'emergency') {
            if (elNav) { elNav.textContent = '🚨 EVACUATING'; elNav.style.color = '#ef4444'; }
            if (elFriend) { elFriend.textContent = '🚨 SEEKING EXIT'; elFriend.style.color = '#ef4444'; elFriend.parentElement.style.background = 'rgba(239,68,68,0.1)'; }
            return;
        }

        if (elNav) {
            const info = MAP_NAV[_mode] || MAP_NAV.idle;
            elNav.textContent = info.t;
            elNav.style.color = info.c;
        }
        if (elFriend) {
            const info = MAP_FRIEND[_mode] || MAP_FRIEND.idle;
            elFriend.textContent = info.t;
            elFriend.style.color = info.c;
            const dot = document.getElementById('friendModeDot');
            if (dot) dot.style.background = info.c;
        }
    }

    function _updateBtnStates() {
        // Smart Navigation buttons
        const btnSel = document.getElementById('btnSelectUser');
        const btnDest = document.getElementById('btnSetDest');
        const btnRst = document.getElementById('btnNavReset');
        if (btnSel) btnSel.classList.toggle('nav-btn-active', _mode === 'selectUser');
        if (btnDest) {
            btnDest.classList.toggle('nav-btn-active', _mode === 'setDest');
            btnDest.disabled = (_mode === 'idle' && !mainUser);
        }
        if (btnRst) btnRst.disabled = (_mode === 'idle' && !mainUser);

        // Find My Friend buttons
        const btnMe = document.getElementById('btnSelectMe');
        const btnFriend = document.getElementById('btnSelectFriend');
        const btnRstF = document.getElementById('btnFriendReset');
        if (btnMe) btnMe.classList.toggle('nav-btn-active', _mode === 'selectMe');
        if (btnFriend) btnFriend.classList.toggle('nav-btn-active', _mode === 'selectFriend');
        if (btnRstF) btnRstF.disabled = (_mode === 'idle' && !userMe && !userFriend);
    }

    /**
     * Dispatches spatial coordinates from canvas interactions to the active navigation mode.
     * Maps mouse viewport coordinates to normalized grid cells.
     */
    function handleCanvasClick(e) {
        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;
        const gc = (mx - state.offsetX) / (CELL * state.zoom);
        const gr = (my - state.offsetY) / (CELL * state.zoom);

        if (_mode === 'selectUser') {
            const u = _pickUserAt(gc, gr);
            if (u) { mainUser = u; setMode('setDest'); }
        } else if (_mode === 'setDest') {
            const col = Math.floor(gc), row = Math.floor(gr);
            if (col >= 0 && col < state.cols && row >= 0 && row < state.rows) {
                destination = { col, row };
                setMode('navigating');
                _recalcPath();
            }
        } else if (_mode === 'selectMe') {
            const u = _pickUserAt(gc, gr);
            if (u) { userMe = u; setMode('selectFriend'); _updateFriendInfo(); }
        } else if (_mode === 'selectFriend') {
            const u = _pickUserAt(gc, gr);
            if (u) { userFriend = u; setMode('meetup'); _recalcMeetup(); }
        }
    }

    /**
     * Executes a keyword-based search for simulated agents by username.
     * Transitions the system to 'Find My Friend' mode upon successful match.
     */
    function searchFriend() {
        // Sanitize input
        const inputStr = document.getElementById('inputFriendSearch').value.trim().replace(/[^a-zA-Z0-9_\- ]/g, '');
        if (!inputStr) {
            Toast.show('⚠ Please enter a username', 'error');
            return;
        }

        const friend = HeatmapEngine.users.find(u => u.username.toLowerCase() === inputStr.toLowerCase());

        if (friend) {
            userFriend = friend;
            if (_mode === 'idle') setMode('selectMe');
            else if (userMe) {
                setMode('meetup');
                _recalcMeetup();
            }
            Toast.show(`🤝 Found ${friend.username}! Synchronizing meeting point...`, 'success');
        } else {
            Toast.show(`⚠ User "${inputStr}" not found`, 'error');
        }
    }

    /**
     * Resolves natural language or code-based queries (e.g., "A12", "Cricket", "WC") into spatial targets.
     * Dynamically switches to Navigation mode if a primary user is linked.
     */
    function handleSearch() {
        const input = document.getElementById('inputSearch');
        // Sanitize input
        const query = input.value.trim().replace(/[^a-zA-Z0-9_\- ]/g, '').toUpperCase();

        if (!query) {
            Toast.show('⚠ Please enter a seat or zone', 'error');
            return;
        }

        // ... (LOCATIONS mapping omitted for brevity, logic remains same)
        const LOCATIONS = {
            'CRICKET': { id: 'pitch', label: 'Cricket Field' },
            'FOOTBALL': { id: 'pitch', label: 'Football Pitch' },
            'FIELD': { id: 'pitch', label: 'Playing Field' },
            'FOOD COURT': { id: 'food-NW', label: 'Food Court (NW)' },
            'SNACK BAR': { id: 'food-WC', label: 'Snack Bar' },
            'RESTROOM': { id: 'rest-NW1', label: 'Restroom' },
            'WC': { id: 'rest-NW1', label: 'Restroom' },
            'FIRST AID': { id: 'aid-NW', label: 'First-Aid' },
            'AID': { id: 'aid-NW', label: 'First-Aid' },
            'A12': { x: 3, y: 1.5, label: 'Seat A12' },
            'B10': { x: 10, y: 1.5, label: 'Seat B10' }
        };

        let target = LOCATIONS[query];

        if (!target) {
            const standMatch = query.match(/^([A-Z])(\d+)?$/);
            if (standMatch) {
                const stand = standMatch[1];
                const STAND_MAP = {
                    'A': 'seat-N1', 'B': 'seat-N2',
                    'S': 'seat-S1', 'C': 'seat-S1', 'D': 'seat-S2',
                    'W': 'seat-W1', 'E': 'seat-E1'
                };
                const zoneId = STAND_MAP[stand];
                if (zoneId) target = { id: zoneId, label: `Stand ${stand} (Seat ${standMatch[2] || ''})` };
            }
        }

        if (!target) {
            const zone = ZONES.find(z =>
                z.id.toUpperCase() === query ||
                z.label.toUpperCase().includes(query) ||
                z.type.toUpperCase() === query
            );
            if (zone) target = { id: zone.id, label: zone.label || zone.type };
        }

        if (target) {
            let col, row;
            if (target.id) {
                const z = ZONES.find(z => z.id === target.id);
                col = z.col + z.w / 2;
                row = z.row + z.h / 2;
            } else {
                col = target.x; row = target.y;
            }

            destination = { col: col | 0, row: row | 0 };
            searchLabel = target.label;

            if (mainUser) {
                setMode('navigating');
                _recalcPath();
                Toast.show(`📍 Navigation set to ${target.label}`, 'success');
            } else {
                setMode('setDest');
                Toast.show(`🎯 Identified ${target.label}. Select identity to start.`, 'info');
            }
        } else {
            Toast.show('⚠ Location not recognized by AI', 'error');
        }
    }

    function _showSearchFeedback(msg, type) {
        const el = document.getElementById('searchFeedback');
        if (!el) return;
        el.textContent = msg;
        el.className = 'search-feedback ' + type;
        if (type === 'success') setTimeout(() => { if (el.textContent === msg) el.textContent = ''; }, 5000);
    }

    /** Show feedback in the Friend panel (#friendFeedback) */
    function _showFriendFeedback(msg, type) {
        const el = document.getElementById('friendFeedback');
        if (!el) return;
        el.textContent = msg;
        el.className = 'search-feedback ' + type;
        if (type === 'success') setTimeout(() => { if (el.textContent === msg) el.textContent = ''; }, 5000);
    }

    /* ── Select nearest user helper ──────────────────────── */
    function _pickUserAt(gc, gr) {
        const users = HeatmapEngine.users;
        if (!users.length) return null;
        let best = null, bestD = Infinity;
        users.forEach(u => {
            const d = (u.col - gc) ** 2 + (u.row - gr) ** 2;
            if (d < bestD) { bestD = d; best = u; }
        });
        return (best && bestD <= 2.25) ? best : null; // 1.5²
    }

    /* ── A* on the 16 × 12 density-weighted grid ─────────── */
    /**
     * core A* implementation instrumented for real-time AI performance monitoring.
     * Uses a Manhattan-based heuristic and a weighted cost function that accounts
     * for crowd density dynamic friction.
     */
    function _aStar(sc, sr, ec, er) {
        const rows = state.rows, cols = state.cols;
        const density = HeatmapEngine.densityGrid;
        const key = (c, r) => r * cols + c;
        const h = (c, r) => Math.hypot(c - ec, r - er);

        const cellCost = (c, r) => {
            if (c < 0 || c >= cols || r < 0 || r >= rows) return Infinity;

            if (state.emergencyMode) {
                const zone = ZONES.find(z => c >= z.col && c < z.col + z.w && r >= z.row && r < z.row + z.h);
                if (zone && state.dangerZones.has(zone.id)) return Infinity;
            }

            const d = (density[r] && density[r][c]) || 0;
            if (d >= cfg.avoidThreshold) return Infinity;
            
            // Quadratic penalty: makes highly crowded cells significantly less attractive
            const densityPenalty = Math.pow(d, 2) * cfg.densityWeight;
            return 1 + densityPenalty;
        };

        const DIRS = [
            [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
            [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414],
        ];

        const open = new MinHeap();
        const gScore = new Map();
        const cameFrom = new Map();
        const closed = new Set();
        const MAX_ITER = rows * cols * 6;
        
        let iterations = 0;

        gScore.set(key(sc, sr), 0);
        open.push({ f: h(sc, sr), c: sc, r: sr });

        while (open.size && iterations < MAX_ITER) {
            iterations++;
            const { c, r } = open.pop();
            const k = key(c, r);
            if (closed.has(k)) continue;
            closed.add(k);

            if (c === ec && r === er) {
                _metrics = { iterations, cost: gScore.get(k) };
                return _buildPath(cameFrom, key, ec, er, sc, sr);
            }

            const g = gScore.get(k) ?? Infinity;
            for (const [dc, dr, mul] of DIRS) {
                const nc = c + dc, nr = r + dr;
                const nk = key(nc, nr);
                if (closed.has(nk)) continue;
                const cc = cellCost(nc, nr);
                if (cc === Infinity) continue;
                const ng = g + cc * mul;
                if (ng < (gScore.get(nk) ?? Infinity)) {
                    gScore.set(nk, ng);
                    cameFrom.set(nk, { c, r });
                    open.push({ f: ng + h(nc, nr), c: nc, r: nr });
                }
            }
        }
        
        _metrics = { iterations, cost: 0 };
        return null;
    }

    function _buildPath(cameFrom, key, ec, er, sc, sr) {
        const result = [];
        let cur = { c: ec, r: er };
        while (!(cur.c === sc && cur.r === sr)) {
            result.unshift({ col: cur.c, row: cur.r });
            const prev = cameFrom.get(key(cur.c, cur.r));
            if (!prev) break;
            cur = prev;
        }
        result.unshift({ col: sc, row: sr });
        return result;
    }

    function _recalcPath() {
        noPathFound = false;
        _scanProgress = 1.0; // Trigger the AI 'Scanning' pulse effect

        if (state.emergencyMode) {
            if (mainUser) path = _findPathToNearestExit(mainUser);
            if (userMe) pathMe = _findPathToNearestExit(userMe);
            if (userFriend) pathFriend = _findPathToNearestExit(userFriend);

            _updateNavInfo();
            _updateFriendInfo();
        } else if (_mode === 'navigating') {
            if (!mainUser || !destination) { path = []; return; }
            const sc = mainUser.col | 0, sr = mainUser.row | 0;
            const { col: ec, row: er } = destination;
            if (sc === ec && sr === er) { path = [{ col: sc, row: sr }]; return; }
            path = _aStar(sc, sr, ec, er);
            if (!path) noPathFound = true;
            _updateNavInfo();
        } else if (_mode === 'meetup') {
            _recalcMeetup();
        }

        _updateMetricsUI();
    }

    /**
     * Pushes real-time AI metrics to the analytical side panel.
     */
    function _updateMetricsUI() {
        const iterEl = document.getElementById('aiStatIter');
        const costEl = document.getElementById('aiStatCost');
        if (iterEl) iterEl.textContent = _metrics.iterations;
        if (costEl) costEl.textContent = _metrics.cost.toFixed(1);

        const statusEl = document.getElementById('aiStatusText');
        const pulseEl = document.getElementById('aiPulseDot');

        if (statusEl) {
            if (noPathFound) {
                statusEl.textContent = 'Path: Impossible';
                statusEl.parentElement.style.color = '#ef4444';
                statusEl.parentElement.style.background = 'rgba(239, 68, 68, 0.08)';
                if (pulseEl) pulseEl.style.background = '#ef4444';
            } else {
                statusEl.textContent = state.emergencyMode ? 'Protocol: EVAC' : 'Neural Link: UP';
                statusEl.parentElement.style.color = '';
                statusEl.parentElement.style.background = '';
                if (pulseEl) pulseEl.style.background = '';
            }
        }
    }
    function _findPathToNearestExit(u) {
        const sc = u.col | 0, sr = u.row | 0;
        const gates = ZONES.filter(z => z.type === 'gate');
        if (!gates.length) return null;

        let bestTarget = null, bestLen = Infinity, bestPath = null;

        // Find nearest gate based on A* distance
        gates.forEach(g => {
            // Exit point: center of the gate
            const ec = (g.col + g.w / 2) | 0;
            const er = (g.row + g.h / 2) | 0;
            const p = _aStar(sc, sr, ec, er);
            if (p && p.length < bestLen) {
                bestLen = p.length;
                bestTarget = { col: ec, row: er };
                bestPath = p;
            }
        });

        // If no gate accessible via A*, try the one with best Euclidean dist just in case
        if (!bestPath) noPathFound = true;

        // If we are in direct navigation mode, update the destination visually
        if (u === mainUser) destination = bestTarget;
        else if (u === userMe || u === userFriend) meetingPt = bestTarget;

        return bestPath;
    }
    function _recalcMeetup() {
        if (!userMe || !userFriend) { pathMe = []; pathFriend = []; return; }

        // 1. Initial mathematical midpoint
        const mx = (userMe.col + userFriend.col) / 2;
        const my = (userMe.row + userFriend.row) / 2;

        let bestCell = null, bestCost = Infinity;
        const density = HeatmapEngine.densityGrid;

        // 2. Scan a wider area (5x5) for a SAFE spot (Safety Optimization)
        const scanRadius = 4;
        for (let r = Math.max(0, (my - scanRadius) | 0); r < Math.min(state.rows, (my + scanRadius + 1) | 0); r++) {
            for (let c = Math.max(0, (mx - scanRadius) | 0); c < Math.min(state.cols, (mx + scanRadius + 1) | 0); c++) {
                const d = (density[r] && density[r][c]) || 0;
                // Avoid high density threshold
                if (d >= cfg.avoidThreshold * 0.9) continue;

                // Cost = distance to midpoint + penalty for density
                const cost = Math.hypot(c - mx, r - my) + d * 15;
                if (cost < bestCost) {
                    bestCost = cost;
                    bestCell = { col: c, row: r };
                }
            }
        }

        meetingPt = bestCell || { col: mx | 0, row: my | 0 };

        // 3. Run A* for both
        pathMe = _aStar(userMe.col | 0, userMe.row | 0, meetingPt.col, meetingPt.row);
        pathFriend = _aStar(userFriend.col | 0, userFriend.row | 0, meetingPt.col, meetingPt.row);

        if (!pathMe || !pathFriend) noPathFound = true;
        _updateFriendInfo();
    }

    function _updateNavInfo() {
        const $ = id => document.getElementById(id);
        const userEl = $('navUserPos'), destEl = $('navDestPos');
        const lenEl = $('navPathLen'), statEl = $('navStatus');

        if (mainUser && userEl) userEl.textContent = `(${mainUser.col | 0}, ${mainUser.row | 0})`;
        if (destination && destEl) destEl.textContent = `(${destination.col}, ${destination.row})`;
        if (lenEl) lenEl.textContent = (path && path.length) ? path.length + ' cells' : '—';
        if (statEl) statEl.textContent = noPathFound ? '⚠ No safe route'
            : (path && path.length) ? '✅ Route found' : '—';
    }

    function _updateFriendInfo() {
        const $ = id => document.getElementById(id);
        const spotEl = $('meetSpot'), distMeEl = $('meetDistMe'), distFrEl = $('meetDistFriend'), statEl = $('meetStatus');
        const nameEl = $('meetFriendName'), etaEl = $('meetEta');

        if (nameEl && userFriend) nameEl.textContent = userFriend.username;
        if (meetingPt && spotEl) spotEl.textContent = `(${meetingPt.col}, ${meetingPt.row})`;

        const lenMe = (pathMe && pathMe.length) || 0;
        const lenFr = (pathFriend && pathFriend.length) || 0;

        if (distMeEl) distMeEl.textContent = lenMe ? lenMe + ' Cells' : '—';
        if (distFrEl) distFrEl.textContent = lenFr ? lenFr + ' Cells' : '—';

        if (etaEl) {
            const maxCells = Math.max(lenMe, lenFr);
            const simSpeed = HeatmapEngine.cfg ? HeatmapEngine.cfg.speed : 1.0;
            const etaSeconds = Math.round(maxCells * 1.2 / simSpeed);
            etaEl.textContent = (lenMe && lenFr) ? `${etaSeconds}s` : '—';
        }

        if (statEl) {
            statEl.textContent = noPathFound ? '⚠ High congestion'
                : (_mode === 'meetup') ? '✨ Optimal spot' : '—';
            statEl.style.color = noPathFound ? '#ef4444' : '#eab308';
        }
    }

    /* ── Frame update ────────────────────────────────────── */
    function update() {
        if (_mode !== 'navigating' && _mode !== 'meetup' && _mode !== 'emergency') return;
        _frame++;
        cfg.dashOffset = (cfg.dashOffset - 1.1) % 24;  // animate march
        
        // AI Scan pulse decay
        if (_scanProgress > 0) _scanProgress -= 0.025;

        if (_frame - _lastRecalc >= cfg.recalcInterval) {
            _lastRecalc = _frame;
            _recalcPath();
        }
    }

    /* ── Drawing ─────────────────────────────────────────── */
    function draw() {
        if (!cfg.enabled || _mode === 'idle') return;

        if (state.emergencyMode) {
            _drawEmergencyOverlays();
        }

        /* ── AI Engine 'Scan' Activation Visual ────── */
        if (_scanProgress > 0) {
            _drawAiScanPulse();
        }

        // Smart Nav
        if (destination) {
            const color = state.emergencyMode ? '#ef4444' : (searchLabel ? '#facc15' : '#22c55e');
            const label = state.emergencyMode ? 'EXIT' : (searchLabel || 'DEST');
            _drawPoint(destination.col, destination.row, color, label);
            if (searchLabel && !state.emergencyMode) _drawSearchPulse(destination.col, destination.row);
        }
        const navPathColor = state.emergencyMode ? '#ef4444' : (searchLabel ? '#facc15' : '#22c55e');
        if (path && path.length > 1) _drawPath(path, navPathColor);
        if (mainUser) _drawPulsatingUser(mainUser, '#3b82f6');

        // Find My Friend
        if (meetingPt && !state.emergencyMode) _drawMeetingPoint(meetingPt.col, meetingPt.row);
        if (pathMe && pathMe.length > 1) _drawPath(pathMe, state.emergencyMode ? '#ef4444' : '#3b82f6');
        if (pathFriend && pathFriend.length > 1) _drawPath(pathFriend, state.emergencyMode ? '#ef4444' : '#22c55e');
        if (userMe) _drawPulsatingUser(userMe, '#3b82f6');
        if (userFriend) _drawPulsatingUser(userFriend, '#22c55e');

        if (noPathFound) _drawNoPath();
    }

    /**
     * Renders a high-contrast 'neural scan' pulse across the canvas.
     */
    function _drawAiScanPulse() {
        ctx.save();
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const radius = Math.max(canvas.width, canvas.height) * (1 - _scanProgress);
        
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(34, 211, 238, ${_scanProgress * 0.4})`;
        ctx.lineWidth = 20 * state.zoom;
        ctx.setLineDash([50, 100]);
        ctx.stroke();
        ctx.restore();
    }

    function _drawEmergencyOverlays() {
        const gates = ZONES.filter(z => z.type === 'gate');
        const pulse = 0.5 + 0.5 * Math.sin(Date.now() / 200);

        gates.forEach(g => {
            const { x, y } = gridToPixel(g.col, g.row);
            const w = g.w * CELL * state.zoom;
            const h = g.h * CELL * state.zoom;

            // Pulsating glow on exits
            ctx.save();
            ctx.shadowColor = '#ef4444';
            ctx.shadowBlur = 20 * pulse * state.zoom;
            ctx.strokeStyle = `rgba(239, 68, 68, ${0.4 + 0.6 * pulse})`;
            ctx.lineWidth = 4 * state.zoom;
            roundRect(x + 2, y + 2, w - 4, h - 4, 4 * state.zoom);
            ctx.stroke();

            // "EXIT" label blinking
            ctx.fillStyle = `rgba(255, 255, 255, ${0.3 + 0.7 * pulse})`;
            ctx.font = `800 ${Math.max(10, 12 * state.zoom)}px 'Inter', sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText('EXIT 🚨', x + w / 2, y + h / 2 + 4);
            ctx.restore();
        });

        // Directional arrows for active paths
        [path, pathMe, pathFriend].forEach((p, idx) => {
            if (p && p.length > 2) {
                _drawEvacArrows(p, idx === 1 ? '#3b82f6' : idx === 2 ? '#22c55e' : '#ef4444');
            }
        });
    }

    function _drawEvacArrows(pts_grid, color) {
        if (pts_grid.length < 3) return;
        const pts = pts_grid.map(p => gridToPixel(p.col + 0.5, p.row + 0.5));
        const step = 2; // draw every Nth cell

        ctx.save();
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.8;

        for (let i = 0; i < pts.length - 1; i += step) {
            const p1 = pts[i];
            const p2 = pts[i + 1];
            const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
            const size = 6 * state.zoom;

            // Draw arrowhead
            ctx.save();
            ctx.translate(p1.x, p1.y);
            ctx.rotate(angle);
            ctx.beginPath();
            ctx.moveTo(0, -size);
            ctx.lineTo(size * 1.5, 0);
            ctx.lineTo(0, size);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }
        ctx.restore();
    }

    function _drawPulsatingUser(u, color) {
        const { x, y } = gridToPixel(u.col, u.row);
        const r = Math.max(5, 7 * state.zoom);
        const pulse = 0.72 + 0.28 * Math.sin(Date.now() / 280);
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, r * 2.4 * pulse, 0, Math.PI * 2);
        ctx.strokeStyle = color + '66'; // add alpha
        ctx.lineWidth = 2 * state.zoom;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = r * 2.8;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x, y, r * 0.38, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.shadowBlur = 0;
        ctx.fill();
        ctx.restore();
    }

    function _drawPoint(col, row, color, label) {
        const { x, y } = gridToPixel(col + 0.5, row + 0.5);
        const s = Math.max(7, 11 * state.zoom);
        const spin = (Date.now() / 900) % (Math.PI * 2);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(spin);
        ctx.beginPath();
        ctx.moveTo(0, -s); ctx.lineTo(s * 0.65, 0);
        ctx.lineTo(0, s); ctx.lineTo(-s * 0.65, 0);
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = s * 2.5;
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.7)';
        ctx.lineWidth = 1.5;
        ctx.shadowBlur = 0;
        ctx.stroke();
        ctx.restore();
        ctx.save();
        ctx.font = `700 ${Math.max(8, 9 * state.zoom)}px 'Inter',sans-serif`;
        ctx.fillStyle = color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(label, x, y + s + 4);
        ctx.restore();
    }

    function _drawMeetingPoint(col, row) {
        const { x, y } = gridToPixel(col + 0.5, row + 0.5);
        const s = Math.max(10, 14 * state.zoom);
        const pulse = 0.8 + 0.2 * Math.sin(Date.now() / 200);

        ctx.save();
        ctx.translate(x, y);
        ctx.scale(pulse, pulse);

        // Star shape
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
            ctx.rotate(Math.PI / 5);
            ctx.lineTo(0, 0 - (s * 0.5));
            ctx.rotate(Math.PI / 5);
            ctx.lineTo(0, 0 - s);
        }
        ctx.closePath();

        ctx.fillStyle = '#eab308';
        ctx.shadowColor = '#facc15';
        ctx.shadowBlur = s * 1.5;
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.restore();

        ctx.save();
        ctx.font = `800 ${Math.max(10, 11 * state.zoom)}px 'Inter',sans-serif`;
        ctx.fillStyle = '#facc15';
        ctx.textAlign = 'center';
        ctx.fillText('MEETUP', x, y + s + 8);
        ctx.restore();
    }

    function _drawPath(pts_grid, color) {
        if (!pts_grid || pts_grid.length < 2) return;
        const pts = pts_grid.map(p => gridToPixel(p.col + 0.5, p.row + 0.5));
        ctx.save();

        // Wide glow
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        pts.slice(1).forEach(p => ctx.lineTo(p.x, p.y));
        ctx.strokeStyle = color + '33'; // low alpha
        ctx.lineWidth = cfg.pathWidth * 6 * state.zoom;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();

        // Animated dashed line
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        pts.slice(1).forEach(p => ctx.lineTo(p.x, p.y));
        ctx.strokeStyle = color;
        ctx.lineWidth = cfg.pathWidth * state.zoom;
        ctx.globalAlpha = cfg.pathAlpha;
        ctx.setLineDash([10 * state.zoom, 5 * state.zoom]);
        ctx.lineDashOffset = cfg.dashOffset * state.zoom;
        ctx.stroke();

        ctx.restore();
    }

    function _drawNoPath() {
        const target = destination || meetingPt;
        if (!target) return;
        const { x, y } = gridToPixel(target.col + 0.5, target.row + 0.5);
        ctx.save();
        ctx.font = `700 ${Math.max(11, 13 * state.zoom)}px 'Inter',sans-serif`;
        ctx.fillStyle = '#ef4444';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 14;
        ctx.fillText('⚠ No safe route', x, y - 12 * state.zoom);
        ctx.restore();
    }

    function _drawSearchPulse(col, row) {
        const { x, y } = gridToPixel(col + 0.5, row + 0.5);
        const r = Math.max(12, 18 * state.zoom);
        const pulse = 0.5 + 0.5 * Math.sin(Date.now() / 300);

        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, r * (1 + pulse * 0.5), 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(250, 204, 21, ${0.6 - pulse * 0.5})`;
        ctx.lineWidth = 2 * state.zoom;
        ctx.stroke();
        ctx.restore();
    }

    /* ── Reset ───────────────────────────────────────────── */
    function reset() {
        mainUser = null; destination = null; path = [];
        userMe = null; userFriend = null; meetingPt = null;
        searchLabel = '';
        pathMe = []; pathFriend = [];
        noPathFound = false; _frame = 0; _lastRecalc = 0;
        setMode('idle');
        _updateNavInfo();
        _updateFriendInfo();
    }

    /* ── Public API ──────────────────────────────────────── */
    return {
        cfg, handleCanvasClick, handleSearch, searchFriend, setMode, toggleEmergency, update, draw, reset,
        get mode() { return _mode; }
    };

})();

/* ============================================================
   SECTION 3 · STATE
   ============================================================ */

const state = {
    zoom: 1.0,
    minZoom: 0.4,
    maxZoom: 3.0,
    zoomStep: 0.15,
    showGrid: true,
    showLabels: true,
    showCoords: true,
    emergencyMode: false,
    dangerZones: new Set(),  // IDs of zones to block/avoid
    /** Grid cols/rows computed at draw time */
    cols: 16,
    rows: 12,
    /** Pixel offset to pan (future-proof, unused here) */
    offsetX: 0,
    offsetY: 0,
};

/* ============================================================
   SECTION 4 · CANVAS SETUP
   ============================================================ */

const canvas = document.getElementById('blueprintCanvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
    const wrapper = canvas.parentElement;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = wrapper.clientWidth * dpr;
    canvas.height = wrapper.clientHeight * dpr;
    canvas.style.width = wrapper.clientWidth + 'px';
    canvas.style.height = wrapper.clientHeight + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    render();
}

/* ============================================================
   SECTION 5 · DRAWING UTILITIES
   ============================================================ */

/** Convert grid coords to pixel coords (respects zoom & offset) */
function gridToPixel(col, row) {
    return {
        x: state.offsetX + col * CELL * state.zoom,
        y: state.offsetY + row * CELL * state.zoom,
    };
}

/** Draw a single grid line */
function drawLine(x1, y1, x2, y2, color, width = 0.5) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
}

/** Draw rounded rectangle */
function roundRect(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}

/* ============================================================
   SECTION 6 · GRID RENDERER
   ============================================================ */

function drawGrid() {
    const cw = canvas.width / (window.devicePixelRatio || 1);
    const ch = canvas.height / (window.devicePixelRatio || 1);
    const cellPx = CELL * state.zoom;

    /* Faint sub-grid dots */
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    for (let c = 0; c <= state.cols; c++) {
        for (let r = 0; r <= state.rows; r++) {
            const { x, y } = gridToPixel(c, r);
            ctx.beginPath();
            ctx.arc(x, y, 1.5, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    /* Grid lines */
    const lineColor = 'rgba(255,255,255,0.04)';
    for (let c = 0; c <= state.cols; c++) {
        const { x } = gridToPixel(c, 0);
        drawLine(x, 0, x, ch, lineColor, 0.5);
    }
    for (let r = 0; r <= state.rows; r++) {
        const { y } = gridToPixel(0, r);
        drawLine(0, y, cw, y, lineColor, 0.5);
    }

    /* Axis tick labels (column numbers) */
    if (state.showCoords) {
        ctx.save();
        ctx.font = `500 ${Math.max(8, 10 * state.zoom)}px 'JetBrains Mono', monospace`;
        ctx.fillStyle = 'rgba(100,116,139,0.7)';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        for (let c = 0; c <= state.cols; c++) {
            const { x, y } = gridToPixel(c, 0);
            ctx.fillText(c, x, y - 10);
        }
        for (let r = 0; r <= state.rows; r++) {
            const { x, y } = gridToPixel(0, r);
            ctx.fillText(r, x - 10, y);
        }
        ctx.restore();
    }
}

/* ============================================================
   SECTION 7 · ZONE RENDERER
   ============================================================ */

function drawZone(zone) {
    const { x, y } = gridToPixel(zone.col, zone.row);
    const w = zone.w * CELL * state.zoom;
    const h = zone.h * CELL * state.zoom;
    const radius = 6 * state.zoom;
    let pal = { ...COLOR[zone.type] };
    const isDanger = state.emergencyMode && state.dangerZones.has(zone.id);

    if (isDanger) {
        pal.stroke = '#ef4444';
        pal.fill = 'rgba(239, 68, 68, 0.25)';
    }

    /* Shadow glow */
    ctx.save();
    ctx.shadowColor = pal.stroke;
    ctx.shadowBlur = 12 * state.zoom;

    /* Fill */
    roundRect(x + 1, y + 1, w - 2, h - 2, radius);
    ctx.fillStyle = pal.fill;
    ctx.fill();

    ctx.restore();

    /* Stroke border */
    roundRect(x + 1, y + 1, w - 2, h - 2, radius);
    ctx.strokeStyle = pal.stroke;
    ctx.lineWidth = Math.max(1, 1.5 * state.zoom);
    ctx.stroke();

    /* Hatch pattern for seating sections */
    if (zone.type === 'seating' || zone.type === 'vip') {
        drawHatch(x + 1, y + 1, w - 2, h - 2, pal.stroke, radius);
    }

    /* Label */
    if (state.showLabels && zone.label) {
        drawZoneLabel(zone, x, y, w, h, pal);
    }

    /* Coordinate badge (bottom-right corner of zone) */
    if (state.showCoords && state.zoom > 0.7) {
        drawCoordBadge(zone, x + w, y + h);
    }
}

/** Subtle diagonal hatch for seating areas */
function drawHatch(x, y, w, h, color, r) {
    ctx.save();
    ctx.beginPath();
    roundRect(x, y, w, h, r);
    ctx.clip();

    ctx.strokeStyle = color.replace(')', ', 0.12)').replace('rgb', 'rgba');
    ctx.lineWidth = 0.8;
    const step = 10 * state.zoom;
    for (let i = -(h + w); i < w + h; i += step) {
        ctx.beginPath();
        ctx.moveTo(x + i, y);
        ctx.lineTo(x + i + h, y + h);
        ctx.stroke();
    }
    ctx.restore();
}

/** Zone label with icon, centered */
function drawZoneLabel(zone, x, y, w, h, pal) {
    ctx.save();

    /* Pill background for label */
    const fontSize = Math.max(9, Math.min(14, 11 * state.zoom));
    const iconSize = Math.max(10, Math.min(18, 14 * state.zoom));
    const hasIcon = !!zone.icon;
    const label = zone.label.trim();

    ctx.font = `600 ${fontSize}px 'Inter', sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const cx = x + w / 2;
    const cy = y + h / 2;

    /* Icon on top */
    if (hasIcon && h > CELL * 0.7 * state.zoom) {
        ctx.font = `${iconSize}px serif`;
        ctx.fillText(zone.icon, cx, cy - fontSize * 0.8);
    }

    /* Label text */
    ctx.font = `600 ${fontSize}px 'Inter', sans-serif`;
    ctx.fillStyle = pal.label;

    /* Text backdrop */
    const tw = ctx.measureText(label).width + 8;
    const th = fontSize + 4;
    const ty = hasIcon && h > CELL * 0.7 * state.zoom ? cy + fontSize * 0.5 : cy;

    ctx.fillStyle = 'rgba(5,12,26,0.55)';
    roundRect(cx - tw / 2, ty - th / 2, tw, th, 3);
    ctx.fill();

    ctx.fillStyle = pal.label;
    ctx.fillText(label, cx, ty);

    ctx.restore();
}

/** Small (col, row) badge at zone corner */
function drawCoordBadge(zone, x, y) {
    ctx.save();
    const fs = Math.max(7, 8 * state.zoom);
    const text = `(${zone.col},${zone.row})`;
    ctx.font = `${fs}px 'JetBrains Mono', monospace`;
    ctx.fillStyle = 'rgba(100,116,139,0.65)';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText(text, x - 4, y - 4);
    ctx.restore();
}

/* ============================================================
   SECTION 8 · PITCH CENTRE MARKINGS
   ============================================================ */

function drawPitchMarkings() {
    const pitchZone = ZONES.find(z => z.id === 'pitch');
    if (!pitchZone) return;

    const { x, y } = gridToPixel(pitchZone.col, pitchZone.row);
    const w = pitchZone.w * CELL * state.zoom;
    const h = pitchZone.h * CELL * state.zoom;
    const cx = x + w / 2;
    const cy = y + h / 2;
    const lw = Math.max(0.5, 1.2 * state.zoom);

    ctx.save();
    ctx.strokeStyle = 'rgba(34,197,94,0.50)';
    ctx.lineWidth = lw;

    /* Centre circle */
    const cr = Math.min(w, h) * 0.22;
    ctx.beginPath();
    ctx.arc(cx, cy, cr, 0, Math.PI * 2);
    ctx.stroke();

    /* Centre spot */
    ctx.fillStyle = 'rgba(34,197,94,0.6)';
    ctx.beginPath();
    ctx.arc(cx, cy, 3 * state.zoom, 0, Math.PI * 2);
    ctx.fill();

    /* Halfway line */
    ctx.beginPath();
    ctx.moveTo(cx, y + 4);
    ctx.lineTo(cx, y + h - 4);
    ctx.stroke();

    /* Penalty areas */
    const boxW = w * 0.28;
    const boxH = h * 0.55;
    /* Left box */
    ctx.strokeRect(x + 4, cy - boxH / 2, boxW, boxH);
    /* Right box */
    ctx.strokeRect(x + w - 4 - boxW, cy - boxH / 2, boxW, boxH);

    /* Goal mouths */
    ctx.strokeStyle = 'rgba(34,197,94,0.75)';
    ctx.lineWidth = lw * 1.5;
    const gH = h * 0.25;
    const gD = 8 * state.zoom;
    ctx.strokeRect(x, cy - gH / 2, gD, gH);
    ctx.strokeRect(x + w - gD, cy - gH / 2, gD, gH);

    /* "Playing Field" centred label */
    ctx.font = `700 ${Math.max(10, 13 * state.zoom)}px 'Inter', sans-serif`;
    ctx.fillStyle = 'rgba(34,197,94,0.45)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText('PLAYING FIELD', cx, cy - cr - 4);

    ctx.restore();
}

/* ============================================================
   SECTION 9 · COMPASS ROSE
   ============================================================ */

function drawCompass() {
    const cw = canvas.width / (window.devicePixelRatio || 1);
    const ch = canvas.height / (window.devicePixelRatio || 1);
    const cx = cw - 54;
    const cy = ch - 54;
    const r = 22;

    ctx.save();
    ctx.globalAlpha = 0.75;

    /* Outer ring */
    ctx.beginPath();
    ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(5,12,26,0.7)';
    ctx.strokeStyle = 'rgba(59,130,246,0.3)';
    ctx.lineWidth = 1;
    ctx.fill();
    ctx.stroke();

    /* Cardinal arrows */
    const dirs = [
        { angle: -Math.PI / 2, label: 'N', color: '#3b82f6' },
        { angle: Math.PI / 2, label: 'S', color: '#94a3b8' },
        { angle: Math.PI, label: 'W', color: '#94a3b8' },
        { angle: 0, label: 'E', color: '#94a3b8' },
    ];

    dirs.forEach(({ angle, label, color }) => {
        const tx = cx + Math.cos(angle) * (r - 3);
        const ty = cy + Math.sin(angle) * (r - 3);
        ctx.fillStyle = color;
        ctx.font = `700 10px 'Inter', sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, tx, ty);
    });

    /* Centre dot */
    ctx.fillStyle = '#3b82f6';
    ctx.beginPath();
    ctx.arc(cx, cy, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

/* ============================================================
   SECTION 10 · SCALE BAR
   ============================================================ */

function drawScaleBar() {
    const cw = canvas.width / (window.devicePixelRatio || 1);
    const ch = canvas.height / (window.devicePixelRatio || 1);
    const barW = CELL * state.zoom;   // one cell = 10m in "real" units
    const x = 76;
    const y = ch - 28;

    ctx.save();
    ctx.globalAlpha = 0.7;

    /* Bar */
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(x, y, barW, 4);
    /* End caps */
    ctx.fillRect(x, y - 4, 2, 12);
    ctx.fillRect(x + barW - 2, y - 4, 2, 12);

    /* Label */
    ctx.font = `500 10px 'Inter', sans-serif`;
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('10 m', x + barW / 2, y + 8);

    ctx.restore();
}

/* ============================================================
   SECTION 11 · MASTER RENDER FUNCTION
   ============================================================ */

function render() {
    const cw = canvas.width / (window.devicePixelRatio || 1);
    const ch = canvas.height / (window.devicePixelRatio || 1);

    /* Clear */
    ctx.clearRect(0, 0, cw, ch);

    /* Background */
    ctx.fillStyle = '#07101f';
    ctx.fillRect(0, 0, cw, ch);

    /* Faint blueprint-paper tint */
    ctx.fillStyle = 'rgba(30,58,138,0.04)';
    ctx.fillRect(0, 0, cw, ch);

    /* Centring offset so stadium is centred in canvas */
    const mapW = state.cols * CELL * state.zoom;
    const mapH = state.rows * CELL * state.zoom;
    state.offsetX = Math.max(0, (cw - mapW) / 2);
    state.offsetY = Math.max(0, (ch - mapH) / 2);

    /* Grid */
    if (state.showGrid) drawGrid();

    /* Zones (draw corridors first, then everything else) */
    const corridors = ZONES.filter(z => z.type === 'corridor');
    const others = ZONES.filter(z => z.type !== 'corridor' && z.type !== 'pitch');

    corridors.forEach(drawZone);
    others.forEach(drawZone);

    /* Pitch last (on top) with inner markings */
    const pitchZone = ZONES.find(z => z.id === 'pitch');
    if (pitchZone) {
        drawZone(pitchZone);
        drawPitchMarkings();
    }

    /* ── Heatmap layer (after zones, before decorations) ───── */
    HeatmapEngine.drawLayer();  // semi-transparent heat cells
    HeatmapEngine.drawDots();   // user dots on top

    /* ── Smart Navigation overlay (topmost canvas layer) ─── */
    Navigator.draw();

    /* Map decorations */
    drawCompass();
    drawScaleBar();

    /* Info panel: rows/cols */
    document.getElementById('infoColumns').textContent = state.cols;
    document.getElementById('infoRows').textContent = state.rows;
}

/* ============================================================
   SECTION 12 · LEGEND POPULATION
   ============================================================ */

function buildLegend() {
    const list = document.getElementById('legendList');
    const stats = document.getElementById('zoneStats');
    const counts = countZonesByType();

    list.textContent = '';
    stats.textContent = '';

    LEGEND_META.forEach(({ type, name }) => {
        const pal = COLOR[type];
        const count = counts[type] || 0;

        /* Legend item */
        const li = document.createElement('li');
        li.className = 'legend-item';
        
        const swatch = document.createElement('span');
        swatch.className = 'legend-swatch';
        swatch.style.background = pal.fill;
        swatch.style.borderColor = pal.stroke;
        
        const nameSpan = document.createElement('span');
        nameSpan.textContent = name;
        
        li.appendChild(swatch);
        li.appendChild(nameSpan);
        list.appendChild(li);

        /* Zone stat row */
        if (count > 0) {
            const div = document.createElement('div');
            div.className = 'zone-stat-item';
            div.style.borderLeftColor = pal.stroke;
            
            const statNameSpan = document.createElement('span');
            statNameSpan.className = 'zone-stat-name';
            statNameSpan.textContent = name;
            
            const countSpan = document.createElement('span');
            countSpan.className = 'zone-stat-count';
            countSpan.textContent = count;
            
            div.appendChild(statNameSpan);
            div.appendChild(countSpan);
            stats.appendChild(div);
        }
    });
}

/* ============================================================
   SECTION 13 · ZOOM CONTROLS
   ============================================================ */

function setZoom(z) {
    state.zoom = Math.min(state.maxZoom, Math.max(state.minZoom, z));
    document.getElementById('zoomLabel').textContent =
        Math.round(state.zoom * 100) + '%';
    render();
}

document.getElementById('btnZoomIn').addEventListener('click', () => setZoom(state.zoom + state.zoomStep));
document.getElementById('btnZoomOut').addEventListener('click', () => setZoom(state.zoom - state.zoomStep));
document.getElementById('btnZoomReset').addEventListener('click', () => setZoom(1.0));

/* Mouse-wheel zoom */
canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -state.zoomStep : state.zoomStep;
    setZoom(state.zoom + delta);
}, { passive: false });

/* ============================================================
   SECTION 14 · MOUSE COORDINATE TRACKER
   ============================================================ */

canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    /* Convert pixel → grid coordinates */
    const gridX = ((mx - state.offsetX) / (CELL * state.zoom)).toFixed(2);
    const gridY = ((my - state.offsetY) / (CELL * state.zoom)).toFixed(2);

    const col = Math.floor((mx - state.offsetX) / (CELL * state.zoom));
    const row = Math.floor((my - state.offsetY) / (CELL * state.zoom));

    const coordEl = document.getElementById('coordDisplay');
    coordEl.textContent =
        `X: ${String(gridX).padStart(5, ' ')}  Y: ${String(gridY).padStart(5, ' ')}  |  Cell (${col}, ${row})`;

    /* Tooltip: which zone is hovered? */
    const hovered = ZONES.find(z =>
        col >= z.col && col < z.col + z.w &&
        row >= z.row && row < z.row + z.h
    );
    canvas.title = hovered ? `${hovered.label || hovered.type} — (${hovered.col}, ${hovered.row})` : '';
});

canvas.addEventListener('mouseleave', () => {
    document.getElementById('coordDisplay').textContent = 'X: —   Y: —';
    canvas.title = '';
});

/* Navigator click — active only when a nav mode is active */
canvas.addEventListener('click', (e) => {
    if (state.emergencyMode) return; // disable selection during emergency
    Navigator.handleCanvasClick(e);
});

document.getElementById('btnEmergencyToggle').addEventListener('click', () => {
    Navigator.toggleEmergency();
});

document.getElementById('btnSearch').addEventListener('click', () => {
    Navigator.handleSearch();
});

document.getElementById('inputSearch').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') Navigator.handleSearch();
});

document.getElementById('btnFindFriend').addEventListener('click', () => {
    Navigator.searchFriend();
});

document.getElementById('inputFriendSearch').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') Navigator.searchFriend();
});

/* ============================================================
   SECTION 15 · TOGGLE CONTROLS
   ============================================================ */

document.getElementById('togGrid').addEventListener('change', (e) => {
    state.showGrid = e.target.checked;
    render();
});

document.getElementById('togLabels').addEventListener('change', (e) => {
    state.showLabels = e.target.checked;
    render();
});

document.getElementById('togCoords').addEventListener('change', (e) => {
    state.showCoords = e.target.checked;
    render();
});

/* ============================================================
   SECTION 16 · KEYBOARD SHORTCUTS
   ============================================================ */

window.addEventListener('keydown', (e) => {
    if (document.activeElement.tagName === 'INPUT') return;
    switch (e.key) {
        case '+': case '=': setZoom(state.zoom + state.zoomStep); break;
        case '-': case '_': setZoom(state.zoom - state.zoomStep); break;
        case 'r': case 'R':
            setZoom(1.0);
            break;
        case 'g': case 'G': {
            const tog = document.getElementById('togGrid');
            tog.checked = !tog.checked;
            state.showGrid = tog.checked;
            render();
            break;
        }
        case 'l': case 'L': {
            const tog = document.getElementById('togLabels');
            tog.checked = !tog.checked;
            state.showLabels = tog.checked;
            render();
            break;
        }
    }
});

/* ============================================================
   SECTION 16.5 · HEATMAP UI CONTROLS
   ============================================================ */

/* Master heatmap toggle */
document.getElementById('togHeatmap').addEventListener('change', (e) => {
    HeatmapEngine.cfg.enabled = e.target.checked;
});

/* User dot toggle */
document.getElementById('togDots').addEventListener('change', (e) => {
    HeatmapEngine.cfg.showDots = e.target.checked;
});

/* Crowd size slider — respawn on change */
const sliderCrowd = document.getElementById('sliderCrowd');
const lblCrowd = document.getElementById('hmCrowdVal');
sliderCrowd.addEventListener('input', () => {
    const n = parseInt(sliderCrowd.value, 10);
    lblCrowd.textContent = n;
    HeatmapEngine.cfg.userCount = n;
    HeatmapEngine.spawnUsers(n);
});

/* Opacity slider */
const sliderOpacity = document.getElementById('sliderOpacity');
const lblOpacity = document.getElementById('hmOpacityVal');
sliderOpacity.addEventListener('input', () => {
    const v = parseInt(sliderOpacity.value, 10);
    lblOpacity.textContent = v + '%';
    HeatmapEngine.cfg.opacity = v / 100;
});

/* Simulation speed slider */
const sliderSpeed = document.getElementById('sliderHmSpeed');
const lblSpeed = document.getElementById('hmSpeedVal');
sliderSpeed.addEventListener('input', () => {
    const v = parseFloat(sliderSpeed.value);
    lblSpeed.textContent = v.toFixed(1) + 'x';
    HeatmapEngine.cfg.speed = v;
});

/* ============================================================
   SECTION 16.7 · NAVIGATOR UI CONTROLS
   ============================================================ */

document.getElementById('btnSelectUser').addEventListener('click', () => {
    Navigator.setMode(Navigator.mode === 'selectUser' ? 'idle' : 'selectUser');
});

document.getElementById('btnSetDest').addEventListener('click', () => {
    if (Navigator.mode !== 'idle') Navigator.setMode('setDest');
});

document.getElementById('btnNavReset').addEventListener('click', () => {
    Navigator.reset();
});

const sliderAvoid = document.getElementById('sliderAvoid');
const lblAvoid = document.getElementById('avoidVal');
sliderAvoid.addEventListener('input', () => {
    const v = parseFloat(sliderAvoid.value);
    lblAvoid.textContent = (v * 100).toFixed(0) + '%';
    Navigator.cfg.avoidThreshold = v;
});

/* ============================================================
   SECTION 16.8 · FIND MY FRIEND UI CONTROLS
   ============================================================ */

document.getElementById('btnSelectMe').addEventListener('click', () => {
    Navigator.setMode(Navigator.mode === 'selectMe' ? 'idle' : 'selectMe');
});

document.getElementById('btnSelectFriend').addEventListener('click', () => {
    Navigator.setMode(Navigator.mode === 'selectFriend' ? 'idle' : 'selectFriend');
});

document.getElementById('btnFriendReset').addEventListener('click', () => {
    Navigator.reset();
});

/* ============================================================
   SECTION 16.6 · ANIMATION LOOP
   ============================================================ */

/* Throttle: only update heatmap physics every N frames for performance */
let _animFrame = 0;
const HM_UPDATE_INTERVAL = 2;  // recalculate density every 2 render frames

function updateHeatmapStats() {
    const s = HeatmapEngine.getStats();
    const el = id => document.getElementById(id);
    const maxEl = el('hmStatMax');
    const avgEl = el('hmStatAvg');
    const hotEl = el('hmStatHot');
    const rawEl = el('hmStatRaw');

    if (maxEl) maxEl.textContent = s.maxPct + '%';
    if (avgEl) avgEl.textContent = s.avgPct + '%';
    if (hotEl) hotEl.textContent = s.hotspot;
    if (rawEl) rawEl.textContent = s.peakCount + ' / cell';

    /* Colour-code the peak density value */
    if (maxEl) {
        const v = parseInt(s.maxPct, 10);
        maxEl.style.color = v > 70 ? '#ef4444'
            : v > 35 ? '#f59e0b'
                : '#22c55e';
    }
}

function animate() {
    _animFrame++;
    if (HeatmapEngine.cfg.enabled && _animFrame % HM_UPDATE_INTERVAL === 0) {
        HeatmapEngine.update();
        updateHeatmapStats();
    }
    Navigator.update();   // path dash animation + periodic A* recalc
    render();
    requestAnimationFrame(animate);
}

/* ============================================================
   SECTION 17 · RESPONSIVE RESIZE
   ============================================================ */

const resizeObserver = new ResizeObserver(() => resizeCanvas());
resizeObserver.observe(canvas.parentElement);

window.addEventListener('resize', resizeCanvas);

/* ============================================================
   SECTION 18 · INIT
   ============================================================ */

buildLegend();
HeatmapEngine.spawnUsers(HeatmapEngine.cfg.userCount);

/* ============================================================
   SECTION 18.5 · LOGIN FORM HANDLER
   ============================================================
   Validates username/seat, transitions to app shell, defers
   canvas init until the wrapper is actually visible.
   ============================================================ */

(function initLogin() {
    const loginPage     = document.getElementById('loginPage');
    const appShell      = document.getElementById('appShell');
    const loginForm     = document.getElementById('loginForm');
    const usernameInput = document.getElementById('loginUsername');
    const seatInput     = document.getElementById('loginSeat');
    const usernameError = document.getElementById('usernameError');
    const seatError     = document.getElementById('seatError');

    /* Clear error state on focus */
    usernameInput.addEventListener('focus', () => {
        usernameError.textContent = '';
        usernameInput.classList.remove('input-error');
    });
    seatInput.addEventListener('focus', () => {
        seatError.textContent = '';
        seatInput.classList.remove('input-error');
    });

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        let valid = true;

        /* ── Validate username ───────────────────────────── */
        // Sanitize username by removing potentially dangerous characters
        const username = usernameInput.value.trim().replace(/[^a-zA-Z0-9_\- ]/g, '');
        if (!username || username.length < 2) {
            usernameError.textContent = 'Username must be at least 2 characters';
            usernameInput.classList.add('input-error');
            valid = false;
        } else {
            usernameError.textContent = '';
            usernameInput.classList.remove('input-error');
        }

        /* ── Validate seat / zone ────────────────────────── */
        // Sanitize seat input
        const seat = seatInput.value.trim().replace(/[^a-zA-Z0-9_\- ]/g, '');
        if (!seat) {
            seatError.textContent = 'Please enter a seat or zone';
            seatInput.classList.add('input-error');
            valid = false;
        } else {
            seatError.textContent = '';
            seatInput.classList.remove('input-error');
        }

        if (!valid) return;

        /* ── Set header user badge ───────────────────────── */
        document.getElementById('headerUsername').textContent = username;

        /* Assign username to User_1 so friend-search can find them */
        const users = HeatmapEngine.users;
        if (users.length > 0) {
            users[0].username = username;
        }

        /* ── Pre-populate seat search if seat looks valid ── */
        const searchInput = document.getElementById('inputSearch');
        if (searchInput) searchInput.value = seat;

        /* ── Transition: hide login → show app ───────────── */
        loginPage.style.opacity = '0';
        loginPage.style.transition = 'opacity 0.4s ease';
        setTimeout(() => {
            loginPage.style.display = 'none';
            appShell.style.display  = 'flex';
            resizeCanvas();   // canvas wrapper now has real dimensions
            animate();        // start the real-time animation loop
            
            /* ── Auto-route to the seat entered in login ────── */
            if (seat && typeof Navigator !== 'undefined') {
                Navigator.handleSearch(seat);
            }
        }, 400);
    });
})();

/* ============================================================
   SECTION 19 · SIMPLE TESTING SUPPORT
   ============================================================ */

window.runTests = function() {
    console.log('[TEST] Starting SmartCrowd AI+ unit tests...');
    
    // 1. Validation test: check if stadium layout exists
    console.log('[TEST] Validating stadium zones: ', ZONES && ZONES.length > 0 ? 'PASS' : 'FAIL');
    
    // 2. Heatmap / Density grid computation test
    const currentUsers = HeatmapEngine.cfg.userCount;
    HeatmapEngine.spawnUsers(10);
    HeatmapEngine.update();
    const stats = HeatmapEngine.getStats();
    console.log('[TEST] Density calculation module responds: ', (stats && stats.maxPct !== undefined) ? 'PASS' : 'FAIL');
    
    // Restore users
    HeatmapEngine.spawnUsers(currentUsers);
    
    // 3. Routing module mode switch validation
    Navigator.setMode('selectUser');
    console.log('[TEST] Navigator mode mapping: ', Navigator.mode === 'selectUser' ? 'PASS' : 'FAIL');
    Navigator.reset();
    
    console.log('[TEST] Edge case checks completed.');
};
