const express = require('express');
const { body, param } = require('express-validator');
const callController = require('../controllers/callController');
const authController = require('../controllers/authController');
const validate = require('../middleware/validate');

const router = express.Router();

router.use(authController.protect);

router.post(
  '/',
  [
    body('lead_id').isInt().withMessage('Valid Lead ID is required'),
    body('call_status').isIn(['connected', 'not_connected', 'busy', 'switched_off']).withMessage('Invalid call status'),
    body('remarks').optional().isString(),
    body('next_follow_up').optional().isISO8601().withMessage('Invalid date format for next follow up')
  ],
  validate,
  callController.logCall
);

router.get(
  '/lead/:leadId',
  [
    param('leadId').isInt().withMessage('Valid Lead ID is required')
  ],
  validate,
  callController.getCallHistory
);

module.exports = router;
