const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const validate = require('../middleware/validate'); // I need to create this

const router = express.Router();

router.post(
  '/signup',
  [
    body('orgName').notEmpty().withMessage('Organization name is required'),
    body('userName').notEmpty().withMessage('User name is required'),
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
  ],
  validate,
  authController.signup
);

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password').notEmpty().withMessage('Password must be provided')
  ],
  validate,
  authController.login
);

module.exports = router;
