const db = require('../models/database');

exports.getDashboardStats = (req, res) => {
    const statsQuery = `
        SELECT 
            SUM(valor_total) as faturamento_total,
            SUM(comissao_admin) as comissao_total,
            COUNT(id) as total_pedidos
        FROM orders
    `;

    const ordersQuery = `
        SELECT o.id, o.quantidade, o.valor_total, o.comissao_admin, 
               p.nome as produto, u.nome as fornecedor
        FROM orders o
        JOIN products p ON o.produto_id = p.id
        JOIN users u ON o.fornecedor_id = u.id
        ORDER BY o.id DESC
    `;

    db.get(statsQuery, [], (err, stats) => {
        if (err) return res.status(500).json({ error: err.message });
        
        db.all(ordersQuery, [], (err, orders) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ stats, orders });
        });
    });
};