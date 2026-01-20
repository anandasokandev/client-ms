const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const db = require('../config/db');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

const signToken = id => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN
  });
};

const createSendToken = (user, statusCode, res) => {
  const token = signToken(user.id);
  
  user.password_hash = undefined; // Remove password from output

  res.status(statusCode).json({
    status: 'success',
    token,
    data: {
      user
    }
  });
};

exports.signup = catchAsync(async (req, res, next) => {
  const { orgName, userName, email, password } = req.body;
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    // 1. Create Organization
    const [orgResult] = await connection.execute(
      'INSERT INTO organizations (name) VALUES (?)',
      [orgName]
    );
    const orgId = orgResult.insertId;

    // 2. Hash Password
    const passwordHash = await bcrypt.hash(password, 12);

    // 3. Create Admin User
    const [userResult] = await connection.execute(
      'INSERT INTO users (organization_id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)',
      [orgId, userName, email, passwordHash, 'admin']
    );
    const userId = userResult.insertId;

    await connection.commit();

    const newUser = {
      id: userId,
      organization_id: orgId,
      name: userName,
      email: email,
      role: 'admin'
    };

    createSendToken(newUser, 201, res);
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
});

exports.login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  // 1) Check if email and password exist
  if (!email || !password) {
    return next(new AppError('Please provide email and password', 400));
  }

  // 2) Check if user exists && password is correct
  const [rows] = await db.execute(
    'SELECT * FROM users WHERE email = ? AND is_active = 1',
    [email]
  );

  const user = rows[0];

  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return next(new AppError('Incorrect email or password', 401));
  }

  // 3) If everything ok, send token to client
  createSendToken(user, 200, res);
});
