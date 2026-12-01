/**
 * Actividad: Ángulos (Reloj interactivo)
 */

window.angles_render = function(container) {
    const CATEGORIES = [
        { id: 'completa', label: 'Vuelta completa', emoji: '🕐', range: '360°' },
        { id: 'media', label: 'Media vuelta', emoji: '🕕', range: '180°' },
        { id: 'cuarto', label: 'Cuarto de vuelta', emoji: '🕒', range: '90°' },
        { id: 'grande', label: 'Ángulo grande', emoji: '📐', range: '>90° y <180°' },
        { id: 'pequeño', label: 'Ángulo pequeño', emoji: '📐', range: '<90°' },
    ];

    function generateAngle() {
        const rand = Math.random();
        if (rand < 0.15) {
            return { degrees: 360, category: 'completa', label: 'Vuelta completa', emoji: '🕐' };
        } else if (rand < 0.3) {
            return { degrees: 180, category: 'media', label: 'Media vuelta', emoji: '🕕' };
        } else if (rand < 0.5) {
            return { degrees: 90, category: 'cuarto', label: 'Cuarto de vuelta', emoji: '🕒' };
        } else if (rand < 0.75) {
            return { degrees: 100 + Math.floor(Math.random() * 70), category: 'grande', label: 'Ángulo grande', emoji: '📐' };
        } else {
            return { degrees: 20 + Math.floor(Math.random() * 60), category: 'pequeño', label: 'Ángulo pequeño', emoji: '📐' };
        }
    }

    function polarToCartesian(cx, cy, r, angleDeg) {
        const rad = ((angleDeg - 90) * Math.PI) / 180;
        return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
    }

    function describeArc(cx, cy, r, startAngle, endAngle) {
        if (endAngle === 0) endAngle = 1; // Prevent invisible arc
        if (endAngle > 359.9) endAngle = 359.9; // Prevent SVG arc wrap rendering bug
        const start = polarToCartesian(cx, cy, r, startAngle);
        const end = polarToCartesian(cx, cy, r, endAngle);
        const largeArc = endAngle - startAngle > 180 ? 1 : 0;
        return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y} Z`;
    }

    let challenge = generateAngle();
    let score = 0;
    let clockAngle = 90;
    let draggingClock = false;
    let animating = true;

    function render() {
        const angleDeg = challenge.degrees;
        const is360 = angleDeg === 360;
        
        let mainAngleHTML = '';
        if (is360) {
            mainAngleHTML = `
                <circle cx="150" cy="150" r="100" fill="#3B82F6" fill-opacity="0.3" stroke="#3B82F6" stroke-width="3"></circle>
                <line x1="150" y1="150" x2="250" y2="150" stroke="#EF4444" stroke-width="4" stroke-linecap="round"></line>
                <circle cx="150" cy="150" r="6" fill="#1a1a1a"></circle>
                <path d="M 260 150 A 110 110 0 1 1 150 40" fill="none" stroke="#22C55E" stroke-width="2" marker-end="url(#arrowhead)"></path>
                <defs>
                    <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                        <polygon points="0 0, 10 3.5, 0 7" fill="#22C55E"></polygon>
                    </marker>
                </defs>
            `;
        } else {
            const arcPath = describeArc(150, 150, 100, 0, angleDeg);
            const lineEnd = polarToCartesian(150, 150, 100, angleDeg);
            const textPos = polarToCartesian(150, 150, 65, angleDeg / 2);
            mainAngleHTML = `
                <path d="${arcPath}" fill="#3B82F6" fill-opacity="0.3" stroke="#3B82F6" stroke-width="2" class="${animating ? 'animate-shape-appear' : ''}" style="transform-origin: 150px 150px;"></path>
                <line x1="150" y1="150" x2="150" y2="50" stroke="#EF4444" stroke-width="4" stroke-linecap="round"></line>
                <line x1="150" y1="150" x2="${lineEnd.x}" y2="${lineEnd.y}" stroke="#22C55E" stroke-width="4" stroke-linecap="round"></line>
                <circle cx="150" cy="150" r="6" fill="#1a1a1a"></circle>
                <text x="${textPos.x}" y="${textPos.y + 5}" text-anchor="middle" font-size="14" font-weight="bold" fill="#1e40af">${angleDeg}°</text>
            `;
        }

        let clockMarksHTML = '';
        [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].forEach(deg => {
            const outer = polarToCartesian(100, 100, 82, deg);
            const inner = polarToCartesian(100, 100, deg % 90 === 0 ? 68 : 74, deg);
            clockMarksHTML += `<line x1="${inner.x}" y1="${inner.y}" x2="${outer.x}" y2="${outer.y}" stroke="${deg % 90 === 0 ? '#92400E' : '#D97706'}" stroke-width="${deg % 90 === 0 ? 3 : 1}"></line>`;
        });

        let clockNumbersHTML = '';
        [{deg:0,num:'12'}, {deg:90,num:'3'}, {deg:180,num:'6'}, {deg:270,num:'9'}].forEach(item => {
            const pos = polarToCartesian(100, 100, 58, item.deg);
            clockNumbersHTML += `<text x="${pos.x}" y="${pos.y + 5}" text-anchor="middle" font-size="14" font-weight="bold" fill="#92400E">${item.num}</text>`;
        });

        const clockArcPath = describeArc(100, 100, 50, 0, clockAngle);
        const clockHandEnd = polarToCartesian(100, 100, 70, clockAngle);

        container.innerHTML = `
            <div class="flex flex-col items-center gap-4 p-4 max-w-3xl mx-auto">
                <div class="bg-green-100 text-green-700 px-4 py-2 rounded-full font-bold text-lg animate-bounce-in">
                    ⭐ Puntos: <span id="score">${score}</span>
                </div>

                <div class="flex flex-col lg:flex-row items-center gap-6 w-full justify-center">
                    
                    <!-- Ángulo a adivinar -->
                    <div class="bg-white rounded-2xl shadow-lg border-2 border-gray-100 p-4">
                        <h3 class="text-center text-lg font-bold text-gray-700 mb-2">¿Qué tipo de ángulo es este?</h3>
                        <svg width="300" height="300" viewBox="0 0 300 300" class="select-none">
                            ${mainAngleHTML}
                        </svg>
                    </div>

                    <!-- Reloj Interactivo -->
                    <div class="bg-white rounded-2xl shadow-lg border-2 border-amber-200 p-4">
                        <h3 class="text-center text-lg font-bold text-amber-700 mb-2">🕐 Reloj de referencia</h3>
                        <p class="text-center text-sm text-gray-500 mb-2">Arrastra para explorar</p>
                        
                        <svg id="interactive-clock" width="200" height="200" viewBox="0 0 200 200" class="select-none" style="cursor: grab;">
                            <circle cx="100" cy="100" r="90" fill="white" stroke="#F59E0B" stroke-width="3"></circle>
                            <circle cx="100" cy="100" r="85" fill="#FFFBEB"></circle>
                            
                            ${clockMarksHTML}
                            ${clockNumbersHTML}
                            
                            <!-- Arco del reloj a actualizar en vivo -->
                            <path id="clock-arc" d="${clockArcPath}" fill="#F59E0B" fill-opacity="0.3" stroke="#F59E0B" stroke-width="2"></path>
                            
                            <line x1="100" y1="100" x2="100" y2="25" stroke="#EF4444" stroke-width="3" stroke-linecap="round"></line>
                            <!-- Manecilla movible -->
                            <line id="clock-hand" x1="100" y1="100" x2="${clockHandEnd.x}" y2="${clockHandEnd.y}" stroke="#22C55E" stroke-width="3" stroke-linecap="round"></line>
                            
                            <circle cx="100" cy="100" r="5" fill="#92400E"></circle>
                            <text id="clock-label" x="100" y="130" text-anchor="middle" font-size="12" font-weight="bold" fill="#92400E">${Math.round(clockAngle)}°</text>
                        </svg>

                        <div class="mt-2 text-sm text-center text-amber-700">
                            <p>🕐 12→12 = Vuelta completa (360°)</p>
                            <p>🕕 12→6 = Media vuelta (180°)</p>
                            <p>🕒 12→3 = Cuarto de vuelta (90°)</p>
                        </div>
                    </div>
                </div>

                <!-- Botones de Respuestas -->
                <div class="flex flex-wrap gap-3 justify-center w-full max-w-lg mt-4">
                    ${CATEGORIES.map(cat => `
                        <button data-cat="${cat.id}" class="ans-cat flex-1 min-w-[140px] px-4 py-4 rounded-xl bg-gradient-to-b from-white to-gray-50 border-2 border-gray-200 hover:border-amber-400 hover:shadow-lg transition-all text-center cursor-pointer active:scale-95">
                            <span class="text-2xl">${cat.emoji}</span>
                            <p class="font-bold text-gray-800 text-sm">${cat.label}</p>
                            <p class="text-xs text-gray-500">${cat.range}</p>
                        </button>
                    `).join('')}
                </div>

                <button id="btn-next" class="mt-4 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-lg font-bold shadow-lg transition-all cursor-pointer active:scale-95">
                    ➡️ Siguiente ángulo
                </button>
            </div>
        `;

        if (animating) { setTimeout(() => animating = false, 500); }

        bindEvents();
    }

    function bindEvents() {
        document.getElementById('btn-next').onclick = nextAngle;

        document.querySelectorAll('.ans-cat').forEach(btn => {
            btn.onclick = (e) => {
                const btnEl = e.target.closest('button');
                const catId = btnEl.getAttribute('data-cat');
                checkAnswer(catId);
            };
        });

        // Setup dragging for clock
        const clockSvg = document.getElementById('interactive-clock');
        const clockArc = document.getElementById('clock-arc');
        const clockHand = document.getElementById('clock-hand');
        const clockLabel = document.getElementById('clock-label');

        function updateClockUI() {
            const arcPath = describeArc(100, 100, 50, 0, clockAngle);
            const hdEnd = polarToCartesian(100, 100, 70, clockAngle);
            clockArc.setAttribute('d', arcPath);
            clockHand.setAttribute('x2', hdEnd.x);
            clockHand.setAttribute('y2', hdEnd.y);
            clockLabel.textContent = `${Math.round(clockAngle)}°`;
        }

        function handleDragEvent(e) {
            if (!draggingClock) return;
            e.preventDefault();
            const rect = clockSvg.getBoundingClientRect();
            let clientX, clientY;
            if (e.touches && e.touches.length > 0) {
                clientX = e.touches[0].clientX;
                clientY = e.touches[0].clientY;
            } else {
                clientX = e.clientX !== undefined ? e.clientX : 0;
                clientY = e.clientY !== undefined ? e.clientY : 0;
            }
            
            const cx = rect.width / 2;
            const cy = rect.height / 2;
            const x = clientX - rect.left - cx;
            const y = clientY - rect.top - cy;
            
            let angle = (Math.atan2(y, x) * 180) / Math.PI + 90;
            if (angle < 0) angle += 360;
            
            clockAngle = angle;
            updateClockUI();
        }

        function startDrag(e) {
            draggingClock = true;
            clockSvg.style.cursor = 'grabbing';
            handleDragEvent(e);
        }

        function endDrag() {
            draggingClock = false;
            clockSvg.style.cursor = 'grab';
        }

        clockSvg.onmousedown = startDrag;
        clockSvg.ontouchstart = startDrag;
        
        // Window level listeners
        window.addEventListener('mousemove', handleDragEvent);
        window.addEventListener('mouseup', endDrag);
        window.addEventListener('touchmove', handleDragEvent, { passive: false });
        window.addEventListener('touchend', endDrag);

        // Cleanup
        window.currentCleanup = function() {
            window.removeEventListener('mousemove', handleDragEvent);
            window.removeEventListener('mouseup', endDrag);
            window.removeEventListener('touchmove', handleDragEvent);
            window.removeEventListener('touchend', endDrag);
        };
    }

    function checkAnswer(catId) {
        if (catId === challenge.category) {
            window.showFeedback('¡Correcto! 🎉', 'success');
            window.showConfetti();
            score++;
            document.getElementById('score').textContent = score;
            setTimeout(() => {
                nextAngle();
            }, 2000);
        } else {
            window.showFeedback('¡Inténtalo otra vez! 💪', 'error');
        }
    }

    function nextAngle() {
        challenge = generateAngle();
        animating = true;
        render();
    }

    render();
};
