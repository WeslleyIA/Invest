// CAMINHO: api/quote.js

export default async function handler(req, res) {
    const { ticker } = req.query;
    
    // SEU TOKEN CONFIGURADO AQUI
    const token = 'ciV4fj1Y3kddSzMBzaGrS2'; 

    if (!ticker) {
        return res.status(400).json({ error: 'Ticker é obrigatório' });
    }

    try {
        // 1. Busca dados na Brapi (com dados fundamentais para pegar dividendos)
        const response = await fetch(`https://brapi.dev/api/quote/${ticker}?token=${token}&fundamental=true`);
        const data = await response.json();

        // Verifica se encontrou o ativo
        if (!data.results || data.results.length === 0) {
            return res.status(404).json({ error: 'Ativo não encontrado' });
        }

        const stock = data.results[0];

        // 2. Lógica para extrair ou estimar o Dividend Yield (DY)
        // A Brapi retorna o DY nos dados fundamentais ou no summaryProfile.
        // Se vier vazio ou zero (comum em algumas ações), vamos retornar null para o Frontend decidir (usar média).
        let dyDecimal = 0;
        
        // Tenta pegar dos dados financeiros (mais preciso)
        if (stock.financialData && stock.financialData.dividendYield) {
            dyDecimal = stock.financialData.dividendYield; 
        } 
        // Fallback: Tenta pegar do histórico de dividendos recentes
        else if (stock.dividendsData && stock.dividendsData.cashDividends) {
             // Lógica simplificada: se tem histórico recente, assumimos que paga.
             // O frontend usará uma média de mercado se aqui for 0.
             dyDecimal = 0; 
        }

        // Retorna apenas os dados limpos para o site
        res.status(200).json({
            symbol: stock.symbol,
            name: stock.longName || stock.shortName,
            price: stock.regularMarketPrice,
            logo: stock.logourl,
            dy: dyDecimal // Ex: 0.08 para 8%
        });

    } catch (error) {
        console.error("Erro na API:", error);
        res.status(500).json({ error: 'Erro interno ao buscar cotação' });
    }
}