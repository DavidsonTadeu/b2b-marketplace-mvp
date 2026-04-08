const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, '../../database.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, nome TEXT, email TEXT, senha TEXT, role TEXT, status TEXT)`);
    db.run(`CREATE TABLE IF NOT EXISTS products (id INTEGER PRIMARY KEY AUTOINCREMENT, fornecedor_id INTEGER, nome TEXT, descricao TEXT, imagem_url TEXT)`);
    db.run(`CREATE TABLE IF NOT EXISTS price_tiers (id INTEGER PRIMARY KEY AUTOINCREMENT, produto_id INTEGER, quantidade_minima INTEGER, preco_unitario REAL)`);
    db.run(`CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY AUTOINCREMENT, comprador_id INTEGER, fornecedor_id INTEGER, produto_id INTEGER, quantidade INTEGER, valor_total REAL, comissao_admin REAL)`);

    db.get("SELECT COUNT(*) AS count FROM users", (err, row) => {
        if (row.count === 0) {
            console.log("Populando banco de dados com múltiplos nichos...");
            
            
            // 1. Inserir Admin e Comprador com logins solicitados
            db.run(`INSERT INTO users (nome, email, senha, role, status) VALUES 
                ('adm', 'admin@plataforma.com', '123', 'admin', 'aprovado'),
                ('usuario', 'compras@usuario.com', '123', 'comprador', 'aprovado')
            `);

            // 2. Os 5 Fornecedores (a senha de todos é '123' e o login é o nome da empresa)
            const fornecedores = [
                { nome: 'Tech Atacado S/A', nicho: 'Tecnologia', itens: ['Mouse Gamer', 'Teclado Mecânico', 'Monitor 24"', 'SSD 1TB', 'Memória RAM 16GB', 'Placa Mãe', 'Fonte 600W', 'Gabinete RGB', 'Webcam 1080p', 'Cabo HDMI 2m'] },
                { nome: 'Moda Atacadista', nicho: 'Vestuário', itens: ['Camiseta Básica Algodão', 'Calça Jeans Slim', 'Jaqueta Corta Vento', 'Kit 10 Pares de Meia', 'Kit Cuecas Boxer', 'Vestido Canelado', 'Saia Midi', 'Boné Liso', 'Cinto de Couro', 'Moletom Canguru'] },
                { nome: 'Construir Mais', nicho: 'Construção', itens: ['Saco de Cimento 50kg', 'Milheiro de Tijolo', 'Lata de Tinta 18L', 'Kit Pincéis', 'Caixa de Pregos', 'Martelo Profissional', 'Furadeira Impacto', 'Serra Circular', 'Saco de Areia', 'Metro de Brita'] },
                { nome: 'Beleza Pro', nicho: 'Cosméticos', itens: ['Shampoo Galão 5L', 'Condicionador 5L', 'Creme de Hidratação', 'Kit Batom Matte', 'Kit Esmaltes Cores', 'Secador Profissional', 'Prancha de Cabelo', 'Maleta Maquiagem', 'Perfume Importado', 'Desodorante Aerosol'] },
                { nome: 'Agro Alimentos', nicho: 'Mercado', itens: ['Fardo Arroz 5kg', 'Fardo Feijão 1kg', 'Caixa Macarrão Espaguete', 'Caixa Óleo de Soja', 'Fardo Açúcar', 'Caixa Café Torrado', 'Fardo Farinha Trigo', 'Caixa Leite Integral', 'Pote Manteiga 500g', 'Caixa Biscoito Recheado'] }
            ];

            let fornecedorId = 3; // ID 1 é admin, 2 é comprador. Fornecedores começam no 3.
            let produtoId = 1;

            fornecedores.forEach(f => {
                // Insere Fornecedor
                db.run(`INSERT INTO users (nome, email, senha, role, status) VALUES ('${f.nome}', 'contato@${f.nome.replace(/\s+/g, '').toLowerCase()}.com', '123', 'fornecedor', 'aprovado')`);

                // Insere 10 produtos para cada fornecedor
                f.itens.forEach(item => {
                    db.run(`INSERT INTO products (fornecedor_id, nome, descricao, imagem_url) VALUES (${fornecedorId}, '${item}', 'Produto de alta qualidade para revenda do nicho de ${f.nicho}.', 'https://via.placeholder.com/150')`);
                    
                    // Gera preços aleatórios de atacado para simular realidade
                    const basePrice = Math.floor(Math.random() * 100) + 20; 
                    db.run(`INSERT INTO price_tiers (produto_id, quantidade_minima, preco_unitario) VALUES (${produtoId}, 1, ${basePrice})`);
                    db.run(`INSERT INTO price_tiers (produto_id, quantidade_minima, preco_unitario) VALUES (${produtoId}, 20, ${(basePrice * 0.8).toFixed(2)})`);
                    db.run(`INSERT INTO price_tiers (produto_id, quantidade_minima, preco_unitario) VALUES (${produtoId}, 100, ${(basePrice * 0.6).toFixed(2)})`);
                    
                    produtoId++;
                });
                fornecedorId++;
            });
        }
    });
});
module.exports = db;