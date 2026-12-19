-- Gaming Arena. MySQL 8, après v19.sql. Aucune reprise automatique de scores.
CREATE TABLE IF NOT EXISTS gaming_links (
 low_id CHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
 high_id CHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
 sender CHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
 accepted BOOLEAN NOT NULL DEFAULT FALSE,
 PRIMARY KEY(low_id, high_id),
 FOREIGN KEY (low_id) REFERENCES gaming_users(id) ON DELETE CASCADE,
 FOREIGN KEY (high_id) REFERENCES gaming_users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS arena_runs (
 seq BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
 id CHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL UNIQUE,
 account CHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
 board VARCHAR(20) CHARACTER SET ascii NOT NULL,
 rule_name ENUM('classic','survival','chrono') NOT NULL,
 points BIGINT UNSIGNED NOT NULL,
 hidden BOOLEAN NOT NULL DEFAULT FALSE,
 created TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 KEY podium(board,rule_name,hidden,created,account,points),
 KEY personal(account,board,rule_name,hidden,points),
 FOREIGN KEY (account) REFERENCES gaming_users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS arena_duels (
 id CHAR(32) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
 host_id CHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
 guest_id CHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
 challenge CHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
 response CHAR(32) CHARACTER SET ascii COLLATE ascii_bin UNIQUE,
 closed BOOLEAN NOT NULL DEFAULT FALSE,
 created TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 expires TIMESTAMP NOT NULL,
 KEY outgoing(host_id,guest_id,expires),
 KEY incoming(guest_id,expires),
 FOREIGN KEY (host_id) REFERENCES gaming_users(id) ON DELETE CASCADE,
 FOREIGN KEY (guest_id) REFERENCES gaming_users(id) ON DELETE CASCADE,
 FOREIGN KEY (challenge) REFERENCES arena_runs(id) ON DELETE CASCADE,
 FOREIGN KEY (response) REFERENCES arena_runs(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS gaming_alerts (
 seq BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
 account CHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
 actor CHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
 kind ENUM('invite','friend','duel','reply','passed') NOT NULL,
 run_id CHAR(32) CHARACTER SET ascii COLLATE ascii_bin,
 seen BOOLEAN NOT NULL DEFAULT FALSE,
 created TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 KEY inbox(account,seen,seq),
 FOREIGN KEY (account) REFERENCES gaming_users(id) ON DELETE CASCADE,
 FOREIGN KEY (actor) REFERENCES gaming_users(id) ON DELETE CASCADE,
 FOREIGN KEY (run_id) REFERENCES arena_runs(id) ON DELETE CASCADE
) ENGINE=InnoDB;
