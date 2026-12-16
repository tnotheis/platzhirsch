CREATE TABLE sites (
  id text PRIMARY KEY,
  name text NOT NULL,
  time_zone text NOT NULL
);

CREATE TABLE desks (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  site_id text NOT NULL REFERENCES sites (id),
  code text NOT NULL,
  location text NOT NULL,
  UNIQUE (site_id, code)
);

CREATE TABLE reservations (
  desk_id integer NOT NULL REFERENCES desks (id),
  booking_date date NOT NULL,
  person_id text NOT NULL,
  CONSTRAINT reservations_desk_day PRIMARY KEY (desk_id, booking_date)
);
