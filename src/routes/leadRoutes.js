const express = require('express');
const { body, query } = require('express-validator');
const leadController = require('../controllers/leadController');
const authController = require('../controllers/authController');
const validate = require('../middleware/validate');

const router = express.Router();

router.use(authController.protect);

router.route('/')
  .get(
    [
        query('status').optional().isIn(['new', 'contacted', 'interested', 'follow_up', 'quoted', 'converted', 'not_interested']),
        query('assigned_to').optional().isInt().withMessage('Assigned to must be an integer ID')
    ],
    validate,
    leadController.getAllLeads
  )
  .post(
    [
      body('contact_id').isInt().withMessage('Valid Contact ID is required'),
      body('status').optional().isIn(['new', 'contacted', 'interested', 'follow_up', 'quoted', 'converted', 'not_interested'])
    ],
    validate,
    leadController.createLead
  );

router.route('/:id')
  .patch(
    [
        body('status').optional().isIn(['new', 'contacted', 'interested', 'follow_up', 'quoted', 'converted', 'not_interested']),
        body('assigned_to').optional().isInt()
    ],
    validate,
    leadController.updateLead
  );

module.exports = router;
