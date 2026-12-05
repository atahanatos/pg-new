// arrastavel.js - utilitário compartilhado para deixar elementos position:fixed
// arrastáveis e lembrar a posição no localStorage.
// Carregado ANTES dos outros módulos (veja manifest.json).

/**
 * @param {HTMLElement} painel  elemento position:fixed que vai se mover
 * @param {HTMLElement} alca    parte que o usuário segura para arrastar
 * @param {string} chave        chave do localStorage onde a posição é salva
 * @param {{soHorizontal?: boolean}} [opcoes]  soHorizontal: só move para os lados
 *                               (fica preso no topo, ex.: a aba de gota)
 * @returns {{ restaurar: () => boolean, temPosicaoSalva: () => boolean }}
 *
 * Se a alça também é clicável (ex.: um botão), o clique só dispara quando
 * o usuário NÃO arrastou — arrastar mais de 4px cancela o clique.
 */
function tornarPainelArrastavel(painel, alca, chave, opcoes = {}) {
    const nada = { restaurar: () => false, temPosicaoSalva: () => false };
    if (!painel || !alca) return nada;

    const limitar = (x, y) => {
        const maxX = Math.max(0, window.innerWidth - painel.offsetWidth);
        const maxY = Math.max(0, window.innerHeight - painel.offsetHeight);
        return [Math.min(Math.max(0, x), maxX), Math.min(Math.max(0, y), maxY)];
    };
    const posicionar = (x, y) => {
        [x, y] = limitar(x, y);
        painel.style.left = x + 'px';
        painel.style.right = 'auto';
        if (!opcoes.soHorizontal) {
            painel.style.top = y + 'px';
            painel.style.bottom = 'auto';
        }
    };
    const lerSalvo = () => {
        try {
            const s = JSON.parse(localStorage.getItem(chave) || 'null');
            return s && typeof s.x === 'number' && typeof s.y === 'number' ? s : null;
        } catch (e) { return null; }
    };
    const restaurar = () => {
        const s = lerSalvo();
        if (!s) return false;
        posicionar(s.x, s.y);
        return true;
    };

    restaurar();

    let inicioX = 0, inicioY = 0, offX = 0, offY = 0;
    let segurando = false, moveu = false;

    alca.style.touchAction = 'none';

    alca.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        // Não começa arrasto ao clicar em botões/inputs DENTRO da alça
        if (e.target !== alca && e.target.closest('button, input, select, textarea, a')) return;
        const r = painel.getBoundingClientRect();
        inicioX = e.clientX; inicioY = e.clientY;
        offX = e.clientX - r.left; offY = e.clientY - r.top;
        segurando = true; moveu = false;
        alca.setPointerCapture(e.pointerId);
    });
    alca.addEventListener('pointermove', (e) => {
        if (!segurando) return;
        if (!moveu && Math.hypot(e.clientX - inicioX, e.clientY - inicioY) < 4) return;
        moveu = true;
        alca.style.cursor = 'grabbing';
        posicionar(e.clientX - offX, e.clientY - offY);
    });
    const soltar = (e) => {
        if (!segurando) return;
        segurando = false;
        alca.style.cursor = '';
        try { alca.releasePointerCapture(e.pointerId); } catch (_) { }
        if (moveu) {
            const r = painel.getBoundingClientRect();
            localStorage.setItem(chave, JSON.stringify({ x: r.left, y: r.top }));
        }
    };
    alca.addEventListener('pointerup', soltar);
    alca.addEventListener('pointercancel', soltar);

    // Depois de arrastar, engole o clique para não abrir/fechar sem querer
    alca.addEventListener('click', (e) => {
        if (moveu) {
            e.stopImmediatePropagation();
            e.preventDefault();
            moveu = false;
        }
    }, true);

    // Se a janela diminuir, puxa de volta para dentro da tela
    window.addEventListener('resize', () => {
        if (!painel.isConnected || painel.style.left === '' || painel.offsetWidth === 0) return;
        const r = painel.getBoundingClientRect();
        posicionar(r.left, r.top);
    });

    return { restaurar, temPosicaoSalva: () => !!lerSalvo() };
}
