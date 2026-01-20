const db = require('../config/db');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

exports.getAllLeads = catchAsync(async (req, res, next) => {
  const { status, assigned_to } = req.query;
  let query = 'SELECT * FROM leads WHERE organization_id = ?';
  const params = [req.user.organization_id];

  if (status) {
    query += ' AND status = ?';
    params.push(status);
  }

  if (assigned_to) {
    query += ' AND assigned_to = ?';
    params.push(assigned_to);
  }

  const [leads] = await db.execute(query, params);

  res.status(200).json({
    status: 'success',
    results: leads.length,
    data: { leads }
  });
});

exports.createLead = catchAsync(async (req, res, next) => {
  const { contact_id, assigned_to, status } = req.body;

  // 1. Verify contact belongs to org
  const [contactCheck] = await db.execute(
    'SELECT id FROM contacts WHERE id = ? AND organization_id = ? AND is_deleted = 0',
    [contact_id, req.user.organization_id]
  );
  if (contactCheck.length === 0) {
    return next(new AppError('Contact not found or invalid.', 404));
  }

  // 2. Verify assigned user belongs to org (if provided)
  if (assigned_to) {
    const [userCheck] = await db.execute(
      'SELECT id FROM users WHERE id = ? AND organization_id = ?',
      [assigned_to, req.user.organization_id]
    );
    if (userCheck.length === 0) {
      return next(new AppError('Assigned user not found in this organization.', 404));
    }
  }

  const [result] = await db.execute(
    'INSERT INTO leads (organization_id, contact_id, assigned_to, status) VALUES (?, ?, ?, ?)',
    [req.user.organization_id, contact_id, assigned_to || null, status || 'new']
  );

  res.status(201).json({
    status: 'success',
    data: {
      lead: {
        id: result.insertId,
        organization_id: req.user.organization_id,
        contact_id,
        assigned_to,
        status: status || 'new'
      }
    }
  });
});

exports.updateLead = catchAsync(async (req, res, next) => {
  const { status, assigned_to } = req.body;
  const leadId = req.params.id;

  // Check existence
  const [leadCheck] = await db.execute(
    'SELECT * FROM leads WHERE id = ? AND organization_id = ?',
    [leadId, req.user.organization_id]
  );
  if (leadCheck.length === 0) {
    return next(new AppError('Lead not found.', 404));
  }

  // If assigning, verify user
  if (assigned_to) {
    const [userCheck] = await db.execute(
        'SELECT id FROM users WHERE id = ? AND organization_id = ?',
        [assigned_to, req.user.organization_id]
      );
      if (userCheck.length === 0) {
        return next(new AppError('Assigned user not found in this organization.', 404));
      }
  }

  // Construct update query dynamically
  let updates = [];
  let params = [];
  
  if (status) {
    updates.push('status = ?');
    params.push(status);
  }
  if (assigned_to !== undefined) { // Allow null assignment
    updates.push('assigned_to = ?');
    params.push(assigned_to);
  }

  if (updates.length > 0) {
      params.push(leadId);
      params.push(req.user.organization_id);
      await db.execute(
        `UPDATE leads SET ${updates.join(', ')} WHERE id = ? AND organization_id = ?`,
        params
      );
  }

  const [updated] = await db.execute(
    'SELECT * FROM leads WHERE id = ? AND organization_id = ?',
    [leadId, req.user.organization_id]
  );

  res.status(200).json({
    status: 'success',
    data: { lead: updated[0] }
  });
});
