-- Sample seed data for local development/testing

INSERT INTO users (id, email, name)
VALUES ('11111111-1111-1111-1111-111111111111', 'demo@example.com', 'Demo User')
ON CONFLICT (email) DO NOTHING;

INSERT INTO ai_twins (id, user_id, name, description, appearance_image_url, voice_id, voice_name, status)
VALUES (
  '22222222-2222-2222-2222-222222222222',
  '11111111-1111-1111-1111-111111111111',
  'My AI Twin',
  'A demo AI twin used for testing the lip sync module',
  'https://example.com/sample-avatar.jpg',
  'voice_emma_en_us',
  'Emma (US English)',
  'in_progress'
)
ON CONFLICT (id) DO NOTHING;
