CREATE TABLE "users" (
  "id" integer PRIMARY KEY,
  "username" varchar,
  "role" varchar,
  "email" varchar UNIQUE,
  "created_at" timestamp
);

CREATE TABLE "follows" (
  "following_user_id" integer,
  "followed_user_id" integer,
  "created_at" timestamp
);

CREATE TABLE "posts" (
  "id" integer PRIMARY KEY,
  "title" varchar,
  "body" text,
  "user_id" integer NOT NULL,
  "status" varchar,
  "created_at" timestamp
);

CREATE TABLE "agents" (
  "id" integer PRIMARY KEY,
  "name" varchar,
  "company" varchar,
  "phone" varchar,
  "email" varchar UNIQUE
);

CREATE TABLE "lands" (
  "id" integer PRIMARY KEY,
  "title" varchar,
  "location" text,
  "parish" varchar,
  "size" decimal,
  "price" decimal,
  "currency" varchar DEFAULT 'USD',
  "status" varchar,
  "created_at" timestamp,
  "agent_id" integer
);

CREATE TABLE "investments" (
  "id" integer PRIMARY KEY,
  "user_id" integer NOT NULL,
  "land_id" integer NOT NULL,
  "amount" decimal,
  "currency" varchar DEFAULT 'USD',
  "investment_date" timestamp,
  "status" varchar
);

CREATE TABLE "favourites" (
  "id" integer PRIMARY KEY,
  "user_id" integer NOT NULL,
  "land_id" integer NOT NULL,
  "created_at" timestamp
);

CREATE TABLE "ai_analysis" (
  "id" integer PRIMARY KEY,
  "land_id" integer,
  "investment_score" integer,
  "market_sentiment" text,
  "suggested_price_range" varchar,
  "last_updated" timestamp
);

COMMENT ON COLUMN "posts"."body" IS 'Content of the post';

COMMENT ON COLUMN "lands"."size" IS 'Land size in acres/hectares';

COMMENT ON TABLE "favourites" IS 'Users can favourite lands for later review';

ALTER TABLE "follows" ADD FOREIGN KEY ("following_user_id") REFERENCES "users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "follows" ADD FOREIGN KEY ("followed_user_id") REFERENCES "users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "posts" ADD FOREIGN KEY ("user_id") REFERENCES "users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "lands" ADD FOREIGN KEY ("agent_id") REFERENCES "agents" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "investments" ADD FOREIGN KEY ("user_id") REFERENCES "users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "investments" ADD FOREIGN KEY ("land_id") REFERENCES "lands" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "favourites" ADD FOREIGN KEY ("user_id") REFERENCES "users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "favourites" ADD FOREIGN KEY ("land_id") REFERENCES "lands" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "ai_analysis" ADD FOREIGN KEY ("land_id") REFERENCES "lands" ("id") DEFERRABLE INITIALLY IMMEDIATE;

-- Defer constraint checking for INSERT
BEGIN;
SET CONSTRAINTS ALL DEFERRED;

INSERT INTO "users" ("id", "username", "role")
VALUES
  (0, 'Alice', 'admin'),
  (1, 'Bob', 'investor'),
  (2, 'Candice', 'developer'),
  (3, 'David', 'agent');
INSERT INTO "follows" ("following_user_id", "followed_user_id", "created_at")
VALUES
  (1, 0, '2026-01-01'),
  (2, 1, '2026-02-15');
INSERT INTO "posts" ("id", "title", "user_id")
VALUES
  (0, 'Welcome to the estate platform!', 0),
  (1, 'Investment Guidelines', 1),
  (2, 'New Land Listings!', 3);
INSERT INTO "agents" ("id", "name", "company", "phone", "email")
VALUES
  (0, 'David', 'Prime Realty', '555-1234', 'david@primerealty.com');
INSERT INTO "lands" ("id", "title", "location", "parish", "size", "price", "currency", "status", "agent_id")
VALUES
  (0, 'Greenfield Estate', 'Main Road, Mandeville', 'Manchester', 5, 150000, 'USD', 'Available', 0);
INSERT INTO "investments" ("id", "user_id", "land_id", "amount", "currency", "investment_date", "status")
VALUES
  (0, 1, 0, 50000, 'USD', '2026-03-01', 'Active');
INSERT INTO "favourites" ("id", "user_id", "land_id", "created_at")
VALUES
  (0, 1, 0, '2026-03-05');
INSERT INTO "ai_analysis" ("id", "land_id", "investment_score", "market_sentiment", "suggested_price_range", "last_updated")
VALUES
  (0, 0, 85, 'High demand in Manchester', '140000-160000 USD', '2026-04-01');

SET CONSTRAINTS ALL IMMEDIATE;
COMMIT;