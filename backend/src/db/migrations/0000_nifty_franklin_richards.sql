CREATE TABLE `draws` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`phrase_id` integer NOT NULL,
	`drawn_at` text DEFAULT (datetime('now')) NOT NULL,
	`session_name` text,
	FOREIGN KEY (`phrase_id`) REFERENCES `phrases`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `phrases` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`team_id` integer NOT NULL,
	`content` text NOT NULL,
	`author` text,
	`is_drawn` integer DEFAULT false NOT NULL,
	`drawn_at` text,
	`created_at` text DEFAULT (datetime('now')) NOT NULL,
	FOREIGN KEY (`team_id`) REFERENCES `teams`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `seeder_history` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`seeder_name` text NOT NULL,
	`api_source` text NOT NULL,
	`teams_count` integer NOT NULL,
	`data_snapshot` text NOT NULL,
	`executed_at` text DEFAULT (datetime('now')) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `teams` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`short_name` text,
	`country` text,
	`league` text,
	`logo_url` text,
	`logo_local_path` text,
	`api_id` text,
	`api_source` text,
	`created_at` text DEFAULT (datetime('now')) NOT NULL,
	`updated_at` text DEFAULT (datetime('now')) NOT NULL
);
