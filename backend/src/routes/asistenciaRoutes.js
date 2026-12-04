const express = require('express');
const controller = require('../controllers/asistenciaController');
const { requireBiometricService } = require('../middlewares/biometricAuth');

const router = express.Router();

router.get('/resumen', controller.resumen);
router.get('/', controller.listar);
router.post('/marcar', controller.marcar);
router.post('/identificacion', requireBiometricService, controller.recibirIdentificacion);

module.exports = router;