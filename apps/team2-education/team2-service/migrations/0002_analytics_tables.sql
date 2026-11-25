CREATE TABLE `profile_views` (
	`id` text PRIMARY KEY NOT NULL,
	`teacher_id` text NOT NULL,
	`viewed_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `lesson_watch_events` (
	`id` text PRIMARY KEY NOT NULL,
	`lesson_id` text NOT NULL,
	`teacher_id` text NOT NULL,
	`student_id` text NOT NULL,
	`watched_seconds` integer DEFAULT 0 NOT NULL,
	`recorded_at` integer DEFAULT (unixepoch()) NOT NULL
);
