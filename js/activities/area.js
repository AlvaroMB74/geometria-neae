/**
 * Actividad: Área (Contar Cuadrados)
 */

window.area_render = function(container) {
    const GRID_ROWS = 10;
    const GRID_COLS = 10;
    const CELL_SIZE = 32;

    const PAIR_COLORS = [
        { a: '#EF4444', b: '#3B82F6' },
        { a: '#22C55E', b: '#A855F7' },
        { a: '#F97316', b: '#14B8A6' },
        { a: '#EC4899', b: '#EAB308' },
        { a: '#6366F1', b: '#EF4444' },
        { a: '#14B8A6', b: '#F97316' },
    ];

    function randomShape() {
        const generators = [makeRect, makeLShape, makeTShape, makeStaircase, makePlus, makeUShape, makeZShape, makeBigRect, makeCorner];
        return generators[Math.floor(Math.random() * generators.length)]();
    }

    function makeRect() {
        const rows = 2 + Math.floor(Math.random() * 3);
        const cols = 3 + Math.floor(Math.random() * 4);
        const offR = Math.floor(Math.random() * (GRID_ROWS - rows + 1));
        const offC = Math.floor(Math.random() * (GRID_COLS - cols + 1));
        const cells = [];
        for (let r = 0; r < rows; r++)
            for (let c = 0; c < cols; c++)
                cells.push({ row: offR + r, col: offC + c });
        return cells;
    }

    function makeBigRect() {
        const rows = 4 + Math.floor(Math.random() * 3);
        const cols = 4 + Math.floor(Math.random() * 3);
        const offR = Math.floor(Math.random() * (GRID_ROWS - rows + 1));
        const offC = Math.floor(Math.random() * (GRID_COLS - cols + 1));
        const cells = [];
        for (let r = 0; r < rows; r++)
            for (let c = 0; c < cols; c++)
                cells.push({ row: offR + r, col: offC + c });
        return cells;
    }

    function makeLShape() {
        const cells = [];
        const h = 3 + Math.floor(Math.random() * 3);
        const w = 2 + Math.floor(Math.random() * 2);
        const offR = Math.floor(Math.random() * (GRID_ROWS - h + 1));
        const offC = Math.floor(Math.random() * (GRID_COLS - w + 1));
        for (let r = 0; r < h; r++) cells.push({ row: offR + r, col: offC });
        for (let c = 1; c < w; c++) cells.push({ row: offR + h - 1, col: offC + c });
        return cells;
    }

    function makeTShape() {
        const cells = [];
        const w = 4 + Math.floor(Math.random() * 3);
        const stem = 2 + Math.floor(Math.random() * 2);
        const offR = Math.floor(Math.random() * (GRID_ROWS - stem - 1));
        const offC = Math.floor(Math.random() * (GRID_COLS - w + 1));
        for (let c = 0; c < w; c++) cells.push({ row: offR, col: offC + c });
        for (let r = 1; r <= stem; r++) cells.push({ row: offR + r, col: offC + Math.floor(w / 2) });
        return cells;
    }

    function makeStaircase() {
        const cells = [];
        const steps = 4 + Math.floor(Math.random() * 3);
        const offR = Math.floor(Math.random() * (GRID_ROWS - steps + 1));
        const offC = Math.floor(Math.random() * (GRID_COLS - steps + 1));
        for (let i = 0; i < steps; i++) {
            cells.push({ row: offR + i, col: offC + i });
            cells.push({ row: offR + i, col: offC + i + 1 });
        }
        return cells;
    }

    function makePlus() {
        const cells = [];
        const arm = 2;
        const size = 2 * arm + 1;
        const offR = Math.floor(Math.random() * (GRID_ROWS - size + 1));
        const offC = Math.floor(Math.random() * (GRID_COLS - size + 1));
        const mid = arm;
        for (let r = 0; r < size; r++)
            for (let c = 0; c < size; c++)
                if (r === mid || c === mid)
                    cells.push({ row: offR + r, col: offC + c });
        return cells;
    }

    function makeUShape() {
        const cells = [];
        const h = 4 + Math.floor(Math.random() * 2);
        const w = 4 + Math.floor(Math.random() * 2);
        const offR = Math.floor(Math.random() * (GRID_ROWS - h + 1));
        const offC = Math.floor(Math.random() * (GRID_COLS - w + 1));
        for (let r = 0; r < h; r++) {
            cells.push({ row: offR + r, col: offC });
            cells.push({ row: offR + r, col: offC + w - 1 });
        }
        for (let c = 0; c < w; c++) cells.push({ row: offR + h - 1, col: offC + c });
        return cells;
    }

    function makeZShape() {
        const cells = [];
        const w = 4 + Math.floor(Math.random() * 2);
        const offR = 1 + Math.floor(Math.random() * (GRID_ROWS - 4));
        const offC = Math.floor(Math.random() * (GRID_COLS - w));
        for (let c = 0; c < w; c++) cells.push({ row: offR, col: offC + c });
        const mid = Math.floor(w / 2);
        cells.push({ row: offR + 1, col: offC + mid });
        for (let c = 0; c < w; c++) cells.push({ row: offR + 2, col: offC + c });
        return cells;
    }

    function makeCorner() {
        const cells = [];
        const s = 3 + Math.floor(Math.random() * 3);
        const offR = Math.floor(Math.random() * (GRID_ROWS - s + 1));
        const offC = Math.floor(Math.random() * (GRID_COLS - s + 1));
        for (let c = 0; c < s; c++) cells.push({ row: offR, col: offC + c });
        for (let r = 1; r < s; r++) cells.push({ row: offR + r, col: offC });
        return cells;
    }

    let round = 0;
    let shapeA = randomShape();
    let shapeB = randomShape();
    let clickedA = new Set();
    let clickedB = new Set();
    let submitted = false;
    let score = 0;

    let cellSetA = new Set(shapeA.map(c => `${c.row}-${c.col}`));
    let cellSetB = new Set(shapeB.map(c => `${c.row}-${c.col}`));

    function render() {
        const colorPair = PAIR_COLORS[round % PAIR_COLORS.length];
        const areaA = shapeA.length;
        const areaB = shapeB.length;

        function getGridHTML(cellSet, clicked, color, isGridA) {
            let cellsHTML = '';
            for (let r = 0; r < GRID_ROWS; r++) {
                for (let c = 0; c < GRID_COLS; c++) {
                    const key = `${r}-${c}`;
                    const isInShape = cellSet.has(key);
                    const isClicked = clicked.has(key);
                    
                    let bgCol = '';
                    if (isInShape) {
                        bgCol = isClicked ? color : color + '25'; // hex con opacidad
                    }

                    cellsHTML += `
                        <div data-r="${r}" data-c="${c}" data-grid="${isGridA ? 'A' : 'B'}" class="grid-cell border border-gray-100 flex items-center justify-center transition-all duration-150 ${isInShape && !submitted ? 'cursor-pointer hover:brightness-110' : ''} ${isClicked ? 'animate-bounce-in' : ''}" style="width: ${CELL_SIZE}px; height: ${CELL_SIZE}px; ${bgCol ? `background-color: ${bgCol};` : ''}">
                            ${isClicked ? '<span class="text-white text-xs font-bold">✓</span>' : ''}
                        </div>
                    `;
                }
            }
            return cellsHTML;
        }

        const btnDisabled = clickedA.size === 0 || clickedB.size === 0;

        let compText = '';
        if (clickedA.size > 0 && clickedB.size > 0) {
            compText = `
                <p class="text-center mt-2 text-sm font-semibold text-gray-600">
                    Diferencia: <strong class="text-indigo-700">${Math.abs(clickedA.size - clickedB.size)} cuadrados</strong>
                    ${clickedA.size > clickedB.size ? ' — A es más grande' : (clickedB.size > clickedA.size ? ' — B es más grande' : ' — Son iguales')}
                </p>
            `;
        }

        container.innerHTML = `
            <div class="flex flex-col items-center gap-4 p-4 max-w-4xl mx-auto">
                <div class="bg-green-100 text-green-700 px-4 py-2 rounded-full font-bold text-lg animate-bounce-in">
                    ⭐ Puntos: ${score}
                </div>

                <h2 class="text-xl font-bold text-gray-800 text-center">Cuenta los cuadrados de cada figura y compáralas</h2>
                <p class="text-gray-500 text-center text-sm">Haz clic en cada cuadrado sombreado para contarlos</p>

                <div class="flex flex-col sm:flex-row items-start gap-6 justify-center mt-4">
                    <!-- Figura A -->
                    <div class="flex flex-col items-center gap-2">
                        <span class="text-lg font-bold text-gray-700">Figura A</span>
                        <div class="border-2 border-gray-400 bg-white rounded-lg overflow-hidden" style="display: grid; grid-template-columns: repeat(${GRID_COLS}, ${CELL_SIZE}px); grid-template-rows: repeat(${GRID_ROWS}, ${CELL_SIZE}px);">
                            ${getGridHTML(cellSetA, clickedA, colorPair.a, true)}
                        </div>
                        <div class="flex items-center gap-2 mt-1">
                            <span class="text-sm text-gray-500">Contados:</span>
                            <span class="text-2xl font-bold" style="color: ${colorPair.a};">${clickedA.size}</span>
                            ${submitted ? `<span class="text-sm text-gray-400 ml-2">(total: <strong>${cellSetA.size}</strong>)</span>` : ''}
                        </div>
                    </div>

                    <div class="text-3xl font-bold text-gray-400 self-center mt-8">VS</div>

                    <!-- Figura B -->
                    <div class="flex flex-col items-center gap-2">
                        <span class="text-lg font-bold text-gray-700">Figura B</span>
                        <div class="border-2 border-gray-400 bg-white rounded-lg overflow-hidden" style="display: grid; grid-template-columns: repeat(${GRID_COLS}, ${CELL_SIZE}px); grid-template-rows: repeat(${GRID_ROWS}, ${CELL_SIZE}px);">
                            ${getGridHTML(cellSetB, clickedB, colorPair.b, false)}
                        </div>
                        <div class="flex items-center gap-2 mt-1">
                            <span class="text-sm text-gray-500">Contados:</span>
                            <span class="text-2xl font-bold" style="color: ${colorPair.b};">${clickedB.size}</span>
                            ${submitted ? `<span class="text-sm text-gray-400 ml-2">(total: <strong>${cellSetB.size}</strong>)</span>` : ''}
                        </div>
                    </div>
                </div>

                <div class="bg-gradient-to-r from-indigo-50 to-purple-50 p-4 rounded-2xl border-2 border-indigo-200 w-full max-w-lg mt-4 animate-bounce-in">
                    <p class="font-bold text-indigo-800 text-center mb-2">🤔 Después de contar, responde:</p>
                    <div class="flex items-center gap-2 justify-center flex-wrap">
                        <span class="bg-red-100 text-red-700 px-3 py-1 rounded-lg font-bold text-sm">A: ${clickedA.size} cuadrados</span>
                        <span class="font-bold text-gray-400">vs</span>
                        <span class="bg-blue-100 text-blue-700 px-3 py-1 rounded-lg font-bold text-sm">B: ${clickedB.size} cuadrados</span>
                    </div>
                    ${compText}
                </div>

                <button id="btn-submit" class="px-8 py-4 rounded-xl ${btnDisabled ? 'bg-gray-300 cursor-not-allowed' : 'bg-green-500 hover:bg-green-600'} text-white text-xl font-bold shadow-lg transition-all cursor-pointer active:scale-95" ${btnDisabled ? 'disabled' : ''}>
                    ✅ Comprobar respuesta
                </button>

                <button id="btn-next" class="px-5 py-2 rounded-lg text-gray-500 hover:text-gray-700 font-medium cursor-pointer mt-2">
                    ⏭️ Siguiente
                </button>
            </div>
        `;

        bindEvents();
    }

    function bindEvents() {
        document.getElementById('btn-next').onclick = nextRound;
        document.getElementById('btn-submit').onclick = submitAnswer;

        document.querySelectorAll('.grid-cell').forEach(cell => {
            cell.onclick = (e) => {
                const el = e.currentTarget;
                const r = el.getAttribute('data-r');
                const c = el.getAttribute('data-c');
                const isGridA = el.getAttribute('data-grid') === 'A';
                if (isGridA) toggleA(r, c);
                else toggleB(r, c);
            };
        });
    }

    function toggleA(r, c) {
        if (submitted) return;
        const key = `${r}-${c}`;
        if (!cellSetA.has(key)) return;
        if (clickedA.has(key)) clickedA.delete(key);
        else clickedA.add(key);
        render();
    }

    function toggleB(r, c) {
        if (submitted) return;
        const key = `${r}-${c}`;
        if (!cellSetB.has(key)) return;
        if (clickedB.has(key)) clickedB.delete(key);
        else clickedB.add(key);
        render();
    }

    function submitAnswer() {
        const countA = clickedA.size;
        const countB = clickedB.size;
        const areaA = shapeA.length;
        const areaB = shapeB.length;

        if (countA === areaA && countB === areaB) {
            const diff = Math.abs(areaA - areaB);
            const relation = areaA > areaB ? 'La figura A es más grande' : (areaB > areaA ? 'La figura B es más grande' : 'Las dos figuras son iguales');
            window.showFeedback(`¡Correcto! A = ${areaA}, B = ${areaB}. ${relation}. Diferencia: ${diff}`, 'success');
            window.showConfetti();
            score++;
            submitted = true;
            render();
        } else if (countA !== areaA && countB !== areaB) {
            window.showFeedback(`Cuentaste ${countA} en A (son ${areaA}) y ${countB} en B (son ${areaB}). ¡Inténtalo! 💪`, 'error');
        } else if (countA !== areaA) {
            window.showFeedback(`En la figura A contaste ${countA}, pero son ${areaA}. ¡Inténtalo! 💪`, 'error');
        } else {
            window.showFeedback(`En la figura B contaste ${countB}, pero son ${areaB}. ¡Inténtalo! 💪`, 'error');
        }
    }

    function nextRound() {
        round++;
        shapeA = randomShape();
        shapeB = randomShape();
        clickedA.clear();
        clickedB.clear();
        submitted = false;
        cellSetA = new Set(shapeA.map(c => `${c.row}-${c.col}`));
        cellSetB = new Set(shapeB.map(c => `${c.row}-${c.col}`));
        render();
    }

    render();
};
