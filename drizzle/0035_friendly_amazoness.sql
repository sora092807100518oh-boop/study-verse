CREATE TABLE `marketReports` (
	`id` int AUTO_INCREMENT NOT NULL,
	`marketItemId` int NOT NULL,
	`reporterUserId` int NOT NULL,
	`ownerUserId` int NOT NULL,
	`message` varchar(2000) NOT NULL,
	`status` enum('open','resolved') NOT NULL DEFAULT 'open',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`resolvedAt` timestamp,
	CONSTRAINT `marketReports_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `marketItems` ADD `targetGrade` varchar(120);--> statement-breakpoint
ALTER TABLE `marketItems` ADD `difficulty` varchar(80);--> statement-breakpoint
ALTER TABLE `marketItems` ADD `catalogWordCount` int;