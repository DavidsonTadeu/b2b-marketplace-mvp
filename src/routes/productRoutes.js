const express = require('express');
const router = express.Router();
const multer = require('multer');
const productController = require('../controllers/productController');

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProductById); // NOVA LINHA
router.post('/', upload.single('imagem'), productController.createProduct);
router.put('/:id', upload.single('imagem'), productController.updateProduct);

module.exports = router;