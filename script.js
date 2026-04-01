/* =========================================
   IoT Smart Classroom — Simulation Engine
   ========================================= */

// ---- STATE ----
const state = {
    sensors: {
        temperature: 26,
        humidity: 55,
        airQuality: 180,
        light: 450,
        occupancy: false,
    },
    relays: { 1: false, 2: false, 3: false, 4: false },
    automationEnabled: true,
    battery: 87,
    logs: [],
};

// ---- SENSOR SIMULATION ----
const SENSOR_CFG = {
    temperature: { min: 18, max: 45, drift: 0.4, target: 28, barMax: 50 },
    humidity:    { min: 20, max: 95, drift: 0.6, target: 55, barMax: 100 },
    airQuality:  { min: 50, max: 800, drift: 8, target: 200, barMax: 1000 },
    light:       { min: 30, max: 950, drift: 15, target: 400, barMax: 1000 },
};

function simulateSensor(key) {
    const cfg = SENSOR_CFG[key];
    const current = state.sensors[key];
    // Random walk biased toward target
    const bias = (cfg.target - current) * 0.02;
    const noise = (Math.random() - 0.5) * cfg.drift;
    let next = current + bias + noise;
    // Keep within bounds
    next = Math.max(cfg.min, Math.min(cfg.max, next));
    // If relay states affect sensors
    if (key === 'temperature') {
        if (state.relays[3]) next -= 0.35;  // AC cools
        if (state.relays[2]) next -= 0.08;  // Fan cools slightly
    }
    if (key === 'humidity') {
        if (state.relays[3]) next -= 0.2;
    }
    if (key === 'airQuality') {
        if (state.relays[2]) next -= 3;  // Fan helps air quality
    }
    if (key === 'light') {
        if (state.relays[1]) next += 40;  // Lights add lux
        else next -= 10;
    }
    state.sensors[key] = Math.max(cfg.min, Math.min(cfg.max, next));
}

function simulateOccupancy() {
    // oscillate randomly; more likely occupied during simulation
    if (Math.random() < 0.03) {
        state.sensors.occupancy = !state.sensors.occupancy;
        const occ = state.sensors.occupancy;
        addLog(occ ? 'success' : 'warning', 'fa-person-walking',
            occ ? 'Motion detected — occupancy ON' : 'No motion — occupancy OFF');
    }
}

function simulateBattery() {
    if (Math.random() < 0.1) {
        state.battery = Math.max(5, state.battery - 0.1);
    }
}

