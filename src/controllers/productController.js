const db = require('../models/database');

exports.getAllProducts = (req, res) => {
    // ... (código existente continua igual) ...
    const queryProducts = `
        SELECT p.id, p.nome, p.descricao, p.imagem_url, u.nome AS fornecedor_nome
        FROM products p
        JOIN users u ON p.fornecedor_id = u.id
    `;

    db.all(queryProducts, [], (err, products) => {
        if (err) return res.status(500).json({ error: err.message });

        db.all(`SELECT * FROM price_tiers`, [], (err, tiers) => {
            if (err) return res.status(500).json({ error: err.message });

            const productsWithTiers = products.map(product => {
                product.tabela_precos = tiers.filter(t => t.produto_id === product.id);
                return product;
            });

            res.json(productsWithTiers);
        });
    });
};

// NOVA FUNÇÃO: Cadastro de Produto
exports.createProduct = (req, res) => {
    // Ao usar upload de arquivo, os arrays vêm como string, precisamos usar JSON.parse
    const fornecedor_id = req.body.fornecedor_id;
    const nome = req.body.nome;
    const descricao = req.body.descricao;
    const tabela_precos = JSON.parse(req.body.tabela_precos);
    
    // Pega o caminho do arquivo físico salvo ou usa uma imagem padrão
    const imagem_url = req.file ? `/uploads/${req.file.filename}` : 'https://via.placeholder.com/150';

    if (!fornecedor_id || !nome || !tabela_precos || tabela_precos.length === 0) {
        return res.status(400).json({ error: "Dados incompletos." });
    }

    const queryProduct = `INSERT INTO products (fornecedor_id, nome, descricao, imagem_url) VALUES (?, ?, ?, ?)`;
    db.run(queryProduct, [fornecedor_id, nome, descricao, imagem_url], function(err) {
        if (err) return res.status(500).json({ error: err.message });

        const produto_id = this.lastID; 
        const queryTier = `INSERT INTO price_tiers (produto_id, quantidade_minima, preco_unitario) VALUES (?, ?, ?)`;

        let savedTiers = 0;
        tabela_precos.forEach(tier => {
            db.run(queryTier, [produto_id, tier.quantidade_minima, tier.preco_unitario], () => {
                savedTiers++;
                if (savedTiers === tabela_precos.length) res.status(201).json({ message: "Produto cadastrado!" });
            });
        });
    });
};

// NOVA FUNÇÃO: Buscar apenas UM produto para preencher a tela de edição
exports.getProductById = (req, res) => {
    const { id } = req.params;
    
    db.get(`SELECT * FROM products WHERE id = ?`, [id], (err, product) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!product) return res.status(404).json({ error: "Produto não encontrado" });

        // Busca a tabela de preços dele
        db.all(`SELECT * FROM price_tiers WHERE produto_id = ?`, [id], (err, tiers) => {
            if (err) return res.status(500).json({ error: err.message });
            product.tabela_precos = tiers;
            res.json(product);
        });
    });
};

// SUBSTITUA a função updateProduct atual por esta versão completa:
exports.updateProduct = (req, res) => {
    const { id } = req.params;
    const { nome, descricao } = req.body;
    const tabela_precos = req.body.tabela_precos ? JSON.parse(req.body.tabela_precos) : null;
    
    let query = `UPDATE products SET nome = ?, descricao = ? WHERE id = ?`;
    let params = [nome, descricao, id];

    // Se o fornecedor enviou uma foto nova, atualiza a foto também
    if (req.file) {
        query = `UPDATE products SET nome = ?, descricao = ?, imagem_url = ? WHERE id = ?`;
        params = [nome, descricao, `/uploads/${req.file.filename}`, id];
    }

    db.run(query, params, function(err) {
        if (err) return res.status(500).json({ error: err.message });
        
        // Atualiza a tabela de preços (Apaga os velhos e insere os novos)
        if (tabela_precos && tabela_precos.length > 0) {
            db.run(`DELETE FROM price_tiers WHERE produto_id = ?`, [id], (err) => {
                let savedTiers = 0;
                tabela_precos.forEach(tier => {
                    db.run(`INSERT INTO price_tiers (produto_id, quantidade_minima, preco_unitario) VALUES (?, ?, ?)`, 
                    [id, tier.quantidade_minima, tier.preco_unitario], () => {
                        savedTiers++;
                        if (savedTiers === tabela_precos.length) res.json({ message: "Produto atualizado com sucesso!" });
                    });
                });
            });
        } else {
            res.json({ message: "Produto atualizado com sucesso!" });
        }
    });
};

