const db = require('../config/db');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

exports.logCall = catchAsync(async (req, res, next) => {
  const { lead_id, call_status, remarks, next_follow_up } = req.body;

  // Verify lead belongs to org
  const [leadCheck] = await db.execute(
    'SELECT id FROM leads WHERE id = ? AND organization_id = ?',
    [lead_id, req.user.organization_id]
  );
  if (leadCheck.length === 0) {
    return next(new AppError('Lead not found.', 404));
  }

  const [result] = await db.execute(
    'INSERT INTO call_history (organization_id, lead_id, user_id, call_status, remarks, next_follow_up) VALUES (?, ?, ?, ?, ?, ?)',
    [req.user.organization_id, lead_id, req.user.id, call_status, remarks, next_follow_up]
  );

  res.status(201).json({
    status: 'success',
    data: {
      callLog: {
        id: result.insertId,
        organization_id: req.user.organization_id,
        lead_id,
        user_id: req.user.id,
        call_status,
        remarks,
        next_follow_up
      }
    }
  });
});

exports.getCallHistory = catchAsync(async (req, res, next) => {
  const { leadId } = req.params;

  // Verify lead belongs to org
  const [leadCheck] = await db.execute(
    'SELECT id FROM leads WHERE id = ? AND organization_id = ?',
    [leadId, req.user.organization_id]
  );
  if (leadCheck.length === 0) {
    return next(new AppError('Lead not found.', 404));
  }

  const [history] = await db.execute(
    'SELECT * FROM call_history WHERE lead_id = ? AND organization_id = ? ORDER BY created_at DESC',
    [leadId, req.user.organization_id]
  );

  res.status(200).json({
    status: 'success',
    results: history.length,
    data: { history }
  });
});
