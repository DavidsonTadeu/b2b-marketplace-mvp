const express = require('express');
const cors = require('cors');
const db = require('./src/models/database');

const productRoutes = require('./src/routes/productRoutes');
const orderRoutes = require('./src/routes/orderRoutes'); 
const adminRoutes = require('./src/routes/adminRoutes');
const supplierRoutes = require('./src/routes/supplierRoutes');
const authRoutes = require('./src/routes/authRoutes');// NOVA LINHA

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));
app.use('/uploads', express.static('uploads')); // NOVA LINHA

app.get('/api/status', (req, res) => {
    res.json({ message: "Servidor B2B rodando perfeitamente!", status: 200 });
});

app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes); 
app.use('/api/admin', adminRoutes);
app.use('/api/supplier', supplierRoutes); 
app.use('/api/auth', authRoutes);// NOVA LINHA

app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
});