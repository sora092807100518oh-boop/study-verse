CREATE TABLE `studyQuestGroups` (
	`id` int AUTO_INCREMENT NOT NULL,
	`periodKey` varchar(16) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `studyQuestGroups_id` PRIMARY KEY(`id`),
	CONSTRAINT `study_quest_groups_period_id_unique` UNIQUE(`periodKey`,`id`)
);
--> statement-breakpoint
CREATE TABLE `studyQuestParticipants` (
	`id` int AUTO_INCREMENT NOT NULL,
	`groupId` int NOT NULL,
	`periodKey` varchar(16) NOT NULL,
	`userId` int,
	`slot` int NOT NULL,
	`isBot` boolean NOT NULL DEFAULT false,
	`joinedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `studyQuestParticipants_id` PRIMARY KEY(`id`),
	CONSTRAINT `study_quest_participants_period_user_unique` UNIQUE(`periodKey`,`userId`),
	CONSTRAINT `study_quest_participants_group_slot_unique` UNIQUE(`groupId`,`slot`)
);
