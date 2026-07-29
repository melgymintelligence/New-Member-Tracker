CREATE TABLE `members` (
	`id` integer PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`type` text DEFAULT '' NOT NULL,
	`week` integer DEFAULT 0 NOT NULL,
	`days` integer DEFAULT 0 NOT NULL,
	`ks_end` text DEFAULT '' NOT NULL,
	`status` text DEFAULT '' NOT NULL,
	`attendance1` integer,
	`attendance2` integer,
	`attendance3` integer,
	`attendance4` integer,
	`outreach_by` text DEFAULT '' NOT NULL,
	`method` text DEFAULT '' NOT NULL,
	`notes` text DEFAULT '' NOT NULL,
	`segment` text DEFAULT '' NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX `members_week_idx` ON `members` (`week`);--> statement-breakpoint
CREATE INDEX `members_status_idx` ON `members` (`status`);