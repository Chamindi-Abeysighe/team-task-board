USE task_board;

-- Makes this file safe to run again
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE tasks;
TRUNCATE TABLE projects;
TRUNCATE TABLE users;
SET FOREIGN_KEY_CHECKS = 1;

INSERT INTO users (id, email, display_name) VALUES
  ('seed-uid-chami', 'chami@example.com', 'Chami Manager'),
  ('seed-uid-dilshi',   'dilshi@example.com',   'Dilshi Developer'),
  ('seed-uid-hima', 'hima@example.com', 'Hima Designer');

INSERT INTO projects (owner_id, name) VALUES
  ('seed-uid-chami', 'Website Redesign'),
  ('seed-uid-chami', 'Mobile App'),
  ('seed-uid-dilshi',   'Dilshi Personal');

INSERT INTO tasks (project_id, title, description, status, priority, due_date, assignee_id) VALUES
  (1, 'Design homepage',    'Create mockups',          'In Progress', 'High',   '2026-12-01', 'seed-uid-hima'),
  (1, 'Write copy',         'Text for all pages',      'To Do',       'Medium', '2026-12-05', 'seed-uid-dilshi'),
  (1, 'Set up hosting',     NULL,                      'Done',        'Low',    '2026-11-20', 'seed-uid-dilshi'),
  (1, 'Fix contact form',   'Form returns an error',   'To Do',       'High',   '2026-12-02', 'seed-uid-dilshi'),
  (1, 'Review analytics',   NULL,                      'To Do',       'Low',    '2027-01-15', 'seed-uid-hima'),
  (2, 'Choose framework',   'React Native or Flutter', 'Done',        'Medium', '2026-11-25', 'seed-uid-dilshi'),
  (2, 'Build login screen', NULL,                      'In Progress', 'High',   '2026-12-03', 'seed-uid-hima'),
  (2, 'Plan release',       NULL,                      'To Do',       'Medium', '2027-02-01', 'seed-uid-chami'),
  (3, 'Learn ASP.NET Core', NULL,                      'In Progress', 'High',   '2026-12-20', 'seed-uid-dilshi');
