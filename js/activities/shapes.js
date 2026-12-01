/**
 * Actividad: Reconocimiento de Formas
 * Todo el estado (score, phase) se gestiona de manera local en esta función.
 */

window.shapes_render = function(container) {
    // 1. Estado Local (Variables que antes estaban en React useState)
    let score = 0;
    let phase = 'count'; // 'count' o 'name'
    let animating = true;
    
    const SHAPES = [
        { name: 'Triángulo', sides: 3, getPoints: (cx, cy, r, rot) => generatePolygonPts(cx, cy, r, rot, 3, -Math.PI / 2) },
        { name: 'Cuadrado', sides: 4, getPoints: (cx, cy, r, rot) => generatePolygonPts(cx, cy, r, rot, 4, -Math.PI / 4) },
        { name: 'Rectángulo', sides: 4, getPoints: (cx, cy, r, rot) => generateRectPts(cx, cy, r, rot) },
        { name: 'Pentágono', sides: 5, getPoints: (cx, cy, r, rot) => generatePolygonPts(cx, cy, r, rot, 5, -Math.PI / 2) },
        { name: 'Hexágono', sides: 6, getPoints: (cx, cy, r, rot) => generatePolygonPts(cx, cy, r, rot, 6, 0) },
    ];
    
    const SHAPE_COLORS = ['#EF4444', '#3B82F6', '#22C55E', '#EAB308', '#A855F7', '#F97316', '#EC4899', '#14B8A6'];
    const SHAPE_NAMES = SHAPES.map(s => s.name);

    // Funciones matemáticas auxiliares
    function generatePolygonPts(cx, cy, r, rot, sides, baseAngle) {
        let pts = [];
        for (let i = 0; i < sides; i++) {
            const angle = rot + (i * 2 * Math.PI) / sides + baseAngle;
            pts.push(`${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`);
        }
        return pts.join(' ');
    }

    function generateRectPts(cx, cy, r, rot) {
        const w = r * 1.4;
        const h = r * 0.6;
        const corners = [[-w, -h], [w, -h], [w, h], [-w, h]];
        const cos = Math.cos(rot);
        const sin = Math.sin(rot);
        return corners.map(([x, y]) => `${cx + x * cos - y * sin},${cy + x * sin + y * cos}`).join(' ');
    }

    // Funciones para obtener vértices
    function getVertexPositions(shapeName, sides, cx, cy, r, rot) {
        const pts = [];
        if (shapeName === 'Rectángulo') {
            const w = r * 1.4;
            const h = r * 0.6;
            const corners = [[-w, -h], [w, -h], [w, h], [-w, h]];
            const cos = Math.cos(rot);
            const sin = Math.sin(rot);
            corners.forEach(([x, y]) => {
                pts.push({ x: cx + x * cos - y * sin, y: cy + x * sin + y * cos });
            });
        } else {
            for (let i = 0; i < sides; i++) {
                const baseAngle = shapeName === 'Cuadrado' ? -Math.PI / 4 : (shapeName === 'Hexágono' ? 0 : -Math.PI / 2);
                const angle = rot + (i * 2 * Math.PI) / sides + baseAngle;
                pts.push({
                    x: cx + r * Math.cos(angle),
                    y: cy + r * Math.sin(angle),
                });
            }
        }
        return pts;
    }

    // Estado del nivel actual
    let shapeIdx = Math.floor(Math.random() * SHAPES.length);
    let rotation = window.randomBetween(0, 2 * Math.PI);
    let scale = window.randomBetween(0.6, 1.3);
    let color = SHAPE_COLORS[Math.floor(Math.random() * SHAPE_COLORS.length)];
    let posX = window.randomBetween(120, 280);
    let posY = window.randomBetween(140, 230);
    
    // Arrays prebarajados
    let shuffledSideButtons = window.shuffleArray([3, 4, 5, 6, 7, 8]);
    let shuffledNames = window.shuffleArray(SHAPE_NAMES);

    // 2. Función Render Principal (Se llama cada vez que cambia el estado)
    function render() {
        const currentShape = SHAPES[shapeIdx];
        const vertices = getVertexPositions(currentShape.name, currentShape.sides, posX, posY, 110 * scale, rotation);
        
        let html = `
            <div class="flex flex-col items-center gap-4 p-4 max-w-2xl mx-auto">
                <!-- Puntuación -->
                <div class="flex items-center gap-4">
                    <div class="bg-green-100 text-green-700 px-4 py-2 rounded-full font-bold text-lg">
                        ⭐ Puntos: <span id="score-display">${score}</span>
                    </div>
                </div>

                <!-- Canvas SVG -->
                <div class="relative bg-white rounded-2xl shadow-lg border-2 border-gray-100 overflow-hidden" style="width: 400px; height: 380px;">
                    <svg width="400" height="380" viewBox="0 0 400 380">
                        <defs>
                            <filter id="shadow">
                                <feDropShadow dx="2" dy="4" stdDeviation="4" floodColor="rgba(0,0,0,0.15)" />
                            </filter>
                        </defs>
                        <polygon
                            points="${currentShape.getPoints(posX, posY, 110 * scale, rotation)}"
                            fill="${color}"
                            fill-opacity="0.7"
                            stroke="#1a1a1a"
                            stroke-width="3"
                            filter="url(#shadow)"
                            class="${animating ? 'animate-shape-appear' : ''}"
                            style="transform-origin: ${posX}px ${posY}px"
                        ></polygon>
                        
                        <!-- Lados numerados -->
                        ${vertices.map((v, i) => {
                            const next = vertices[(i + 1) % vertices.length];
                            const mx = (v.x + next.x) / 2;
                            const my = (v.y + next.y) / 2;
                            return `
                                <g opacity="0.55">
                                    <circle cx="${mx}" cy="${my}" r="12" fill="white" stroke="#333" stroke-width="1" />
                                    <text x="${mx}" y="${my + 4}" text-anchor="middle" font-size="11" font-weight="bold" fill="#333">${i + 1}</text>
                                </g>
                            `;
                        }).join('')}
                    </svg>
                </div>

                <!-- Interfaz Dinámica según Fase -->
                <div id="phase-container" class="w-full flex-col items-center gap-4 animate-bounce-in flex">
                    <!-- Se inyecta aquí dependiento de la fase -->
                </div>

                <!-- Botón Siguiente -->
                <button id="btn-next" class="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-lg font-bold shadow-lg transition-all cursor-pointer active:scale-95 mt-4">
                    ➡️ Siguiente forma
                </button>
            </div>
        `;

        container.innerHTML = html;

        // Limpiar animacion inicial
        if (animating) {
            setTimeout(() => { animating = false; }, 600);
        }

        renderPhase(currentShape);

        // Binding de Siguiente
        document.getElementById('btn-next').onclick = nextShape;
    }

    function renderPhase(currentShape) {
        const phaseContainer = document.getElementById('phase-container');
        if (phase === 'count') {
            let btnsHtml = shuffledSideButtons.map(n => 
                `<button data-sides="${n}" class="side-btn w-16 h-16 rounded-2xl bg-blue-500 hover:bg-blue-600 active:scale-95 text-white text-2xl font-bold shadow-lg transition-all cursor-pointer">${n}</button>`
            ).join('');
            
            phaseContainer.innerHTML = `
                <h2 class="text-2xl font-bold text-gray-800 text-center">¿Cuántos lados tiene esta forma?</h2>
                <p class="text-gray-500 text-sm mb-2 text-center">Fíjate bien en la forma, no en dónde está</p>
                <div class="flex gap-3 flex-wrap justify-center">${btnsHtml}</div>
            `;

            // Bindings de Pestaña Clave
            document.querySelectorAll('.side-btn').forEach(btn => {
                btn.onclick = (e) => {
                    const n = parseInt(e.target.getAttribute('data-sides'));
                    if (n === currentShape.sides) {
                        window.showFeedback('¡Correcto! 🎉', 'success');
                        phase = 'name';
                        render(); // Retocar todo
                    } else {
                        window.showFeedback('¡Inténtalo otra vez! 💪', 'error');
                    }
                };
            });
        } else if (phase === 'name') {
            let btnsHtml = shuffledNames.map(name => 
                `<button data-name="${name}" class="name-btn px-5 py-3 rounded-xl bg-purple-500 hover:bg-purple-600 active:scale-95 text-white text-lg font-bold shadow-lg transition-all cursor-pointer">${name}</button>`
            ).join('');
            
            phaseContainer.innerHTML = `
                <h2 class="text-2xl font-bold text-gray-800 text-center">¿Cómo se llama esta forma?</h2>
                <div class="flex gap-3 flex-wrap justify-center mt-2">${btnsHtml}</div>
            `;

            document.querySelectorAll('.name-btn').forEach(btn => {
                btn.onclick = (e) => {
                    const name = e.target.getAttribute('data-name');
                    if (name === currentShape.name) {
                        window.showFeedback('¡Muy bien! ⭐', 'success');
                        window.showConfetti();
                        score += 1;
                        document.getElementById('score-display').innerText = score;
                        
                        setTimeout(() => {
                            nextShape();
                        }, 2000);
                    } else {
                        window.showFeedback('¡Inténtalo otra vez! 💪', 'error');
                    }
                };
            });
        }
    }

    function nextShape() {
        animating = true;
        let nextIdx;
        do {
            nextIdx = Math.floor(Math.random() * SHAPES.length);
        } while (nextIdx === shapeIdx && SHAPES.length > 1);
        
        shapeIdx = nextIdx;
        rotation = window.randomBetween(0, 2 * Math.PI);
        scale = window.randomBetween(0.6, 1.3);
        color = SHAPE_COLORS[Math.floor(Math.random() * SHAPE_COLORS.length)];
        posX = window.randomBetween(120, 280);
        posY = window.randomBetween(140, 230);
        
        phase = 'count';
        shuffledSideButtons = window.shuffleArray([3, 4, 5, 6, 7, 8]);
        shuffledNames = window.shuffleArray(SHAPE_NAMES);
        
        render(); // Re-renderizar completo
    }

    // 3. Ejecutar render inicial
    render();
};
