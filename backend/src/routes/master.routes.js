const express = require('express');
const router = express.Router();
const masterController = require('../controllers/master.controller');
const { checkIntegrity } = require('../utils/masterIntegrity');
const { authenticate } = require('../middleware/auth');
const { requirePermission } = require('../middleware/rbac');
const { fields } = require('../validators/auth.validator');
const writable = 'source status type amenities location'.split(' ');
router.param('id', (req, res, next, id) => /^[a-f0-9]{24}$/i.test(id)
  ? next() : require('../utils/apiResponse').badRequest(res));

// Register fixed paths before /:id so "integrity" is not matched as an ID.
router.use(authenticate);
router.get('/integrity/:masterType/:masterId', requirePermission('masters', 'view'), checkIntegrity);
router.get('/', requirePermission('masters', 'view'), masterController.getAllMasters);
router.get('/:id', requirePermission('masters', 'view'), masterController.getMasterById);
router.post('/', requirePermission('masters', 'create'), fields(writable, 'source'.split(' ')), masterController.createMaster);
router.put('/:id', requirePermission('masters', 'edit'), fields(writable.filter(k => k !== 'password')), masterController.updateMaster);
router.delete('/:id', requirePermission('masters', 'delete'), masterController.deleteMaster);

module.exports = router;
