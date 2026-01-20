const db = require('../config/db');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

exports.getAllContacts = catchAsync(async (req, res, next) => {
  const [contacts] = await db.execute(
    'SELECT * FROM contacts WHERE organization_id = ? AND is_deleted = 0',
    [req.user.organization_id]
  );

  res.status(200).json({
    status: 'success',
    results: contacts.length,
    data: { contacts }
  });
});

exports.createContact = catchAsync(async (req, res, next) => {
  const { name, phone, email, source, notes } = req.body;

  try {
    const [result] = await db.execute(
      'INSERT INTO contacts (organization_id, name, phone, email, source, notes) VALUES (?, ?, ?, ?, ?, ?)',
      [req.user.organization_id, name, phone, email, source, notes]
    );

    const newContact = {
      id: result.insertId,
      organization_id: req.user.organization_id,
      name,
      phone,
      email,
      source,
      notes
    };

    res.status(201).json({
      status: 'success',
      data: { contact: newContact }
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return next(new AppError('Phone number already exists for this organization.', 400));
    }
    throw error;
  }
});

exports.getContact = catchAsync(async (req, res, next) => {
  const [rows] = await db.execute(
    'SELECT * FROM contacts WHERE id = ? AND organization_id = ? AND is_deleted = 0',
    [req.params.id, req.user.organization_id]
  );

  if (rows.length === 0) {
    return next(new AppError('No contact found with that ID', 404));
  }

  res.status(200).json({
    status: 'success',
    data: { contact: rows[0] }
  });
});

exports.updateContact = catchAsync(async (req, res, next) => {
  const { name, phone, email, source, notes } = req.body;
  
  // Check if contact exists
  const [check] = await db.execute(
    'SELECT id FROM contacts WHERE id = ? AND organization_id = ? AND is_deleted = 0',
    [req.params.id, req.user.organization_id]
  );
  if (check.length === 0) {
      return next(new AppError('No contact found with that ID', 404));
  }

  await db.execute(
    'UPDATE contacts SET name = ?, phone = ?, email = ?, source = ?, notes = ? WHERE id = ? AND organization_id = ?',
    [name, phone, email, source, notes, req.params.id, req.user.organization_id]
  );

  const [updated] = await db.execute(
    'SELECT * FROM contacts WHERE id = ? AND organization_id = ?',
    [req.params.id, req.user.organization_id]
  );

  res.status(200).json({
    status: 'success',
    data: { contact: updated[0] }
  });
});

exports.deleteContact = catchAsync(async (req, res, next) => {
  const [result] = await db.execute(
    'UPDATE contacts SET is_deleted = 1 WHERE id = ? AND organization_id = ?',
    [req.params.id, req.user.organization_id]
  );

  if (result.affectedRows === 0) {
    return next(new AppError('No contact found with that ID', 404));
  }

  res.status(204).json({
    status: 'success',
    data: null
  });
});
