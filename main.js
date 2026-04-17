/**
 * MAGNUS VIRTUAL HQ - CORE ENGINE
 * Interpreta la semilla JSON y construye el espacio WebXR
 */

const init = async () => {
    try {
        const urlParams = new URLSearchParams(window.location.search);
        const roomType = urlParams.get('room') || 'hall';
        let dataFile = './hall_data.json';
        
        if (roomType === 'finanzas') dataFile = './finanzas_data.json';
        if (roomType === 'tech') dataFile = './tech_data.json';
        if (roomType === 'auditoria') dataFile = './auditoria_data.json';
        
        const response = await fetch(dataFile);
        const data = await response.json();
        const hall = data.hall_central;

        // 1. Actualizar UI
        document.getElementById('room-name').innerText = hall.nombre;
        document.getElementById('room-desc').innerText = hall.descripcion.toUpperCase();

        // 2. Construir Mundo
        const world = document.getElementById('world-container');
        const { ancho, profundidad, alto } = hall.dimensiones;

        // Suelo Técnico
        const floor = document.createElement('a-plane');
        floor.setAttribute('rotation', '-90 0 0');
        floor.setAttribute('width', ancho);
        floor.setAttribute('height', profundidad);
        floor.setAttribute('material', `src: url(https://i.imgur.com/89S8SIs.png); repeat: 20 20; color: #111; roughness: 1; metalness: 0`);
        world.appendChild(floor);

        // Paredes
        const walls = [
            { pos: [0, alto / 2, -profundidad / 2], rot: [0, 0, 0] },
            { pos: [0, alto / 2, profundidad / 2], rot: [0, 180, 0] },
            { pos: [-ancho / 2, alto / 2, 0], rot: [0, 90, 0] },
            { pos: [ancho / 2, alto / 2, 0], rot: [0, -90, 0] }
        ];

        walls.forEach(w => {
            const wall = document.createElement('a-box');
            wall.setAttribute('position', w.pos.join(' '));
            wall.setAttribute('rotation', w.rot.join(' '));
            wall.setAttribute('width', ancho);
            wall.setAttribute('height', alto);
            wall.setAttribute('depth', 0.5);
            wall.setAttribute('material', 'color: #080808; metalness: 0.2; roughness: 0.8');
            world.appendChild(wall);
        });

        // 3. Portales Dinámicos
        hall.portales.forEach(p => {
            const portal = document.createElement('a-entity');
            portal.setAttribute('position', p.posicion.join(' '));

            // Base circular
            const base = document.createElement('a-entity');
            base.setAttribute('mixin', 'portal-base');
            portal.appendChild(base);

            // Monolito de energía
            const glow = document.createElement('a-entity');
            glow.setAttribute('mixin', 'portal-glow');
            glow.setAttribute('position', '0 1.75 0');
            glow.setAttribute('material', `color: ${p.color_tema}; emissive: ${p.color_tema}; emissiveIntensity: 2`);
            glow.setAttribute('class', 'interactive');
            glow.setAttribute('animation', 'property: position; to: 0 1.9 0; dir: alternate; dur: 2000; loop: true; easing: easeInOutSine');

            // Evento Click
            glow.addEventListener('click', () => {
                if (p.id === 'portal-magnus') {
                    window.location.href = '?room=finanzas';
                } else if (p.id === 'portal-tech') {
                    window.location.href = '?room=tech';
                } else if (p.id === 'portal-auditoria') {
                    window.location.href = '?room=auditoria';
                } else if (p.id === 'back-to-hall') {
                    window.location.href = '?room=hall';
                } else {
                    alert(`ACCEDIENDO A: ${p.nombre}\nESTADO: ${p.estado}`);
                }
            });

            portal.appendChild(glow);

            // Etiqueta Holográfica
            const label = document.createElement('a-text');
            label.setAttribute('value', p.nombre.toUpperCase());
            label.setAttribute('position', '0 4.2 0');
            label.setAttribute('align', 'center');
            label.setAttribute('color', 'white');
            label.setAttribute('width', '10');
            label.setAttribute('font', 'monoid');
            portal.appendChild(label);

            world.appendChild(portal);
        });

        // 4. Iluminación
        const lighting = document.getElementById('lighting-container');
        
        const ambient = document.createElement('a-light');
        ambient.setAttribute('type', 'ambient');
        ambient.setAttribute('color', hall.iluminacion.ambiente);
        ambient.setAttribute('intensity', '0.5');
        lighting.appendChild(ambient);

        const point = document.createElement('a-light');
        point.setAttribute('type', 'point');
        point.setAttribute('position', '0 5 0');
        point.setAttribute('color', hall.iluminacion.direccional);
        point.setAttribute('intensity', '0.8');
        lighting.appendChild(point);

        // 5. Layout Especial: Finanzas (Barras de Datos)
        if (hall.especial === 'finanzas_layout') {
            // ... (keep previous finance logic if needed, but here we overwrite or append)
            generateFinanceBars(world);
        }

        // 6. Layout Especial: Tech (Racks de Servidores)
        if (hall.especial === 'tech_layout') {
            generateServerRacks(world);
        }

        // 7. Layout Especial: Auditoría (Paneles Flotantes)
        if (hall.especial === 'auditoria_layout') {
            generateAuditoriaLayout(world);
        }

        // Ocultar Loading
        setTimeout(() => {
            document.getElementById('loading').style.opacity = '0';
            setTimeout(() => document.getElementById('loading').remove(), 500);
        }, 1500);

    } catch (error) {
        console.error("Error cargando la semilla:", error);
    }
};

