const pool = require('../db/pool');

/**
 * POST /api/twins
 * Create a new AI Twin (Step 1 - Basic Info)
 */
exports.createTwin = async (req, res) => {
  const { userId, name, description } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO ai_twins (user_id, name, description, status)
       VALUES ($1, $2, $3, 'draft')
       RETURNING *`,
      [userId, name, description]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create AI Twin' });
  }
};

/**
 * GET /api/twins/:twinId
 */
exports.getTwin = async (req, res) => {
  const { twinId } = req.params;
  try {
    const result = await pool.query('SELECT * FROM ai_twins WHERE id = $1', [twinId]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'AI Twin not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch AI Twin' });
  }
};

/**
 * PATCH /api/twins/:twinId
 * Used by Step 2 (appearance_image_url) and Step 3 (voice_id, voice_name)
 */
exports.updateTwin = async (req, res) => {
  const { twinId } = req.params;
  const allowedFields = [
    'name',
    'description',
    'appearance_image_url',
    'voice_id',
    'voice_name',
    'training_status',
    'training_data',
    'status',
  ];

  const updates = [];
  const values = [];
  let i = 1;

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates.push(`${field} = $${i}`);
      values.push(req.body[field]);
      i++;
    }
  }

  if (updates.length === 0) {
    return res.status(400).json({ error: 'No valid fields provided to update' });
  }

  values.push(twinId);

  try {
    const result = await pool.query(
      `UPDATE ai_twins SET ${updates.join(', ')} WHERE id = $${i} RETURNING *`,
      values
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'AI Twin not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update AI Twin' });
  }
};
