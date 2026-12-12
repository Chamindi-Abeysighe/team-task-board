DROP DATABASE IF EXISTS task_board;

CREATE DATABASE task_board
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE task_board;

CREATE TABLE users (
  id            VARCHAR(128) NOT NULL PRIMARY KEY,   -- Firebase UID
  email         VARCHAR(255) NOT NULL UNIQUE,
  display_name  VARCHAR(100) NOT NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE projects (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  owner_id     VARCHAR(128) NOT NULL,
  name         VARCHAR(150) NOT NULL,
  description  TEXT NULL,
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_projects_owner
    FOREIGN KEY (owner_id) REFERENCES users(id)
    ON DELETE CASCADE
);

CREATE TABLE tasks (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  project_id   INT NOT NULL,
  title        VARCHAR(150) NOT NULL,
  description  TEXT NULL,
  status       ENUM('To Do','In Progress','Done') NOT NULL DEFAULT 'To Do',
  priority     ENUM('Low','Medium','High') NOT NULL DEFAULT 'Medium',
  due_date     DATE NULL,
  assignee_id  VARCHAR(128) NULL,
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
               ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_tasks_project
    FOREIGN KEY (project_id) REFERENCES projects(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_tasks_assignee
    FOREIGN KEY (assignee_id) REFERENCES users(id)
    ON DELETE SET NULL,
  INDEX idx_tasks_project_status_priority (project_id, status, priority)
);