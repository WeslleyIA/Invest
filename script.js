// CAMINHO: script.js

document.addEventListener('DOMContentLoaded', function() {
    
    /* =========================================
       1. MENU MOBILE E NAVEGAÇÃO
       ========================================= */
    const navMenu = document.getElementById('nav-menu'),
          navToggle = document.getElementById('nav-toggle'),
          navClose = document.getElementById('nav-close');

    // Mostrar Menu
    if(navToggle) {
        navToggle.addEventListener('click', () => {
            navMenu.classList.add('show-menu');
        });
    }

    // Esconder Menu (botão fechar)
    if(navClose) {
        navClose.addEventListener('click', () => {
            navMenu.classList.remove('show-menu');
        });
    }

    // Esconder Menu ao clicar em links
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(n => n.addEventListener('click', () => {
        navMenu.classList.remove('show-menu');
    }));


    /* =========================================
       2. ANIMAÇÃO DE SCROLL (FADE IN)
       ========================================= */
    const observerOptions = {
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const elementsToAnimate = document.querySelectorAll('.fade-in');
    elementsToAnimate.forEach(el => observer.observe(el));


    /* =========================================
       3. SIMULADOR DE INVESTIMENTOS (LÓGICA)
       ========================================= */
    const btnCalcular = document.querySelector('.btn-full');
    
    if(btnCalcular) {
        btnCalcular.addEventListener('click', async (e) => {
            e.preventDefault();
            
            // Inputs
            const tickerInput = document.getElementById('ativo');
            const aporteInput = document.getElementById('aporte');
            const tempoInput = document.getElementById('tempo');
            const resultadoDiv = document.querySelector('.simulator-result-placeholder');

            // Valores
            const ticker = tickerInput.value.toUpperCase().trim();
            const aporte = parseFloat(aporteInput.value);
            const anos = parseInt(tempoInput.value);

            // Validação
            if (!ticker || isNaN(aporte) || isNaN(anos)) {
                alert("Por favor, preencha o Ativo, o Valor Mensal e o Tempo.");
                return;
            }

            // UI de Loading
            resultadoDiv.innerHTML = `
                <div style="padding: 2rem; text-align: center;">
                    <i class="fa-solid fa-spinner fa-spin" style="font-size: 2rem; color: var(--accent-color);"></i>
                    <p style="margin-top: 1rem; color: var(--text-light);">Consultando B3 para ${ticker}...</p>
                </div>
            `;

            try {
                // CHAMA A API INTERNA (api/quote.js)
                const response = await fetch(`/api/quote?ticker=${ticker}`);
                const data = await response.json();

                if (data.error) {
                    resultadoDiv.innerHTML = `
                        <div style="text-align: center; color: #ef4444; padding: 1rem;">
                            <i class="fa-solid fa-circle-exclamation" style="font-size: 2rem; margin-bottom: 10px;"></i>
                            <p>Não encontramos o ativo <strong>${ticker}</strong>.</p>
                            <small>Tente: PETR4, VALE3, MXRF11...</small>
                        </div>`;
                    return;
                }

                // --- CÁLCULOS MATEMÁTICOS ---
                
                const precoAtual = data.price;
                const meses = anos * 12;

                // Lógica de Taxa: Se a API retornar 0 ou null (ex: empresa sem lucro),
                // usamos uma média de mercado conservadora (10% a.a.) para a simulação não quebrar.
                // Se a API retornar valor (ex: 0.08), usamos o valor real.
                let taxaAnual = data.dy && data.dy > 0 ? data.dy : 0.10;
                let taxaMensal = Math.pow(1 + taxaAnual, 1 / 12) - 1;
                
                let avisoTaxa = data.dy && data.dy > 0 
                    ? `Baseado no DY atual de ${(data.dy * 100).toFixed(2)}% a.a.` 
                    : `Usando média de mercado (10% a.a.) pois o ativo não possui histórico recente estável.`;

                // Fórmula Juros Compostos (Série de Pagamentos / Aporte Mensal)
                // FV = PMT * [((1 + i)^n - 1) / i]
                const valorFinal = aporte * ((Math.pow(1 + taxaMensal, meses) - 1) / taxaMensal);
                const totalInvestido = aporte * meses;
                const rendimento = valorFinal - totalInvestido;

                // Renderiza o Resultado
                resultadoDiv.innerHTML = `
                    <div style="text-align: left; width: 100%; animation: fadeIn 0.5s ease;">
                        
                        <div style="display: flex; align-items: center; gap: 15px; margin-bottom: 20px; border-bottom: 1px solid #e2e8f0; padding-bottom: 15px;">
                            <img src="${data.logo}" style="width: 50px; height: 50px; border-radius: 50%; object-fit: cover; border: 1px solid #e2e8f0;">
                            <div>
                                <h3 style="margin: 0; color: var(--primary-color); font-size: 1.2rem;">${data.symbol}</h3>
                                <p style="margin: 0; font-size: 0.9rem; color: #64748b;">${data.name}</p>
                            </div>
                            <div style="margin-left: auto; text-align: right;">
                                <small style="display: block; color: #64748b;">Cotação</small>
                                <strong style="color: var(--primary-color);">R$ ${precoAtual.toFixed(2)}</strong>
                            </div>
                        </div>
                        
                        <div style="display: grid; gap: 10px; grid-template-columns: 1fr 1fr; margin-bottom: 15px;">
                            <div style="background: #f8fafc; padding: 15px; border-radius: 8px; border: 1px solid #e2e8f0;">
                                <p style="font-size: 0.8rem; color: #64748b; margin-bottom: 5px;">Saiu do seu bolso</p>
                                <strong style="font-size: 1.1rem; color: var(--primary-color);">R$ ${totalInvestido.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</strong>
                            </div>
                            <div style="background: #ecfdf5; padding: 15px; border-radius: 8px; border: 1px solid #10b981;">
                                <p style="font-size: 0.8rem; color: #15803d; margin-bottom: 5px;">Total Bruto Estimado</p>
                                <strong style="font-size: 1.1rem; color: #15803d;">R$ ${valorFinal.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</strong>
                            </div>
                        </div>

                        <div style="background: #f0f9ff; padding: 10px; border-radius: 6px; margin-bottom: 15px; text-align: center;">
                            <span style="font-size: 0.9rem; color: #0369a1;">
                                <i class="fa-solid fa-arrow-trend-up"></i> Rendimento: <strong>R$ ${rendimento.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</strong>
                            </span>
                        </div>
                        
                        <p style="font-size: 0.75rem; text-align: center; color: #94a3b8; line-height: 1.4;">
                            *Simulação projetada para <strong>${anos} anos</strong>. <br>
                            ${avisoTaxa}<br>
                            Isenção de responsabilidade: Rentabilidade passada não garante futuro.
                        </p>
                    </div>
                `;

            } catch (error) {
                console.error(error);
                resultadoDiv.innerHTML = `<p style="color: red; text-align: center;">Erro de conexão. Verifique se o servidor ("vercel dev") está rodando.</p>`;
            }
        });
    }
});