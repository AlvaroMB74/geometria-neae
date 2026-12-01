/**
 * Actividad: Conectar Puntos
 */

window.dots_render = function(container) {
    let currentIdx = 0;
    let clickedOrder = [];
    let completed = false;
    let score = 0;
    let animating = true;

    const SHAPES = [
        { name: 'Triángulo', points: [{ x: 200, y: 60 }, { x: 100, y: 220 }, { x: 300, y: 220 }], closed: true },
        { name: 'Cuadrado', points: [{ x: 120, y: 70 }, { x: 280, y: 70 }, { x: 280, y: 230 }, { x: 120, y: 230 }], closed: true },
        { name: 'Pentágono', points: Array.from({ length: 5 }, (_, i) => ({ x: 200 + 120 * Math.cos((i * 2 * Math.PI) / 5 - Math.PI / 2), y: 150 + 120 * Math.sin((i * 2 * Math.PI) / 5 - Math.PI / 2)})), closed: true },
        { name: 'Hexágono', points: Array.from({ length: 6 }, (_, i) => ({ x: 200 + 120 * Math.cos((i * 2 * Math.PI) / 6), y: 150 + 120 * Math.sin((i * 2 * Math.PI) / 6)})), closed: true },
        { name: 'Cometa', points: [{ x: 200, y: 50 }, { x: 260, y: 150 }, { x: 200, y: 250 }, { x: 140, y: 150 }], closed: true },
        { name: 'Flecha', points: [{ x: 200, y: 40 }, { x: 280, y: 120 }, { x: 230, y: 120 }, { x: 230, y: 260 }, { x: 170, y: 260 }, { x: 170, y: 120 }, { x: 120, y: 120 }], closed: true },
        { name: 'Estrella', points: Array.from({ length: 10 }, (_, i) => {
            const r = i % 2 === 0 ? 120 : 50;
            return { x: 200 + r * Math.cos((i * Math.PI) / 5 - Math.PI / 2), y: 150 + r * Math.sin((i * Math.PI) / 5 - Math.PI / 2) };
        }), closed: true },
        { name: 'Casa', points: [{ x: 200, y: 40 }, { x: 310, y: 140 }, { x: 310, y: 260 }, { x: 90, y: 260 }, { x: 90, y: 140 }], closed: true },
        { name: 'Barco', points: [{ x: 200, y: 40 }, { x: 200, y: 160 }, { x: 80, y: 240 }, { x: 320, y: 240 }], closed: true },
        { name: 'L invertida', points: [{ x: 100, y: 60 }, { x: 100, y: 240 }, { x: 300, y: 240 }, { x: 300, y: 200 }, { x: 140, y: 200 }, { x: 140, y: 60 }], closed: true },
    ];

    const SHAPE_COLORS = ['#EF4444', '#3B82F6', '#22C55E', '#A855F7', '#F97316', '#EC4899', '#14B8A6', '#EAB308', '#6366F1', '#D946EF'];

    function render() {
        const shape = SHAPES[currentIdx % SHAPES.length];
        const color = SHAPE_COLORS[currentIdx % SHAPE_COLORS.length];

        let instructions = completed
            ? `¡Dibujo completado! ${shape.name} — ${shape.points.length} lados, ${shape.points.length} vértices`
            : `Conecta los puntos en orden: del ${clickedOrder.length + 1} al ${shape.points.length}`;

        let progressW = (clickedOrder.length / shape.points.length) * 100;

        let completedPolyHTML = '';
        if (completed && shape.closed) {
            completedPolyHTML = `<polygon points="${shape.points.map(p => `${p.x},${p.y}`).join(' ')}" fill="${color}" fill-opacity="0.2" stroke="${color}" stroke-width="3" class="animate-bounce-in"></polygon>`;
        }

        let linesHTML = '';
        for (let i = 0; i < clickedOrder.length - 1; i++) {
            const p1 = shape.points[clickedOrder[i]];
            const p2 = shape.points[clickedOrder[i+1]];
            linesHTML += `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="${color}" stroke-width="4" stroke-linecap="round" class="animate-line-draw" style="stroke-dasharray: 1000"></line>`;
        }
        
        if (completed && shape.closed && clickedOrder.length >= 2) {
            const lastP = shape.points[clickedOrder[clickedOrder.length - 1]];
            const firstP = shape.points[clickedOrder[0]];
            linesHTML += `<line x1="${lastP.x}" y1="${lastP.y}" x2="${firstP.x}" y2="${firstP.y}" stroke="${color}" stroke-width="4" stroke-linecap="round" class="animate-line-draw" style="stroke-dasharray: 1000"></line>`;
        }

        let dotsHTML = '';
        shape.points.forEach((point, idx) => {
            const isClicked = clickedOrder.includes(idx);
            const isNext = idx === clickedOrder.length;
            const isGlowing = isNext && !completed;
            
            const rDot = isClicked ? 16 : isGlowing ? 18 : 14;
            const fillC = isClicked ? color : isGlowing ? '#FFF' : '#e5e7eb';
            const strokeC = isClicked ? '#1a1a1a' : isGlowing ? color : '#9ca3af';
            
            dotsHTML += `
                <g class="${animating && idx === 0 ? 'animate-bounce-in' : ''}">
                    ${isGlowing ? `<circle cx="${point.x}" cy="${point.y}" r="28" fill="none" stroke="${color}" stroke-width="3" opacity="0.4" class="animate-glow-pulse"></circle>` : ''}
                    <circle cx="${point.x}" cy="${point.y}" r="24" fill="transparent" class="cursor-pointer dot-hit" data-idx="${idx}"></circle>
                    <circle cx="${point.x}" cy="${point.y}" r="${rDot}" fill="${fillC}" stroke="${strokeC}" stroke-width="${isGlowing ? 3 : 2}" class="cursor-pointer transition-all duration-300 pointer-events-none"></circle>
                    <text x="${point.x}" y="${point.y + (isClicked ? 6 : 5)}" text-anchor="middle" font-size="${isClicked ? 13 : 12}" font-weight="bold" fill="${isClicked ? 'white' : isGlowing ? color : '#6b7280'}" class="pointer-events-none">${idx + 1}</text>
                </g>
            `;
        });

        container.innerHTML = `
            <div class="flex flex-col items-center gap-4 p-4 max-w-2xl mx-auto">
                <div class="bg-green-100 text-green-700 px-4 py-2 rounded-full font-bold text-lg animate-bounce-in">
                    ⭐ Puntos: ${score}
                </div>

                <p class="text-gray-600 text-center font-medium">${instructions}</p>

                <div class="w-full max-w-md">
                    <div class="bg-gray-200 rounded-full h-4 overflow-hidden">
                        <div class="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full transition-all duration-500" style="width: ${progressW}%"></div>
                    </div>
                </div>

                <div class="relative bg-white rounded-2xl shadow-lg border-2 border-gray-100">
                    <svg width="400" height="300" viewBox="0 0 400 300" class="select-none">
                        ${completedPolyHTML}
                        ${linesHTML}
                        ${dotsHTML}
                    </svg>
                </div>

                <button id="btn-next" class="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-lg font-bold shadow-lg transition-all cursor-pointer active:scale-95">
                    ➡️ Siguiente dibujo
                </button>
            </div>
        `;

        if (animating) { setTimeout(() => animating = false, 400); }

        bindEvents();
    }

    function bindEvents() {
        document.getElementById('btn-next').onclick = reset;

        document.querySelectorAll('.dot-hit').forEach(dot => {
            dot.onclick = (e) => {
                let dotIdx = parseInt(e.target.getAttribute('data-idx'));
                handleDotClick(dotIdx);
            };
        });
    }

    function handleDotClick(dotIdx) {
        if (completed) return;
        if (clickedOrder.includes(dotIdx)) return;

        const expectedNext = clickedOrder.length;
        if (dotIdx !== expectedNext) {
            window.showFeedback(`¡Busca el punto ${expectedNext + 1}! 💪`, 'error');
            return;
        }

        clickedOrder.push(dotIdx);
        const shape = SHAPES[currentIdx % SHAPES.length];

        if (clickedOrder.length === shape.points.length) {
            completed = true;
            score++;
            window.showConfetti();
            if (shape.closed) window.showFeedback(`¡Formaste un ${shape.name}! ⭐`, 'success');
            else window.showFeedback('¡Terminaste el dibujo! ⭐', 'success');
        }

        render();
    }

    function reset() {
        currentIdx++;
        clickedOrder = [];
        completed = false;
        animating = true;
        render();
    }

    render();
};
