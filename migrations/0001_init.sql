-- my-letter v2 schema (Cloudflare D1). Times are unix epoch milliseconds.

CREATE TABLE users (
	id TEXT PRIMARY KEY,
	email TEXT NOT NULL UNIQUE,
	name TEXT,
	notify_opens INTEGER NOT NULL DEFAULT 1,
	created_at INTEGER NOT NULL
);

CREATE TABLE sessions (
	id_hash TEXT PRIMARY KEY,
	user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
	expires_at INTEGER NOT NULL,
	created_at INTEGER NOT NULL
);
CREATE INDEX sessions_user_idx ON sessions (user_id);

CREATE TABLE login_tokens (
	token_hash TEXT PRIMARY KEY,
	email TEXT NOT NULL,
	next_path TEXT,
	expires_at INTEGER NOT NULL,
	used_at INTEGER,
	created_at INTEGER NOT NULL
);

CREATE TABLE letters (
	id TEXT PRIMARY KEY,
	slug TEXT NOT NULL UNIQUE,
	edit_token_hash TEXT NOT NULL,
	-- sha256 of the device key cookie of whoever wrote it, for the "My letters" list
	device_hash TEXT,
	user_id TEXT REFERENCES users (id) ON DELETE SET NULL,
	recipient TEXT NOT NULL,
	sender TEXT,
	greeting TEXT,
	closing TEXT,
	occasion TEXT NOT NULL,
	design TEXT NOT NULL,
	body TEXT NOT NULL,
	-- JSON array of stickers, NULL = the design's own stickers
	stickers TEXT,
	music TEXT,
	audio_key TEXT,
	audio_type TEXT,
	audio_seconds INTEGER,
	passcode_hash TEXT,
	-- the letter stays sealed until this time (scheduled reveal)
	reveal_at INTEGER,
	expires_at INTEGER,
	read_once INTEGER NOT NULL DEFAULT 0,
	burned_at INTEGER,
	is_public INTEGER NOT NULL DEFAULT 0,
	allow_comments INTEGER NOT NULL DEFAULT 1,
	hidden INTEGER NOT NULL DEFAULT 0,
	views INTEGER NOT NULL DEFAULT 0,
	first_opened_at INTEGER,
	last_opened_at INTEGER,
	created_at INTEGER NOT NULL,
	updated_at INTEGER NOT NULL
);
CREATE INDEX letters_device_idx ON letters (device_hash, created_at DESC);
CREATE INDEX letters_user_idx ON letters (user_id, created_at DESC);
CREATE INDEX letters_public_idx ON letters (is_public, created_at DESC) WHERE is_public = 1 AND hidden = 0;

CREATE TABLE comments (
	id TEXT PRIMARY KEY,
	letter_id TEXT NOT NULL REFERENCES letters (id) ON DELETE CASCADE,
	author_name TEXT,
	body TEXT NOT NULL,
	author_key TEXT NOT NULL,
	hidden INTEGER NOT NULL DEFAULT 0,
	created_at INTEGER NOT NULL
);
CREATE INDEX comments_letter_idx ON comments (letter_id, created_at);

CREATE TABLE reports (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	letter_id TEXT NOT NULL REFERENCES letters (id) ON DELETE CASCADE,
	comment_id TEXT REFERENCES comments (id) ON DELETE CASCADE,
	reason TEXT NOT NULL,
	details TEXT,
	reporter_key TEXT NOT NULL,
	created_at INTEGER NOT NULL
);
CREATE UNIQUE INDEX reports_unique_idx ON reports (letter_id, IFNULL(comment_id, ''), reporter_key);

CREATE TABLE rate_hits (
	bucket TEXT NOT NULL,
	created_at INTEGER NOT NULL
);
CREATE INDEX rate_hits_idx ON rate_hits (bucket, created_at);

-- Local development only: emails are written here instead of being sent when DEV_MAIL=1.
CREATE TABLE dev_outbox (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	to_addr TEXT NOT NULL,
	subject TEXT NOT NULL,
	text TEXT NOT NULL,
	created_at INTEGER NOT NULL
);
