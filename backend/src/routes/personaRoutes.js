const express = require('express');
const controller = require('../controllers/personaController');

const router = express.Router();

router.get('/', controller.listar);
router.post('/', controller.crear);
router.get('/:id', controller.obtener);
router.put('/:id', controller.actualizar);
router.patch('/:id', controller.actualizar);
router.delete('/:id', controller.desactivar);

module.exports = router;