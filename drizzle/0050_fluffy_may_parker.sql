CREATE TABLE `inviteCodes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(32) NOT NULL,
	`inviterUserId` int NOT NULL,
	`expiresAt` timestamp NOT NULL,
	`maxUses` int NOT NULL DEFAULT 3,
	`useCount` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `inviteCodes_id` PRIMARY KEY(`id`),
	CONSTRAINT `inviteCodes_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `inviteRedemptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`inviteCodeId` int NOT NULL,
	`inviterUserId` int NOT NULL,
	`inviteeUserId` int NOT NULL,
	`redeemedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `inviteRedemptions_id` PRIMARY KEY(`id`),
	CONSTRAINT `invite_redemptions_code_invitee_unique` UNIQUE(`inviteCodeId`,`inviteeUserId`)
);
--> statement-breakpoint
ALTER TABLE `announcements` ADD `targetUserId` int;--> statement-breakpoint
ALTER TABLE `calendarEvents` ADD `targetUserId` int;