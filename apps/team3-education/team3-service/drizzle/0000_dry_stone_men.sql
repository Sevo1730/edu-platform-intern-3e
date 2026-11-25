CREATE TABLE `avatars` (
	`id` integer PRIMARY KEY NOT NULL,
	`name` text,
	`min_xp` integer,
	`rank_id` integer,
	`price` integer
);
--> statement-breakpoint
CREATE TABLE `battle_questions` (
	`id` integer PRIMARY KEY NOT NULL,
	`battle_id` text,
	`question_id` text,
	`player1_answer` text,
	`player2_answer` text,
	`player1_answeredtime` integer,
	`player2_answeredtime` integer
);
--> statement-breakpoint
CREATE TABLE `battles` (
	`id` text PRIMARY KEY NOT NULL,
	`player1_id` text,
	`player2_id` text,
	`winner_id` text,
	`questions` integer,
	`created_at` text
);
--> statement-breakpoint
CREATE TABLE `logbook_entries` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text,
	`title` text,
	`subject` text,
	`content` text,
	`created_at` text
);
--> statement-breakpoint
CREATE TABLE `purchased_avatars` (
	`id` integer PRIMARY KEY NOT NULL,
	`avatar_id` integer,
	`user_id` text
);
--> statement-breakpoint
CREATE TABLE `questions` (
	`id` text PRIMARY KEY NOT NULL,
	`question` text,
	`correct_answer` text,
	`option_a` text,
	`option_b` text,
	`option_c` text,
	`option_d` text
);
--> statement-breakpoint
CREATE TABLE `quizzes` (
	`id` text PRIMARY KEY NOT NULL,
	`source_type` text,
	`source_id` text,
	`question_count` integer,
	`created_at` text
);
--> statement-breakpoint
CREATE TABLE `ranks` (
	`id` integer PRIMARY KEY NOT NULL,
	`name` text,
	`min_xp` integer,
	`max_xp` integer,
	`avatar` text
);
--> statement-breakpoint
CREATE TABLE `rooms` (
	`id` integer PRIMARY KEY NOT NULL,
	`name` text,
	`user_id` text
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text,
	`avatar_id` integer,
	`xp` integer DEFAULT 0,
	`coins` integer DEFAULT 0,
	`rank` text DEFAULT 'Rookie',
	`wins` integer DEFAULT 0,
	`accuracy` real DEFAULT 0,
	`streak` integer DEFAULT 0,
	`created_at` text
);
