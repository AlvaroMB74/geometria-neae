/**
 * Archivo Principal: Gestión de Pestañas y Vistas
 * Este archivo crea la barra lateral/superior y cambia la vista activa.
 */

// Definición de las actividades disponibles.
// Cada actividad añadirá su propia función render(container_id) al cargarse.
const TAB_DATA = [
    { id: 'shapes', label: 'Formas', icon: '🟦', script: 'shapes_render' },
    { id: 'sides', label: 'Lados', icon: '🟩', script: 'sides_render' },
    { id: 'ruler', label: 'Regla', icon: '🟨', script: 'ruler_render' },
    { id: 'angles', label: 'Ángulos', icon: '🟧', script: 'angles_render' },
    { id: 'dots', label: 'Puntos', icon: '🟪', script: 'dots_render' },
    { id: 'area', label: 'Área', icon: '🟫', script: 'area_render' }
];

let currentTab = 'shapes';

// Inicialización cuando el DOM está listo
document.addEventListener('DOMContentLoaded', () => {
    renderTabs();
    loadActivity(currentTab);
});

// Dibuja los botones de las pestañas
function renderTabs() {
    const container = document.getElementById('tabs-container');
    container.innerHTML = ''; // Limpiar

    TAB_DATA.forEach(tab => {
        const btn = document.createElement('button');
        const isActive = tab.id === currentTab;
        
        // Clases dinámicas dependiendo de si está activa o no (igual que Tailwind en React)
        btn.className = `flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all duration-300 ${
            isActive 
                ? 'bg-white text-orange-600 shadow-sm ring-1 ring-black/5 scale-100 z-10' 
                : 'text-gray-600 hover:text-gray-900 hover:bg-black/5 scale-95 opacity-80 hover:opacity-100'
        }`;
        
        btn.innerHTML = `
            <span class="text-xl ${isActive ? 'animate-bounce-in' : ''}">${tab.icon}</span>
            <span class="${isActive ? '' : 'hidden sm:inline'}">${tab.label}</span>
        `;
        
        // Al hacer clic, cambiar pestaña
        btn.onclick = () => {
            if (currentTab !== tab.id) {
                currentTab = tab.id;
                renderTabs(); // Redibujar barra
                loadActivity(currentTab); // Cargar nueva actividad
            }
        };

        container.appendChild(btn);
    });
}

// Carga la vista de la actividad invocando la función global de cada script
function loadActivity(tabId) {
    const activityContainer = document.getElementById('activity-container');
    
    // Limpiar el contenedor actual
    activityContainer.innerHTML = '';

    // Ejecutar cleanup previo si existe
    if (typeof window.currentCleanup === 'function') {
        window.currentCleanup();
        window.currentCleanup = null;
    }

    const tab = TAB_DATA.find(t => t.id === tabId);
    if (!tab) return;

    // Buscar si existe la función global que renderiza esta actividad
    if (typeof window[tab.script] === 'function') {
        window[tab.script](activityContainer);
    } else {
        // Pantalla de "Próximamente" si aún no la hemos programado
        activityContainer.innerHTML = `
            <div class="flex flex-col items-center justify-center py-20 gap-4">
                <div class="text-6xl animate-bounce">${tab.icon}</div>
                <p class="text-xl font-bold text-gray-500">Estamos construyendo esta actividad en JS puro...</p>
            </div>
        `;
    }
}