// --- GENERADORES DE LAYOUT ---

function generateFinanceBars(container) {
    const graphContainer = document.createElement('a-entity');
    graphContainer.setAttribute('position', '0 0 -5');
    for(let i = 0; i < 12; i++) {
        const height = Math.random() * 8 + 2;
        const bar = document.createElement('a-box');
        bar.setAttribute('position', `${(i - 6) * 2} ${height/2} 0`);
        bar.setAttribute('width', '1');
        bar.setAttribute('height', height);
        bar.setAttribute('depth', '1');
        bar.setAttribute('material', `color: #ffd700; emissive: #ffd700; emissiveIntensity: 0.3; metalness: 0.8; roughness: 0.2`);
        bar.setAttribute('animation', `property: scale; from: 1 0.1 1; to: 1 1 1; dur: ${1000 + i*100}; easing: easeOutElastic`);
        graphContainer.appendChild(bar);
    }
    container.appendChild(graphContainer);
}

function generateServerRacks(container) {
    const rackContainer = document.createElement('a-entity');
    rackContainer.setAttribute('position', '0 0 -10');

    for(let row = -1; row <= 1; row += 2) {
        for(let i = 0; i < 5; i++) {
            const rack = document.createElement('a-box');
            rack.setAttribute('position', `${(i - 2) * 4} 2.5 ${row * 5}`);
            rack.setAttribute('width', '2');
            rack.setAttribute('height', '5');
            rack.setAttribute('depth', '2');
            rack.setAttribute('material', 'color: #111; metalness: 0.9; roughness: 0.1');
            
            // Luces de actividad
            for(let l = 0; l < 8; l++) {
                const led = document.createElement('a-sphere');
                led.setAttribute('radius', '0.05');
                led.setAttribute('position', `0.8 ${l * 0.5 - 1.8} 1.01`);
                led.setAttribute('material', 'color: #00ff66; emissive: #00ff66; emissiveIntensity: 2');
                led.setAttribute('animation', `property: material.emissiveIntensity; from: 2; to: 0.1; dur: ${Math.random() * 500 + 200}; dir: alternate; loop: true`);
                rack.appendChild(led);
            }
            rackContainer.appendChild(rack);
        }
    }
    container.appendChild(rackContainer);
}

function generateAuditoriaLayout(container) {
    const auditContainer = document.createElement('a-entity');
    auditContainer.setAttribute('position', '0 0 -8');

    for(let i = 0; i < 6; i++) {
        const panel = document.createElement('a-entity');
        panel.setAttribute('position', `${Math.cos(i) * 5} ${2 + i} ${Math.sin(i) * 5}`);
        panel.setAttribute('rotation', `0 ${-i * 60} 0`);

        const glass = document.createElement('a-plane');
        glass.setAttribute('width', '4');
        glass.setAttribute('height', '2');
        glass.setAttribute('material', 'color: #ffffff; transparent: true; opacity: 0.2; side: double');
        
        const text = document.createElement('a-text');
        text.setAttribute('value', `REPORT_ID: 00${i+1}\nSTATUS: VERIFIED\nCHECKSUM: OK`);
        text.setAttribute('align', 'center');
        text.setAttribute('color', '#5a7a9a');
        text.setAttribute('width', '3');
        text.setAttribute('position', '0 0 0.01');

        panel.appendChild(glass);
        panel.appendChild(text);
        
        panel.setAttribute('animation', `property: position; to: ${Math.cos(i) * 5} ${2.5 + i} ${Math.sin(i) * 5}; dir: alternate; dur: 3000; loop: true; easing: easeInOutSine`);
        
        auditContainer.appendChild(panel);
    }
    container.appendChild(auditContainer);
}

init();
