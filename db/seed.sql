INSERT INTO sites (id, name, time_zone)
VALUES ('berlin', 'Berlin', 'Europe/Berlin')
ON CONFLICT (id) DO NOTHING;

INSERT INTO desks (site_id, code, location) VALUES
  ('berlin', 'B-01', '1. OG, am Fenster'),
  ('berlin', 'B-02', '1. OG, Innenbereich'),
  ('berlin', 'B-03', '1. OG, Ruhezone')
ON CONFLICT (site_id, code) DO NOTHING;
