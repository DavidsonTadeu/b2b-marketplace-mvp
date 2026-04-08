const db = require('../models/database');

exports.login = (req, res) => {
    const { nome, senha } = req.body;

    db.get(`SELECT id, nome, role FROM users WHERE nome = ? AND senha = ?`, [nome, senha], (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        
        if (!user) {
            return res.status(401).json({ error: "Nome de usuário ou senha incorretos." });
        }

        // Se encontrou, retorna os dados da sessão
        res.json({ message: "Login aprovado", user });
    });
};