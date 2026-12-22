CREATE TABLE `mystery_rooms` (
	`code` text PRIMARY KEY NOT NULL,
	`host` text NOT NULL,
	`guest` text,
	`born` integer NOT NULL,
	`rev` integer NOT NULL,
	`data` text NOT NULL,
	`a` integer NOT NULL,
	`b` integer NOT NULL
);
