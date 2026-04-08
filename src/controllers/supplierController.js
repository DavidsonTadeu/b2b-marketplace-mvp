const db = require('../models/database');

exports.getDashboard = (req, res) => {
    // Agora ele pega o ID do usuário que está logado dinamicamente
    const fornecedor_id = req.query.id; 

    if (!fornecedor_id) return res.status(400).json({ error: "ID do fornecedor não informado." });

    const ordersQuery = `
        SELECT o.id, o.quantidade, o.valor_total, p.nome as produto, u.nome as comprador
        FROM orders o
        JOIN products p ON o.produto_id = p.id
        JOIN users u ON o.comprador_id = u.id
        WHERE o.fornecedor_id = ?
        ORDER BY o.id DESC
    `;

    const productsQuery = `SELECT * FROM products WHERE fornecedor_id = ?`;

    db.all(ordersQuery, [fornecedor_id], (err, orders) => {
        if (err) return res.status(500).json({ error: err.message });
        
        db.all(productsQuery, [fornecedor_id], (err, products) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ orders, products });
        });
    });
};