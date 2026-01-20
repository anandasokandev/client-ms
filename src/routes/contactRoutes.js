const express = require('express');
const { body } = require('express-validator');
const contactController = require('../controllers/contactController');
const authController = require('../controllers/authController');
const validate = require('../middleware/validate');

const router = express.Router();

// Protect all routes after this middleware
router.use(authController.protect);

router.route('/')
  .get(contactController.getAllContacts)
  .post(
    [
      body('name').notEmpty().withMessage('Name is required'),
      body('phone').notEmpty().withMessage('Phone is required')
    ],
    validate,
    contactController.createContact
  );

router.route('/:id')
  .get(contactController.getContact)
  .patch(
    [
        body('name').optional().notEmpty().withMessage('Name cannot be empty'),
        body('phone').optional().notEmpty().withMessage('Phone cannot be empty')
    ],
    validate,
    contactController.updateContact
  )
  .delete(contactController.deleteContact);

module.exports = router;
