/**
 * Actividad: Contador de Lados y Vértices
 */

window.sides_render = function(container) {
    let score = 0;
    let currentIdx = 0;
    let clickedSides = new Set();
    let clickedVertices = new Set();
    let phase = 'sides'; // 'sides' | 'vertices' | 'discovery'
    let sideAnswer = '';
    let vertexAnswer = '';
    let animating = true;
    
    const SHAPES = [
        {
            name: 'Triángulo', sides: 3, vertices: 3, color: '#EF4444',
            getPoints: (cx, cy, r) => Array.from({ length: 3 }, (_, i) => {
                const a = (i * 2 * Math.PI) / 3 - Math.PI / 2;
                return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
            }),
        },
        {
            name: 'Cuadrado', sides: 4, vertices: 4, color: '#3B82F6',
            getPoints: (cx, cy, r) => Array.from({ length: 4 }, (_, i) => {
                const a = (i * 2 * Math.PI) / 4 - Math.PI / 4;
                return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
            }),
        },
        {
            name: 'Pentágono', sides: 5, vertices: 5, color: '#22C55E',
            getPoints: (cx, cy, r) => Array.from({ length: 5 }, (_, i) => {
                const a = (i * 2 * Math.PI) / 5 - Math.PI / 2;
                return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
            }),
        },
        {
            name: 'Hexágono', sides: 6, vertices: 6, color: '#A855F7',
            getPoints: (cx, cy, r) => Array.from({ length: 6 }, (_, i) => {
                const a = (i * 2 * Math.PI) / 6;
                return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
            }),
        },
        {
            name: 'Cuadrilátero irregular', sides: 4, vertices: 4, color: '#F97316',
            getPoints: (cx, cy, r) => [
                [cx - r * 0.3, cy - r],
                [cx + r, cy - r * 0.6],
                [cx + r * 0.7, cy + r * 0.8],
                [cx - r * 0.8, cy + r * 0.4],
            ],
        },
    ];

    const sideButtons = [2, 3, 4, 5, 6, 7, 8];
    const vertexButtons = [2, 3, 4, 5, 6, 7, 8];

    function render() {
        const shape = SHAPES[currentIdx % SHAPES.length];
        const points = shape.getPoints(200, 180, 120);
        
        let html = `
            <div class="flex flex-col items-center gap-4 p-4 max-w-2xl mx-auto">
                <div class="bg-green-100 text-green-700 px-4 py-2 rounded-full font-bold text-lg">
                    ⭐ Puntos: <span id="sides-score">${score}</span>
                </div>

                <!-- SVG Canvas -->
                <div class="relative bg-white rounded-2xl shadow-lg border-2 border-gray-100" style="width: 400px; height: 360px;">
                    <svg width="400" height="360" viewBox="0 0 400 360">
                        <defs>
                            <filter id="sv-shadow">
                                <feDropShadow dx="2" dy="3" stdDeviation="3" floodColor="rgba(0,0,0,0.12)" />
                            </filter>
                        </defs>

                        <!-- Polígono Forma -->
                        <polygon
                            points="${points.map(p => p.join(',')).join(' ')}"
                            fill="${shape.color}"
                            fill-opacity="0.25"
                            stroke="${shape.color}"
                            stroke-width="3"
                            filter="url(#sv-shadow)"
                            class="${animating ? 'animate-shape-appear' : ''}"
                            style="transform-origin: 200px 180px"
                        ></polygon>

                        <!-- Lados interactivos -->
                        ${points.map((p1, i) => {
                            const p2 = points[(i + 1) % points.length];
                            const isClicked = clickedSides.has(i);
                            const isActive = phase === 'sides';
                            return `
                                <g>
                                    <line
                                        x1="${p1[0]}" y1="${p1[1]}" x2="${p2[0]}" y2="${p2[1]}"
                                        stroke="transparent"
                                        stroke-width="${isActive ? 20 : 0}"
                                        class="${isActive ? 'cursor-pointer' : ''} side-line"
                                        data-idx="${i}"
                                    ></line>
                                    <line
                                        x1="${p1[0]}" y1="${p1[1]}" x2="${p2[0]}" y2="${p2[1]}"
                                        stroke="${isClicked ? '#3B82F6' : shape.color}"
                                        stroke-width="${isClicked ? 6 : 3}"
                                        stroke-opacity="${isClicked ? 1 : 0.5}"
                                        style="transition: all 0.3s; pointer-events: none;"
                                    ></line>
                                    ${isClicked ? `
                                        <g style="pointer-events: none;">
                                            <circle cx="${(p1[0] + p2[0]) / 2}" cy="${(p1[1] + p2[1]) / 2}" r="14" fill="#3B82F6" />
                                            <text x="${(p1[0] + p2[0]) / 2}" y="${(p1[1] + p2[1]) / 2 + 5}" text-anchor="middle" font-size="12" font-weight="bold" fill="white">${i + 1}</text>
                                        </g>
                                    ` : ''}
                                </g>
                            `;
                        }).join('')}

                        <!-- Vértices interactivos -->
                        ${points.map((p, i) => {
                            const isClicked = clickedVertices.has(i);
                            const isActive = phase === 'vertices';
                            return `
                                <g>
                                    <circle
                                        cx="${p[0]}" cy="${p[1]}"
                                        r="${isActive ? 18 : 8}"
                                        fill="transparent"
                                        class="${isActive ? 'cursor-pointer' : ''} vertex-dot"
                                        data-idx="${i}"
                                    ></circle>
                                    <circle
                                        cx="${p[0]}" cy="${p[1]}"
                                        r="${isClicked ? 14 : 7}"
                                        fill="${isClicked ? '#EF4444' : '#1a1a1a'}"
                                        stroke="${isClicked ? '#B91C1C' : '#333'}"
                                        stroke-width="2"
                                        style="transition: all 0.3s; pointer-events: none;"
                                        class="${isClicked ? 'animate-bounce-in' : ''}"
                                    ></circle>
                                    ${isClicked ? `
                                        <text x="${p[0]}" y="${p[1] + 5}" text-anchor="middle" font-size="11" font-weight="bold" fill="white" style="pointer-events: none;">V${i + 1}</text>
                                    ` : ''}
                                </g>
                            `;
                        }).join('')}
                    </svg>
                </div>

                <div id="phase-container" class="w-full flex flex-col items-center gap-3 w-full max-w-md"></div>
            </div>
        `;

        container.innerHTML = html;

        if (animating) { setTimeout(() => { animating = false; }, 600); }

        renderPhase(shape);
        bindInteractions();
    }

    function renderPhase(shape) {
        const ph = document.getElementById('phase-container');
        
        if (phase === 'sides') {
            const btns = sideButtons.map(n => `
                <button data-ans="${n}" class="ans-side w-14 h-14 rounded-xl text-xl font-bold shadow-md transition-all cursor-pointer active:scale-95 
                    ${sideAnswer == n ? 'bg-blue-500 text-white scale-110 ring-2 ring-blue-300' : 'bg-white text-gray-700 border-2 border-gray-200 hover:border-blue-400'}
                ">${n}</button>
            `).join('');
            
            ph.innerHTML = `
                <h2 class="text-xl font-bold text-gray-800 animate-bounce-in">👆 Haz clic en los lados y cuéntalos</h2>
                <p class="text-blue-600 font-bold text-lg">Lados marcados: ${clickedSides.size}</p>
                <p class="text-gray-600 font-semibold mb-2">¿Cuántos lados tiene el ${shape.name.toLowerCase()}?</p>
                <div class="flex gap-2 flex-wrap justify-center">${btns}</div>
                <button id="check-sides" class="mt-2 px-6 py-3 rounded-xl ${sideAnswer ? 'bg-green-500 hover:bg-green-600' : 'bg-gray-300 cursor-not-allowed'} text-white text-lg font-bold shadow-lg transition-all" ${!sideAnswer ? 'disabled' : ''}>
                    ✅ Comprobar lados
                </button>
            `;
            
            document.querySelectorAll('.ans-side').forEach(b => b.onclick = (e) => {
                sideAnswer = e.target.getAttribute('data-ans');
                render();
            });
            
            document.getElementById('check-sides').onclick = () => {
                if (parseInt(sideAnswer) === shape.sides) {
                    window.showFeedback('¡Correcto! 🎉', 'success');
                    phase = 'vertices';
                    render();
                } else {
                    window.showFeedback('¡Inténtalo otra vez! 💪', 'error');
                }
            };
            
        } else if (phase === 'vertices') {
            const btns = vertexButtons.map(n => `
                <button data-ans="${n}" class="ans-vert w-14 h-14 rounded-xl text-xl font-bold shadow-md transition-all cursor-pointer active:scale-95 
                    ${vertexAnswer == n ? 'bg-red-500 text-white scale-110 ring-2 ring-red-300' : 'bg-white text-gray-700 border-2 border-gray-200 hover:border-red-400'}
                ">${n}</button>
            `).join('');
            
            ph.innerHTML = `
                <h2 class="text-xl font-bold text-gray-800 animate-bounce-in">👆 Haz clic en los vértices y cuéntalos</h2>
                <p class="text-red-600 font-bold text-lg">Vértices marcados: ${clickedVertices.size}</p>
                <p class="text-gray-600 font-semibold mb-2">¿Cuántos vértices tiene el ${shape.name.toLowerCase()}?</p>
                <div class="flex gap-2 flex-wrap justify-center">${btns}</div>
                <button id="check-verts" class="mt-2 px-6 py-3 rounded-xl ${vertexAnswer ? 'bg-green-500 hover:bg-green-600' : 'bg-gray-300 cursor-not-allowed'} text-white text-lg font-bold shadow-lg transition-all" ${!vertexAnswer ? 'disabled' : ''}>
                    ✅ Comprobar vértices
                </button>
            `;
            
            document.querySelectorAll('.ans-vert').forEach(b => b.onclick = (e) => {
                vertexAnswer = e.target.getAttribute('data-ans');
                render();
            });
            
            document.getElementById('check-verts').onclick = () => {
                if (parseInt(vertexAnswer) === shape.vertices) {
                    window.showFeedback('¡Correcto! 🎉', 'success');
                    window.showConfetti();
                    score += 1;
                    phase = 'discovery';
                    render();
                } else {
                    window.showFeedback('¡Inténtalo otra vez! 💪', 'error');
                }
            };
            
        } else if (phase === 'discovery') {
            ph.innerHTML = `
                <div class="flex flex-col items-center gap-4 animate-bounce-in text-center mt-2">
                    <div class="bg-gradient-to-r from-amber-100 to-orange-100 px-8 py-6 rounded-2xl border-2 border-amber-300 shadow-lg">
                        <p class="text-3xl mb-2">🤔 ¡Mira!</p>
                        <p class="text-xl font-bold text-gray-800">El ${shape.name.toLowerCase()} tiene</p>
                        <div class="flex items-center justify-center gap-3 my-3">
                            <span class="bg-blue-500 text-white px-4 py-2 rounded-xl text-xl font-bold">${shape.sides} lados</span>
                            <span class="text-2xl">=</span>
                            <span class="bg-red-500 text-white px-4 py-2 rounded-xl text-xl font-bold">${shape.vertices} vértices</span>
                        </div>
                        <p class="text-lg text-amber-800 font-semibold">¡Siempre son iguales en un polígono!</p>
                    </div>
                    <button id="btn-reset" class="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-lg font-bold shadow-lg transition-all cursor-pointer active:scale-95">
                        ➡️ Siguiente forma
                    </button>
                </div>
            `;
            
            document.getElementById('btn-reset').onclick = () => {
                currentIdx++;
                clickedSides.clear();
                clickedVertices.clear();
                sideAnswer = '';
                vertexAnswer = '';
                phase = 'sides';
                animating = true;
                render();
            };
        }
    }

    function bindInteractions() {
        if (phase === 'sides') {
            document.querySelectorAll('.side-line').forEach(line => {
                line.onclick = (e) => {
                    let idx = parseInt(e.target.getAttribute('data-idx'));
                    if (clickedSides.has(idx)) clickedSides.delete(idx);
                    else clickedSides.add(idx);
                    render();
                };
            });
        }
        if (phase === 'vertices') {
            document.querySelectorAll('.vertex-dot').forEach(dot => {
                dot.onclick = (e) => {
                    let idx = parseInt(e.target.getAttribute('data-idx'));
                    if (clickedVertices.has(idx)) clickedVertices.delete(idx);
                    else clickedVertices.add(idx);
                    render();
                };
            });
        }
    }

    render();
};
