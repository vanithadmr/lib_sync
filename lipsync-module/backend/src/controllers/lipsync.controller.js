const pool = require('../db/pool');
const lipsyncProvider = require('../services/lipsyncProvider.service');

/**
 * POST /api/twins/:twinId/lipsync/jobs
 * Create a new lip sync generation job for a given AI Twin
 */
exports.createLipsyncJob = async (req, res) => {
  const { twinId } = req.params;
  const { scriptText } = req.body;

  if (!scriptText || !scriptText.trim()) {
    return res.status(400).json({ error: 'scriptText is required' });
  }

  try {
    // Make sure the twin exists and grab appearance/voice data
    const twinResult = await pool.query('SELECT * FROM ai_twins WHERE id = $1', [twinId]);
    if (twinResult.rows.length === 0) {
      return res.status(404).json({ error: 'AI Twin not found' });
    }
    const twin = twinResult.rows[0];

    // Create the job record
    const jobResult = await pool.query(
      `INSERT INTO lipsync_jobs (twin_id, script_text, status)
       VALUES ($1, $2, 'pending')
       RETURNING *`,
      [twinId, scriptText]
    );
    const job = jobResult.rows[0];

    // Respond immediately, then process asynchronously
    res.status(201).json(job);

    // Fire and forget (don't block the HTTP response)
    processLipsyncJob(job, twin).catch((err) => {
      console.error('Error processing lipsync job:', err);
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create lip sync job' });
  }
};

/**
 * GET /api/lipsync/jobs/:jobId
 * Poll the status of a lip sync job
 */
exports.getJobStatus = async (req, res) => {
  const { jobId } = req.params;
  try {
    const result = await pool.query('SELECT * FROM lipsync_jobs WHERE id = $1', [jobId]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Job not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch job status' });
  }
};

/**
 * GET /api/twins/:twinId/lipsync/jobs
 * List all lip sync jobs for a twin (most recent first)
 */
exports.listJobsForTwin = async (req, res) => {
  const { twinId } = req.params;
  try {
    const result = await pool.query(
      'SELECT * FROM lipsync_jobs WHERE twin_id = $1 ORDER BY created_at DESC',
      [twinId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch jobs' });
  }
};

/**
 * Internal helper: runs the actual generation and updates DB status
 */
async function processLipsyncJob(job, twin) {
  await pool.query(`UPDATE lipsync_jobs SET status = 'processing' WHERE id = $1`, [job.id]);

  try {
    const { videoUrl, providerJobId } = await lipsyncProvider.generate(
      job.script_text,
      twin.appearance_image_url,
      twin.voice_id
    );

    await pool.query(
      `UPDATE lipsync_jobs
       SET status = 'completed', output_video_url = $1, provider_job_id = $2
       WHERE id = $3`,
      [videoUrl, providerJobId, job.id]
    );
  } catch (err) {
    await pool.query(
      `UPDATE lipsync_jobs SET status = 'failed', error_message = $1 WHERE id = $2`,
      [err.message, job.id]
    );
  }
}
