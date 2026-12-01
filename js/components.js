/**
 * Archivo de Componentes Comunes y Utilidades
 * Contiene funciones para mostrar mensajes de éxito/error y confeti.
 */

// --- Sistema de Feedback (Toast) ---
window.showFeedback = function(message, type = 'success') {
    // Si ya hay un feedback, lo borramos
    const existing = document.getElementById('global-feedback');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.id = 'global-feedback';
    
    // Clases base
    let classes = 'fixed top-4 left-1/2 transform -translate-x-1/2 px-6 py-3 rounded-full font-bold text-white shadow-xl z-50 animate-bounce-in flex items-center gap-2 ';
    
    if (type === 'success') {
        classes += 'bg-green-500';
    } else {
        classes += 'bg-red-500 animate-shake';
    }
    
    toast.className = classes;
    toast.innerHTML = message;
    
    document.body.appendChild(toast);

    // Desaparecer después de 2.5 segundos
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translate(-50%, -20px)';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 2500);
};

// --- Sistema de Confeti ---
window.showConfetti = function() {
    const container = document.createElement('div');
    container.className = 'fixed inset-0 pointer-events-none z-40 flex justify-center overflow-hidden';
    
    const colors = ['#EF4444', '#3B82F6', '#22C55E', '#EAB308', '#A855F7'];
    
    for (let i = 0; i < 50; i++) {
        const conf = document.createElement('div');
        const color = colors[Math.floor(Math.random() * colors.length)];
        const left = Math.random() * 100;
        const animDelay = Math.random() * 0.5;
        
        conf.className = 'absolute w-3 h-3 top-[-10%] animate-confetti-fall';
        conf.style.backgroundColor = color;
        conf.style.left = `${left}%`;
        conf.style.animationDelay = `${animDelay}s`;
        
        container.appendChild(conf);
    }
    
    document.body.appendChild(container);
    
    // Limpiar después de la animación
    setTimeout(() => container.remove(), 3000);
};

// --- Utilidades Matemáticas Comunes ---
window.randomBetween = function(a, b) {
    return a + Math.random() * (b - a);
};

window.shuffleArray = function(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
};