// ---- UPDATE UI ----
function updateSensorUI() {
    // Temperature
    const t = state.sensors.temperature;
    document.getElementById('val-temp').textContent = t.toFixed(1);
    document.getElementById('bar-temp').style.width = `${(t / SENSOR_CFG.temperature.barMax) * 100}%`;
    setSensorStatus('status-temp', t > 35 ? 'danger' : t > 30 ? 'warning' : 'normal',
        t > 35 ? 'Too Hot!' : t > 30 ? 'Warm' : 'Normal');

    // Humidity
    const h = state.sensors.humidity;
    document.getElementById('val-humidity').textContent = h.toFixed(1);
    document.getElementById('bar-humidity').style.width = `${(h / SENSOR_CFG.humidity.barMax) * 100}%`;
    setSensorStatus('status-humidity', h > 80 ? 'warning' : h < 30 ? 'warning' : 'normal',
        h > 80 ? 'Too Humid' : h < 30 ? 'Too Dry' : 'Normal');

    // Air Quality
    const a = state.sensors.airQuality;
    document.getElementById('val-airq').textContent = Math.round(a);
    document.getElementById('bar-airq').style.width = `${(a / SENSOR_CFG.airQuality.barMax) * 100}%`;
    setSensorStatus('status-airq', a > 500 ? 'danger' : a > 300 ? 'warning' : 'normal',
        a > 500 ? 'Hazardous' : a > 300 ? 'Moderate' : 'Good');

    // Light
    const l = state.sensors.light;
    document.getElementById('val-light').textContent = Math.round(l);
    document.getElementById('bar-light').style.width = `${(l / SENSOR_CFG.light.barMax) * 100}%`;
    setSensorStatus('status-light', l < 150 ? 'warning' : l > 800 ? 'warning' : 'normal',
        l < 150 ? 'Too Dark' : l > 800 ? 'Too Bright' : 'Normal');

    // Occupancy
    const occ = state.sensors.occupancy;
    document.getElementById('val-occupancy').textContent = occ ? 'Detected' : 'Empty';
    const dot = document.getElementById('occupancy-dot');
    dot.classList.toggle('active', occ);
    document.getElementById('occupancy-label').textContent = occ ? 'Motion Detected' : 'No Motion';
    setSensorStatus('status-occupancy', occ ? 'normal' : 'warning',
        occ ? 'Occupied' : 'Empty');
    document.getElementById('val-occupancy').style.fontSize = '1.6rem';

    // Battery
    document.getElementById('battery-level').textContent = state.battery.toFixed(0) + '%';
    const battIcon = document.querySelector('#battery-indicator i');
    if (state.battery > 70) battIcon.className = 'fas fa-battery-three-quarters';
    else if (state.battery > 40) battIcon.className = 'fas fa-battery-half';
    else if (state.battery > 15) battIcon.className = 'fas fa-battery-quarter';
    else battIcon.className = 'fas fa-battery-empty';
    document.getElementById('battery-indicator').style.color =
        state.battery < 20 ? '#ef4444' : state.battery < 40 ? '#f59e0b' : '#22c55e';
}

function setSensorStatus(id, level, text) {
    const el = document.getElementById(id);
    el.textContent = text;
    el.className = 'sensor-status' + (level !== 'normal' ? ' ' + level : '');
}

function updateRelayUI() {
    for (let ch = 1; ch <= 4; ch++) {
        const on = state.relays[ch];
        const card = document.getElementById(`relay-ch${ch}`);
        const icon = document.getElementById(`relay-icon-ch${ch}`);
        const status = document.getElementById(`relay-status-ch${ch}`);
        const toggle = document.getElementById(`toggle-ch${ch}`);
        card.classList.toggle('active', on);
        icon.classList.toggle('on', on);
        status.textContent = on ? 'ON' : 'OFF';
        status.classList.toggle('on', on);
        toggle.checked = on;
    }
    // Update architecture diagram relay nodes
    for (let i = 1; i <= 4; i++) {
        const archNode = document.getElementById(`arch-r${i}`);
        if (archNode) archNode.classList.toggle('active', state.relays[i]);
    }
}

// ---- RELAY CONTROL ----
function toggleRelay(ch) {
    state.relays[ch] = !state.relays[ch];
    const names = { 1: 'Lights', 2: 'Fan', 3: 'AC', 4: 'Projector' };
    const on = state.relays[ch];
    addLog(on ? 'success' : 'info',
        on ? 'fa-toggle-on' : 'fa-toggle-off',
        `${names[ch]} turned ${on ? 'ON' : 'OFF'} (CH${ch})`);
    showToast(on ? 'success' : 'info',
        `${names[ch]} ${on ? 'activated' : 'deactivated'}`);
    updateRelayUI();
}

window.toggleRelay = toggleRelay;

// ---- AUTOMATION ENGINE ----
function toggleAutomation() {
    state.automationEnabled = document.getElementById('toggle-auto').checked;
    addLog('info', 'fa-robot',
        `Smart Automation ${state.automationEnabled ? 'ENABLED' : 'DISABLED'}`);
    showToast('info', `Automation ${state.automationEnabled ? 'enabled' : 'disabled'}`);
}
window.toggleAutomation = toggleAutomation;

