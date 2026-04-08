const db = require('../models/database');

exports.createOrder = (req, res) => {
    // Simulando que o Comprador logado seja o ID 4 (Loja do Consumidor)
    const comprador_id = 4; 
    const { produto_id, quantidade } = req.body;

    if (!produto_id || quantidade < 1) {
        return res.status(400).json({ error: "Produto e quantidade válidos são obrigatórios." });
    }

    // 1. Buscar detalhes do produto e suas regras de preço
    db.get(`SELECT fornecedor_id FROM products WHERE id = ?`, [produto_id], (err, product) => {
        if (err || !product) return res.status(404).json({ error: "Produto não encontrado." });

        db.all(`SELECT quantidade_minima, preco_unitario FROM price_tiers WHERE produto_id = ? ORDER BY quantidade_minima DESC`, [produto_id], (err, tiers) => {
            if (err) return res.status(500).json({ error: err.message });

            // 2. Encontrar o preço unitário correto no backend
            let preco_unitario = tiers[tiers.length - 1].preco_unitario; // Preço padrão (menor)
            for (let tier of tiers) {
                if (quantidade >= tier.quantidade_minima) {
                    preco_unitario = tier.preco_unitario;
                    break;
                }
            }

            // 3. Regras de Negócio B2B
            const valor_total = quantidade * preco_unitario;
            const comissao_admin = valor_total * 0.07; // 7% para o dono do site

            // 4. Salvar o pedido no banco
            const query = `INSERT INTO orders (comprador_id, fornecedor_id, produto_id, quantidade, valor_total, comissao_admin) VALUES (?, ?, ?, ?, ?, ?)`;
            db.run(query, [comprador_id, product.fornecedor_id, produto_id, quantidade, valor_total, comissao_admin], function(err) {
                if (err) return res.status(500).json({ error: err.message });

                res.status(201).json({
                    message: "Pedido realizado com sucesso!",
                    pedido_id: this.lastID,
                    valor_total: valor_total,
                    comissao_retida: comissao_admin
                });
            });
        });
    });
};