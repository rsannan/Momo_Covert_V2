-- Allow decimal percentages for decoy balance display (e.g. 12.5%).
ALTER TABLE safety_settings
  ALTER COLUMN display_value TYPE numeric USING display_value::numeric;