function runAutomation() {
    if (!state.automationEnabled) return;
    const t = state.sensors.temperature;
    const l = state.sensors.light;
    const a = state.sensors.airQuality;
    const occ = state.sensors.occupancy;
    const rules = document.querySelectorAll('.rule');

    // Rule 1: Temp > 30 → Fan + AC ON
    const r1 = t > 30;
    rules[0].classList.toggle('triggered', r1);
    if (r1 && (!state.relays[2] || !state.relays[3])) {
        if (!state.relays[2]) { state.relays[2] = true; addLog('success', 'fa-robot', 'Auto: Fan ON (temp > 30°C)'); }
        if (!state.relays[3]) { state.relays[3] = true; addLog('success', 'fa-robot', 'Auto: AC ON (temp > 30°C)'); }
    }
    if (!r1 && t < 26 && state.relays[3]) {
        state.relays[3] = false;
        addLog('info', 'fa-robot', 'Auto: AC OFF (temp < 26°C)');
    }

    // Rule 2: Light < 200 → Lights ON
    const r2 = l < 200;
    rules[1].classList.toggle('triggered', r2);
    if (r2 && !state.relays[1]) {
        state.relays[1] = true;
        addLog('success', 'fa-robot', 'Auto: Lights ON (low ambient light)');
    }
    if (!r2 && l > 500 && state.relays[1]) {
        state.relays[1] = false;
        addLog('info', 'fa-robot', 'Auto: Lights OFF (sufficient light)');
    }

    // Rule 3: No occupancy → All OFF
    const r3 = !occ;
    rules[2].classList.toggle('triggered', r3);
    if (r3) {
        let anyOn = false;
        for (let ch = 1; ch <= 4; ch++) {
            if (state.relays[ch]) { anyOn = true; state.relays[ch] = false; }
        }
        if (anyOn) addLog('warning', 'fa-robot', 'Auto: All appliances OFF (no occupancy)');
    }

    // Rule 4: AQI > 400 → Fan ON
    const r4 = a > 400;
    rules[3].classList.toggle('triggered', r4);
    if (r4 && !state.relays[2]) {
        state.relays[2] = true;
        addLog('success', 'fa-robot', 'Auto: Fan ON (poor air quality)');
    }

    updateRelayUI();
}

// ---- EVENT LOG ----
function addLog(type, icon, message) {
    const now = new Date();
    const time = now.toLocaleTimeString('en-US', { hour12: false });
    const entry = { type, icon, message, time };
    state.logs.unshift(entry);
    if (state.logs.length > 100) state.logs.pop();
    renderLog(entry);
}

function renderLog(entry) {
    const container = document.getElementById('event-log');
    const div = document.createElement('div');
    div.className = `log-entry ${entry.type}`;
    div.innerHTML = `
        <span class="log-time">${entry.time}</span>
        <span class="log-icon"><i class="fas ${entry.icon}"></i></span>
        <span class="log-msg">${entry.message}</span>
    `;
    container.prepend(div);
    // Limit DOM entries
    while (container.children.length > 50) container.lastChild.remove();
}

function clearLog() {
    state.logs = [];
    document.getElementById('event-log').innerHTML = '';
}
window.clearLog = clearLog;

// ---- TOAST ----
function showToast(type, message) {
    const container = document.getElementById('toast-container');
    const icons = { info: 'fa-circle-info', success: 'fa-circle-check', warning: 'fa-triangle-exclamation', danger: 'fa-circle-xmark' };
    const div = document.createElement('div');
    div.className = `toast ${type}`;
    div.innerHTML = `<i class="fas ${icons[type]}"></i><span>${message}</span>`;
    container.appendChild(div);
    setTimeout(() => div.remove(), 4000);
}

// ---- LIVE CLOCK ----
function updateClock() {
    const now = new Date();
    document.getElementById('live-clock').textContent =
        now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
}

