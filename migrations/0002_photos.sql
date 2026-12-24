-- Photos attached to a letter: JSON array of StoredPhoto (see src/lib/photos.ts).
ALTER TABLE letters ADD COLUMN photos TEXT;
