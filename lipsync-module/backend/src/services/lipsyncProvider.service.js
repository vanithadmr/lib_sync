const axios = require('axios');
require('dotenv').config();

/**
 * This service wraps calls to an external lip-sync generation provider
 * (e.g. D-ID, HeyGen, or a self-hosted Wav2Lip/SadTalker microservice).
 *
 * Replace the request/response handling below with the exact shape
 * required by the provider you choose. The function MUST return an
 * object: { videoUrl, providerJobId }
 */

const PROVIDER_API_URL = process.env.LIPSYNC_PROVIDER_API_URL;
const PROVIDER_API_KEY = process.env.LIPSYNC_PROVIDER_API_KEY;

/**
 * Kick off lip sync generation.
 * @param {string} scriptText - The text the avatar should speak
 * @param {string} imageUrl - URL of the appearance image (from Step 2)
 * @param {string} voiceId - Voice identifier (from Step 3)
 * @returns {Promise<{videoUrl: string, providerJobId: string}>}
 */
async function generate(scriptText, imageUrl, voiceId) {
  // --- MOCK MODE ---
  // If no provider credentials are configured, return a fake result
  // so you can test the full flow end-to-end without an external API.
  if (!PROVIDER_API_URL || !PROVIDER_API_KEY) {
    console.warn('[lipsyncProvider] No provider configured, returning mock result');
    await new Promise((resolve) => setTimeout(resolve, 3000)); // simulate processing time
    return {
      videoUrl: 'https://example.com/mock-lipsync-preview.mp4',
      providerJobId: `mock-${Date.now()}`,
    };
  }

  // --- REAL PROVIDER CALL (example shape, adjust per provider docs) ---
  const response = await axios.post(
    `${PROVIDER_API_URL}/talks`,
    {
      source_url: imageUrl,
      script: {
        type: 'text',
        input: scriptText,
        voice_id: voiceId,
      },
    },
    {
      headers: {
        Authorization: `Bearer ${PROVIDER_API_KEY}`,
        'Content-Type': 'application/json',
      },
    }
  );

  const providerJobId = response.data.id;

  // Many providers process async — poll for completion
  const videoUrl = await pollForResult(providerJobId);

  return { videoUrl, providerJobId };
}

/**
 * Poll the provider until the generated video is ready.
 */
async function pollForResult(providerJobId, maxAttempts = 20, intervalMs = 3000) {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const res = await axios.get(`${PROVIDER_API_URL}/talks/${providerJobId}`, {
      headers: { Authorization: `Bearer ${PROVIDER_API_KEY}` },
    });

    if (res.data.status === 'done' && res.data.result_url) {
      return res.data.result_url;
    }

    if (res.data.status === 'error') {
      throw new Error(res.data.error || 'Lip sync generation failed at provider');
    }

    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }

  throw new Error('Timed out waiting for lip sync generation result');
}

module.exports = { generate };
