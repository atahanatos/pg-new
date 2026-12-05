(function() {
// O "X" das poltronas ocupadas é feito só por CSS (styles/xnator.css),
// sem alterar o texto que o site controla.

// Adiciona a barra "SAÍDA | CHEGADA" embaixo do mapa de poltronas
function adicionarHorariosNoMapa() {
    try {
        const cardsAbertos = document.querySelectorAll('.sales-service-card.opened');

        cardsAbertos.forEach(card => {
            if (card.querySelector('.barra-horarios-customizada')) return;

            // --- EXTRAÇÃO SEGURA DE HORÁRIOS ---
            // Mesmo que seja uma viagem de conexão e os dados venham diferentes, ele não quebra
            const tagHorarios = Array.from(card.querySelectorAll('.service-col-3 b'))
                                     .map(b => b.innerText.trim())
                                     .filter(texto => texto.length > 0);

            const horarioSaida = tagHorarios.length > 0 ? tagHorarios[0] : "--:--";
            const horarioChegada = tagHorarios.length > 1 ? tagHorarios[tagHorarios.length - 1] : "--:--";

            const areaRotas = card.querySelector('.seat-map-route');
            if (!areaRotas) return;

            const barraHorarios = document.createElement('div');
            barraHorarios.className = 'barra-horarios-customizada';

            // Layout com "white-space: nowrap" para o texto nunca quebrar pra linha de baixo
            barraHorarios.innerHTML = `
                <div style="text-align: center; padding: 12px; margin-top: 20px; margin-bottom: 10px; background: #ffffff; border: 1px solid #eaeaea; border-radius: 8px; width: 100%; box-sizing: border-box; box-shadow: 0 4px 12px rgba(0,0,0,0.03);">
                    <div style="display: flex; justify-content: center; align-items: center; gap: 15px; font-size: 14px; color: #666; font-weight: 500; width: 100%; white-space: nowrap; font-family: 'Inter', -apple-system, sans-serif;">
                        <span>SAÍDA: <span style="color: #111; font-weight: 600;">${horarioSaida}</span></span>
                        <span style="color: #ddd; font-size: 15px;">|</span>
                        <span>CHEGADA: <span style="color: #111; font-weight: 600;">${horarioChegada}</span></span>
                    </div>
                </div>
            `;

            const legenda = areaRotas.querySelector('.seat-map-toggle-legend');
            if (legenda) {
                areaRotas.insertBefore(barraHorarios, legenda);
            } else {
                areaRotas.appendChild(barraHorarios);
            }
        });
    } catch (erroGeral) {
        console.error("Erro:", erroGeral);
    }
}

const observer = new MutationObserver(() => {
    adicionarHorariosNoMapa();
});
observer.observe(document.body, { childList: true, subtree: true });
})();
