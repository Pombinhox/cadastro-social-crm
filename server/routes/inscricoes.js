const express = require('express');
const router = express.Router();
const inscricaoController = require('../controllers/inscricaoController');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

// Rotas protegidas por autenticação
router.use(auth);

router.get('/stats', admin, inscricaoController.stats);
router.post('/', inscricaoController.criar);
router.get('/', inscricaoController.listar);
router.get('/:id', inscricaoController.buscarPorId);
router.put('/:id', inscricaoController.atualizar);
router.patch('/:id/status', admin, inscricaoController.atualizarStatus);
router.delete('/:id', inscricaoController.deletar);

module.exports = router;
