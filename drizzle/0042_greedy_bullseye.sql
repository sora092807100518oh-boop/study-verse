CREATE TABLE `premiumEntitlements` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`premiumUntil` timestamp,
	`aiScanUntil` timestamp,
	`extraDeckSlots` int NOT NULL DEFAULT 0,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `premiumEntitlements_id` PRIMARY KEY(`id`),
	CONSTRAINT `premiumEntitlements_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `shopProducts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(64) NOT NULL,
	`name` varchar(120) NOT NULL,
	`description` text NOT NULL,
	`price` int NOT NULL,
	`salePrice` int,
	`saleLabel` varchar(80),
	`durationDays` int,
	`deckSlots` int NOT NULL DEFAULT 0,
	`bonusCoins` int NOT NULL DEFAULT 0,
	`includesPremium` boolean NOT NULL DEFAULT false,
	`includesAiScan` boolean NOT NULL DEFAULT false,
	`active` boolean NOT NULL DEFAULT true,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `shopProducts_id` PRIMARY KEY(`id`),
	CONSTRAINT `shopProducts_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `shopPurchases` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`productId` int NOT NULL,
	`pricePaid` int NOT NULL,
	`purchasedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `shopPurchases_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `todayTopicUsage` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`monthKey` varchar(7) NOT NULL,
	`dayKey` varchar(10) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `todayTopicUsage_id` PRIMARY KEY(`id`),
	CONSTRAINT `today_topic_usage_user_day_unique` UNIQUE(`userId`,`dayKey`)
);
