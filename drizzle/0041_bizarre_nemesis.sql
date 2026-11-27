CREATE TABLE `newsArticles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`publishDay` varchar(10) NOT NULL,
	`sourceName` varchar(80) NOT NULL,
	`sourceUrl` varchar(2048) NOT NULL,
	`title` varchar(500) NOT NULL,
	`summary` text NOT NULL,
	`topicKey` varchar(240) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `newsArticles_id` PRIMARY KEY(`id`),
	CONSTRAINT `newsArticles_source_url_unique` UNIQUE(`sourceUrl`)
);
--> statement-breakpoint
CREATE TABLE `newsDictionaryCache` (
	`id` int AUTO_INCREMENT NOT NULL,
	`lemma` varchar(120) NOT NULL,
	`meaning` varchar(500) NOT NULL,
	`source` varchar(40) NOT NULL DEFAULT 'free-dictionary',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `newsDictionaryCache_id` PRIMARY KEY(`id`),
	CONSTRAINT `newsDictionaryCache_lemma_unique` UNIQUE(`lemma`)
);
--> statement-breakpoint
CREATE TABLE `newsLessons` (
	`id` int AUTO_INCREMENT NOT NULL,
	`articleId` int NOT NULL,
	`level` enum('basic','standard','advanced') NOT NULL,
	`body` mediumtext NOT NULL,
	`translation` mediumtext NOT NULL,
	`quizJson` mediumtext NOT NULL,
	`wordCount` int NOT NULL,
	`generatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `newsLessons_id` PRIMARY KEY(`id`),
	CONSTRAINT `newsLessons_article_level_unique` UNIQUE(`articleId`,`level`)
);
--> statement-breakpoint
CREATE TABLE `newsRssHistory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sourceUrl` varchar(2048) NOT NULL,
	`title` varchar(500) NOT NULL,
	`topicKey` varchar(240) NOT NULL,
	`usedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `newsRssHistory_id` PRIMARY KEY(`id`),
	CONSTRAINT `newsRssHistory_sourceUrl_unique` UNIQUE(`sourceUrl`)
);
--> statement-breakpoint
CREATE TABLE `newsStudyRecords` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`articleId` int NOT NULL,
	`level` enum('basic','standard','advanced') NOT NULL,
	`elapsedSeconds` int NOT NULL,
	`wordCount` int NOT NULL,
	`wpm` int NOT NULL,
	`correctCount` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `newsStudyRecords_id` PRIMARY KEY(`id`)
);
