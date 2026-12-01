/**
 * Actividad: Medición con regla
 */

window.ruler_render = function(container) {
    const GRID_SIZE = 30;
    const RULER_LENGTH = 15;
    const RULER_HEIGHT = 40;
    const SVG_W = 550;
    const SVG_H = 380;
    const RULER_CM_PX = GRID_SIZE;

    let level = 1;
    let segment = generateSegment(1);
    let userAnswer = '';
    let showHelp = false;
    let score = 0;
    let roundsInLevel = 0;

    // Estado visual de la regla
    let rulerX = segment.x1;
    let rulerY = segment.y1 - RULER_HEIGHT - 8;
    let isDragging = false;
    let dragOffset = { x: 0, y: 0 };

    function generateSegment(lvl) {
        if (lvl === 1) {
            const isVertical = Math.random() < 0.5;
            const len = 3 + Math.floor(Math.random() * 5);
            const x1 = (2 + Math.floor(Math.random() * 3)) * GRID_SIZE;
            const y1 = (2 + Math.floor(Math.random() * 3)) * GRID_SIZE;
            if (isVertical) {
                return { x1, y1, x2: x1, y2: y1 + len * GRID_SIZE, length: len, angle: Math.PI / 2 };
            } else {
                return { x1, y1, x2: x1 + len * GRID_SIZE, y2: y1, length: len, angle: 0 };
            }
        } else if (lvl === 2) {
            const isVertical = Math.random() < 0.5;
            const len = 3 + Math.floor(Math.random() * 5);
            const objX = 1 + Math.floor(Math.random() * 4);
            const x1 = objX * GRID_SIZE;
            const y1 = objX * GRID_SIZE;
            if (isVertical) {
                return { x1, y1, x2: x1, y2: y1 + len * GRID_SIZE, length: len, angle: Math.PI / 2 };
            } else {
                return { x1, y1, x2: x1 + len * GRID_SIZE, y2: y1, length: len, angle: 0 };
            }
        } else {
            // Level 3: Oblique (diagonal)
            const sx = Math.random() < 0.5 ? 1 : -1;
            const dx = (3 + Math.floor(Math.random() * 4)) * sx * GRID_SIZE;
            const dy = (2 + Math.floor(Math.random() * 3)) * GRID_SIZE;
            const x1 = 5 * GRID_SIZE;
            const y1 = (2 + Math.floor(Math.random() * 2)) * GRID_SIZE;
            const lenPx = Math.sqrt(dx * dx + dy * dy);
            return { x1, y1, x2: x1 + dx, y2: y1 + dy, length: Math.round(lenPx / GRID_SIZE), angle: Math.atan2(dy, dx) };
        }
    }

    function render() {
        const dxStart = segment.x1 - rulerX;
        const dyStart = segment.y1 - rulerY;
        const dxEnd = segment.x2 - rulerX;
        const dyEnd = segment.y2 - rulerY;
        const cosA = Math.cos(segment.angle);
        const sinA = Math.sin(segment.angle);
        
        // Proyección perfecta sobre el eje de la regla rotada
        const segStartCm = Math.round((dxStart * cosA + dyStart * sinA) / RULER_CM_PX);
        const segEndCm = Math.round((dxEnd * cosA + dyEnd * sinA) / RULER_CM_PX);
        const calculatedLength = Math.abs(segEndCm - segStartCm);
        const rulerAngleDeg = segment.angle * (180 / Math.PI);

        let gridHTML = "";
        for (let i = 0; i <= Math.ceil(SVG_W / GRID_SIZE); i++) {
            gridHTML += `<line x1="${i * GRID_SIZE}" y1="0" x2="${i * GRID_SIZE}" y2="${SVG_H}" stroke="#e5e7eb" stroke-width="1"></line>`;
        }
        for (let i = 0; i <= Math.ceil(SVG_H / GRID_SIZE); i++) {
            gridHTML += `<line x1="0" y1="${i * GRID_SIZE}" x2="${SVG_W}" y2="${i * GRID_SIZE}" stroke="#e5e7eb" stroke-width="1"></line>`;
        }

        let rulerMarksHTML = "";
        for (let i = 0; i <= RULER_LENGTH; i++) {
            rulerMarksHTML += `
                <g>
                    <line x1="${i * RULER_CM_PX}" y1="${RULER_HEIGHT}" x2="${i * RULER_CM_PX}" y2="${RULER_HEIGHT - 15}" stroke="#1E40AF" stroke-width="2"></line>
                    <text x="${i * RULER_CM_PX}" y="${RULER_HEIGHT - 18}" text-anchor="middle" font-size="10" font-weight="bold" fill="#1E40AF">${i}</text>
                    ${i < RULER_LENGTH ? `<line x1="${i * RULER_CM_PX + RULER_CM_PX / 2}" y1="${RULER_HEIGHT}" x2="${i * RULER_CM_PX + RULER_CM_PX / 2}" y2="${RULER_HEIGHT - 8}" stroke="#3B82F6" stroke-width="1"></line>` : ''}
                </g>
            `;
        }

        let helpText = level === 1 ? 'Mide la línea. Arrastra la regla azul y colócala sobre la línea.' : (level === 2 ? '¡La regla no empieza en 0! Usa la resta para medir.' : 'Mide la línea inclinada. ¡Es un reto mayor!');

        container.innerHTML = `
            <div class="flex flex-col items-center gap-4 p-4 max-w-2xl mx-auto">
                <div class="flex items-center gap-4 flex-wrap justify-center animate-bounce-in">
                    <div class="bg-green-100 text-green-700 px-4 py-2 rounded-full font-bold text-lg">⭐ Puntos: ${score}</div>
                    <div class="bg-amber-100 text-amber-700 px-4 py-2 rounded-full font-bold text-lg">📏 Nivel ${level}</div>
                </div>

                <p class="text-gray-600 text-center font-medium">${helpText}</p>

                <div class="relative bg-white rounded-2xl shadow-lg border-2 border-gray-100" style="max-width: 100%; overflow: hidden;">
                    <svg id="ruler-svg" width="${SVG_W}" height="${SVG_H}" viewBox="0 0 ${SVG_W} ${SVG_H}" class="select-none" style="max-width: 100%; height: auto; touch-action: none;">
                        ${gridHTML}
                        <line x1="${segment.x1}" y1="${segment.y1}" x2="${segment.x2}" y2="${segment.y2}" stroke="#EF4444" stroke-width="4" stroke-linecap="round"></line>
                        <circle cx="${segment.x1}" cy="${segment.y1}" r="8" fill="#EF4444" stroke="white" stroke-width="2"></circle>
                        <circle cx="${segment.x2}" cy="${segment.y2}" r="8" fill="#EF4444" stroke="white" stroke-width="2"></circle>
                        <text x="${segment.x1}" y="${segment.y1 - 15}" text-anchor="middle" font-size="14" font-weight="bold" fill="#EF4444">A</text>
                        <text x="${segment.x2}" y="${segment.y2 - 15}" text-anchor="middle" font-size="14" font-weight="bold" fill="#EF4444">B</text>

                        <g id="draggable-ruler" transform="translate(${rulerX}, ${rulerY}) rotate(${rulerAngleDeg})" style="cursor: ${isDragging ? 'grabbing' : 'grab'};">
                            <rect x="0" y="0" width="${RULER_LENGTH * RULER_CM_PX}" height="${RULER_HEIGHT}" fill="#DBEAFE" stroke="#3B82F6" stroke-width="2" rx="4"></rect>
                            ${rulerMarksHTML}
                            <text x="${RULER_LENGTH * RULER_CM_PX / 2}" y="16" text-anchor="middle" font-size="9" fill="#6B7280">↕ arrastra</text>
                        </g>
                    </svg>
                </div>

                <button id="toggle-help" class="px-5 py-3 rounded-xl font-bold text-lg shadow-lg transition-all cursor-pointer active:scale-95 ${showHelp ? 'bg-amber-500 text-white' : 'bg-amber-100 text-amber-700 hover:bg-amber-200'}">
                    💡 Ayuda con la resta ${showHelp ? '✓' : ''}
                </button>

                ${showHelp ? `
                <div class="bg-gradient-to-r from-yellow-50 to-amber-50 p-5 rounded-2xl border-2 border-amber-300 shadow-md animate-bounce-in w-full max-w-md">
                    <p class="font-bold text-lg text-amber-800 mb-3">📐 Cómo medir con resta:</p>
                    <div class="flex items-center gap-2 text-lg flex-wrap">
                        <span class="bg-red-100 text-red-700 px-3 py-1 rounded-lg font-bold">B = ${segEndCm} cm</span>
                        <span class="font-bold text-xl">−</span>
                        <span class="bg-blue-100 text-blue-700 px-3 py-1 rounded-lg font-bold">A = ${segStartCm} cm</span>
                        <span class="font-bold text-xl">=</span>
                        <span class="bg-green-100 text-green-700 px-3 py-1 rounded-lg font-bold">${calculatedLength} cm</span>
                    </div>
                    <p class="text-amber-700 mt-3 text-sm">
                        La regla marca <strong>${segEndCm} cm</strong> al punto B y <strong>${segStartCm} cm</strong> al punto A.
                        <br>Restamos: ${segEndCm} − ${segStartCm} = <strong>${calculatedLength} cm</strong>
                    </p>
                </div>
                ` : ''}

                <div class="flex items-center gap-3 mt-2">
                    <label class="text-lg font-bold text-gray-700">Longitud:</label>
                    <input type="number" id="ans-input" value="${userAnswer}" class="w-24 px-4 py-3 rounded-xl border-2 border-gray-300 text-center text-xl font-bold focus:border-amber-400 focus:outline-none" placeholder="?">
                    <span class="text-lg font-bold text-gray-500">cm</span>
                    <button id="check-ans" class="px-6 py-3 rounded-xl ${userAnswer ? 'bg-green-500 hover:bg-green-600' : 'bg-gray-300 cursor-not-allowed'} text-white text-lg font-bold shadow-lg transition-all cursor-pointer active:scale-95" ${!userAnswer ? 'disabled' : ''}>
                        ✅ Comprobar
                    </button>
                </div>

                <button id="btn-skip" class="px-5 py-2 rounded-lg text-gray-500 hover:text-gray-700 font-medium cursor-pointer mt-4">
                    ⏭️ Saltar
                </button>
            </div>
        `;

        bindEvents();
    }

    function bindEvents() {
        document.getElementById('toggle-help').onclick = () => { showHelp = !showHelp; render(); };
        document.getElementById('btn-skip').onclick = nextSegment;
        
        const ansInput = document.getElementById('ans-input');
        ansInput.oninput = (e) => {
            userAnswer = e.target.value;
            const btn = document.getElementById('check-ans');
            if (userAnswer) {
                btn.removeAttribute('disabled');
                btn.className = "px-6 py-3 rounded-xl bg-green-500 hover:bg-green-600 text-white text-lg font-bold shadow-lg transition-all cursor-pointer active:scale-95";
            } else {
                btn.setAttribute('disabled', 'true');
                btn.className = "px-6 py-3 rounded-xl bg-gray-300 cursor-not-allowed text-white text-lg font-bold shadow-lg transition-all cursor-pointer active:scale-95";
            }
        };

        ansInput.onkeydown = (e) => {
            if (e.key === 'Enter') checkAnswer();
        };

        document.getElementById('check-ans').onclick = checkAnswer;

        // Drag events setup
        const rulerEl = document.getElementById('draggable-ruler');
        rulerEl.onmousedown = handleDragStart;
        rulerEl.ontouchstart = handleDragStart;
    }

    function checkAnswer() {
        if (!userAnswer) return;
        const n = parseFloat(userAnswer);
        if (n === segment.length) {
            window.showFeedback('¡Correcto! 🎉', 'success');
            window.showConfetti();
            score++;
            setTimeout(() => {
                nextSegment();
            }, 2000);
        } else {
            window.showFeedback('¡Inténtalo otra vez! 💪', 'error');
        }
    }

    function nextSegment() {
        roundsInLevel++;
        if (roundsInLevel >= 3 && level < 3) {
            level++;
            roundsInLevel = 0;
            segment = generateSegment(level);
        } else {
            segment = generateSegment(level);
        }
        rulerX = segment.x1;
        rulerY = segment.y1 - RULER_HEIGHT - 8;
        userAnswer = '';
        showHelp = false;
        render();
    }

    // Handlers globales de drag
    function getEventPos(e) {
        const svgEl = document.getElementById('ruler-svg');
        if (!svgEl) return { cx: 0, cy: 0 };
        const rect = svgEl.getBoundingClientRect();
        const scaleX = SVG_W / rect.width;
        const scaleY = SVG_H / rect.height;
        if (e.touches && e.touches.length > 0) {
            return {
                cx: (e.touches[0].clientX - rect.left) * scaleX,
                cy: (e.touches[0].clientY - rect.top) * scaleY,
            };
        }
        return {
            cx: ((e.clientX !== undefined ? e.clientX : 0) - rect.left) * scaleX,
            cy: ((e.clientY !== undefined ? e.clientY : 0) - rect.top) * scaleY,
        };
    }

    function handleDragStart(e) {
        e.preventDefault(); // evita scrolls en movil al tocar
        isDragging = true;
        const pos = getEventPos(e);
        dragOffset = { x: pos.cx - rulerX, y: pos.cy - rulerY };
        render(); // Para actualizar cursor
    }

    function handleDragMove(e) {
        if (!isDragging) return;
        e.preventDefault();
        const pos = getEventPos(e);
        rulerX = pos.cx - dragOffset.x;
        rulerY = pos.cy - dragOffset.y;
        
        // Optimización: en vez de llamar a render() completo en cada pixel, 
        // movemos directamente el elemento del DOM si existe.
        const rulerEl = document.getElementById('draggable-ruler');
        if (rulerEl) {
            const rulerAngleDeg = segment.angle * (180 / Math.PI);
            rulerEl.setAttribute('transform', `translate(${rulerX}, ${rulerY}) rotate(${rulerAngleDeg})`);
        }
    }

    function handleDragEnd() {
        if (isDragging) {
            isDragging = false;
            render(); // restaurar cursors y states
        }
    }

    // Attach listeners a window (y usamos el sistema cleanup!)
    window.addEventListener('mousemove', handleDragMove);
    window.addEventListener('mouseup', handleDragEnd);
    window.addEventListener('touchmove', handleDragMove, { passive: false });
    window.addEventListener('touchend', handleDragEnd);

    window.currentCleanup = function() {
        window.removeEventListener('mousemove', handleDragMove);
        window.removeEventListener('mouseup', handleDragEnd);
        window.removeEventListener('touchmove', handleDragMove);
        window.removeEventListener('touchend', handleDragEnd);
    };

    render();
};