// ---- CLASSROOM FLOOR PLAN CANVAS ----
function drawClassroom() {
    const canvas = document.getElementById('classroom-canvas');
    const container = document.getElementById('classroom-container');
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    ctx.clearRect(0, 0, W, H);

    // Background
    ctx.fillStyle = '#141929';
    ctx.fillRect(0, 0, W, H);

    // Grid pattern
    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    ctx.lineWidth = 1;
    const gridSize = 30;
    for (let x = 0; x < W; x += gridSize) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H; y += gridSize) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // Walls
    ctx.strokeStyle = 'rgba(99,102,241,0.4)';
    ctx.lineWidth = 3;
    ctx.strokeRect(20, 20, W - 40, H - 40);

    // Door
    ctx.fillStyle = 'rgba(34,197,94,0.3)';
    ctx.fillRect(W - 22, H * 0.4, 6, H * 0.2);
    ctx.fillStyle = 'rgba(34,197,94,0.7)';
    ctx.font = '10px JetBrains Mono';
    ctx.textAlign = 'center';
    ctx.fillText('DOOR', W - 19, H * 0.4 - 5);

    // Windows
    ctx.fillStyle = 'rgba(6,182,212,0.2)';
    for (let i = 0; i < 3; i++) {
        ctx.fillRect(22, 50 + i * (H * 0.22), 4, H * 0.15);
    }
    ctx.fillStyle = 'rgba(6,182,212,0.6)';
    ctx.save();
    ctx.translate(12, H * 0.35);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('WINDOWS', 0, 0);
    ctx.restore();

    // Teacher desk (front)
    ctx.fillStyle = 'rgba(139,92,246,0.15)';
    ctx.strokeStyle = 'rgba(139,92,246,0.4)';
    ctx.lineWidth = 1.5;
    ctx.fillRect(W * 0.3, 35, W * 0.4, 28);
    ctx.strokeRect(W * 0.3, 35, W * 0.4, 28);
    ctx.fillStyle = 'rgba(139,92,246,0.7)';
    ctx.font = '10px Inter';
    ctx.fillText('TEACHER DESK', W * 0.5, 53);

    // Student desks (4 rows × 3 cols)
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    const deskW = W * 0.18;
    const deskH = H * 0.1;
    const startX = W * 0.12;
    const startY = H * 0.3;
    const gapX = W * 0.26;
    const gapY = H * 0.16;
    for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 3; c++) {
            const dx = startX + c * gapX;
            const dy = startY + r * gapY;
            ctx.fillRect(dx, dy, deskW, deskH);
            ctx.strokeRect(dx, dy, deskW, deskH);
        }
    }
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.font = '9px Inter';
    ctx.fillText('STUDENT DESKS', W * 0.5, H * 0.28 - 2);

    // Whiteboard
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(W * 0.2, 22, W * 0.6, 6);
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.font = '9px Inter';
    ctx.fillText('WHITEBOARD / PROJECTOR SCREEN', W * 0.5, 18);

    // ---- Draw sensor/device markers ----
    const markers = [
        { x: W * 0.85, y: 45, color: '#22c55e', label: 'ESP32', icon: '⬢' },
        { x: W * 0.7, y: H * 0.15, color: '#f97316', label: 'DHT', icon: '🌡' },
        { x: W * 0.15, y: H * 0.5, color: '#8b5cf6', label: 'MQ135', icon: '💨' },
        { x: W * 0.85, y: H * 0.5, color: '#eab308', label: 'LDR', icon: '☀' },
        { x: W * 0.82, y: H * 0.82, color: '#06b6d4', label: 'IR', icon: '👁' },
        { x: W * 0.5, y: 45, color: '#ef4444', label: 'ESP-CAM', icon: '📷' },
    ];

    markers.forEach(m => {
        // Glow
        const grad = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, 22);
        grad.addColorStop(0, m.color + '40');
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(m.x, m.y, 22, 0, Math.PI * 2);
        ctx.fill();

        // Dot
        ctx.fillStyle = m.color;
        ctx.beginPath();
        ctx.arc(m.x, m.y, 7, 0, Math.PI * 2);
        ctx.fill();

        // Pulsing ring
        ctx.strokeStyle = m.color + '80';
        ctx.lineWidth = 1.5;
        const t = Date.now() / 1000;
        const pulseR = 7 + (Math.sin(t * 2 + m.x) + 1) * 6;
        ctx.globalAlpha = 0.3 + Math.sin(t * 2 + m.x) * 0.3;
        ctx.beginPath();
        ctx.arc(m.x, m.y, pulseR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;

        // Label
        ctx.fillStyle = m.color;
        ctx.font = 'bold 10px JetBrains Mono';
        ctx.textAlign = 'center';
        ctx.fillText(m.label, m.x, m.y + 22);
    });

    // Draw relay appliances
    const appliances = [
        { x: W * 0.3, y: H * 0.15, label: 'LIGHT', ch: 1, icon: '💡' },
        { x: W * 0.5, y: H * 0.55, label: 'FAN', ch: 2, icon: '🌀' },
        { x: W * 0.7, y: H * 0.85, label: 'AC', ch: 3, icon: '❄' },
        { x: W * 0.3, y: H * 0.85, label: 'PROJECTOR', ch: 4, icon: '📽' },
    ];

    appliances.forEach(a => {
        const on = state.relays[a.ch];
        const color = on ? '#22c55e' : '#475569';
        ctx.fillStyle = color + '20';
        ctx.beginPath();
        ctx.arc(a.x, a.y, 16, 0, Math.PI * 2);
        ctx.fill();

        if (on) {
            const grad = ctx.createRadialGradient(a.x, a.y, 0, a.x, a.y, 25);
            grad.addColorStop(0, '#22c55e30');
            grad.addColorStop(1, 'transparent');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(a.x, a.y, 25, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.fillStyle = color;
        ctx.font = '14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(a.icon, a.x, a.y + 5);

        ctx.font = 'bold 9px JetBrains Mono';
        ctx.fillStyle = color;
        ctx.fillText(a.label, a.x, a.y + 28);

        if (on) {
            ctx.font = 'bold 8px JetBrains Mono';
            ctx.fillStyle = '#22c55e';
            ctx.fillText('ON', a.x, a.y - 20);
        }
    });

    // Connection lines from ESP32 to sensors (dashed)
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(99,102,241,0.15)';
    ctx.lineWidth = 1;
    const esp = { x: W * 0.85, y: 45 };
    markers.forEach(m => {
        if (m.label === 'ESP32') return;
        ctx.beginPath();
        ctx.moveTo(esp.x, esp.y);
        ctx.lineTo(m.x, m.y);
        ctx.stroke();
    });
    ctx.setLineDash([]);
}

// ---- ESP-CAM SIMULATED FEED ----
let camFrame = 0;
function drawCamFeed() {
    const canvas = document.getElementById('cam-canvas');
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    camFrame++;

    // Dark classroom view simulation
    ctx.fillStyle = state.relays[1] ? '#2a2e42' : '#15182a';
    ctx.fillRect(0, 0, W, H);

    // "Room" perspective lines
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    // Floor grid perspective
    for (let i = 0; i < 10; i++) {
        const y = H * 0.4 + i * (H * 0.06);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
    }
    for (let i = 0; i < 8; i++) {
        const x = W * 0.1 + i * (W * 0.12);
        ctx.beginPath();
        ctx.moveTo(W / 2, H * 0.3);
        ctx.lineTo(x, H);
        ctx.stroke();
    }

    // Desk silhouettes
    ctx.fillStyle = state.relays[1] ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.03)';
    for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 4; c++) {
            const x = W * 0.12 + c * W * 0.22;
            const y = H * 0.5 + r * H * 0.15;
            const w = W * 0.16;
            const h = H * 0.08;
            ctx.fillRect(x, y, w, h);
        }
    }

    // Whiteboard
    ctx.fillStyle = state.relays[4]
        ? 'rgba(99,102,241,0.25)'
        : 'rgba(255,255,255,0.06)';
    ctx.fillRect(W * 0.15, H * 0.05, W * 0.7, H * 0.2);
    if (state.relays[4]) {
        ctx.fillStyle = 'rgba(255,255,255,0.15)';
        ctx.font = '10px Inter';
        ctx.textAlign = 'center';
        ctx.fillText('📊 Presentation Active', W / 2, H * 0.17);
    }

    // Light effect
    if (state.relays[1]) {
        const grad = ctx.createRadialGradient(W / 2, 0, 10, W / 2, H * 0.5, W * 0.6);
        grad.addColorStop(0, 'rgba(255,240,200,0.12)');
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);
    }

    // Occupancy silhouettes
    if (state.sensors.occupancy) {
        ctx.fillStyle = 'rgba(6,182,212,0.15)';
        for (let i = 0; i < 5; i++) {
            const sx = W * 0.2 + i * W * 0.15 + Math.sin(camFrame * 0.02 + i) * 3;
            const sy = H * 0.45 + Math.sin(camFrame * 0.03 + i * 2) * 2;
            // Head
            ctx.beginPath();
            ctx.arc(sx, sy, 6, 0, Math.PI * 2);
            ctx.fill();
            // Body
            ctx.fillRect(sx - 4, sy + 6, 8, 14);
        }
    }

    // Scan line effect
    const scanY = (camFrame * 2) % H;
    ctx.fillStyle = 'rgba(99,102,241,0.04)';
    ctx.fillRect(0, scanY, W, 2);

    // Noise
    for (let i = 0; i < 30; i++) {
        ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.03})`;
        ctx.fillRect(Math.random() * W, Math.random() * H, 2, 2);
    }

    // Timestamp overlay bottom right
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.font = '9px JetBrains Mono';
    ctx.textAlign = 'right';
    ctx.fillText(new Date().toLocaleTimeString(), W - 8, H - 8);
}

// ---- ARCHITECTURE DATA FLOW ANIMATION ----
let archPulseIdx = 0;
function animateArchDataFlow() {
    const sensorNodes = ['arch-dht', 'arch-mq135', 'arch-ldr', 'arch-ir'];
    // Clear all pulses
    sensorNodes.forEach(id => document.getElementById(id)?.classList.remove('pulse-data'));
    // Pulse one at a time
    const node = document.getElementById(sensorNodes[archPulseIdx % sensorNodes.length]);
    if (node) node.classList.add('pulse-data');
    archPulseIdx++;
}

// ---- MAIN LOOP ----
function tick() {
    // Simulate sensors
    ['temperature', 'humidity', 'airQuality', 'light'].forEach(simulateSensor);
    simulateOccupancy();
    simulateBattery();

    // Update UI
    updateSensorUI();

    // Run automation
    runAutomation();

    // Redraw floor plan
    drawClassroom();

    // Draw cam
    drawCamFeed();
}

// ---- INIT ----
function init() {
    updateClock();
    setInterval(updateClock, 1000);

    // Initial log
    addLog('info', 'fa-power-off', 'System initialized — ESP32 online');
    addLog('info', 'fa-microchip', 'Sensor bus connected: DHT, MQ135, LDR, IR');
    addLog('info', 'fa-video', 'ESP-CAM stream started');
    addLog('info', 'fa-toggle-on', '4CH Relay module ready');
    addLog('success', 'fa-robot', 'Smart Automation enabled');

    // Set initial occupancy
    state.sensors.occupancy = true;

    // Main tick
    setInterval(tick, 1500);
    tick();

    // Architecture data flow animation
    setInterval(animateArchDataFlow, 2000);

    // Resize handler
    window.addEventListener('resize', () => {
        drawClassroom();
    });

    showToast('success', 'IoT Smart Classroom simulation started!');
}

document.addEventListener('DOMContentLoaded', init);
