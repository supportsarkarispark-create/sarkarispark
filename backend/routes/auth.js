const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { authController } = require('../controllers');
const { protect } = require('../middleware/auth');
const { uploadAvatar } = require('../middleware/upload');

// Validation rules
const registerValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters'),
  body('email')
    .isEmail().withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('phone')
    .optional()
    .isMobilePhone().withMessage('Please provide a valid phone number')
];

const loginValidation = [
  body('email')
    .isEmail().withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Please provide a password')
];

// Routes
router.post('/register', registerValidation, authController.register);
router.post('/login', loginValidation, authController.login);
router.get('/me', protect, authController.getMe);
router.put('/profile', protect, authController.updateProfile);
router.post('/avatar', protect, uploadAvatar.single('avatar'), authController.uploadAvatar);
router.put('/password', protect, authController.updatePassword);
router.post('/forgot-password', authController.forgotPassword);
router.post('/logout', protect, authController.logout);
router.delete('/account', protect, authController.deleteAccount);

module.exports = router;
