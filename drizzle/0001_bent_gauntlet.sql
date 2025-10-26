CREATE TABLE `interviewAccessLogs` (
	`id` varchar(64) NOT NULL,
	`interviewId` varchar(64) NOT NULL,
	`accessedAt` timestamp NOT NULL DEFAULT (now()),
	`ipAddress` varchar(45),
	`userAgent` text,
	`action` enum('viewed','started','completed') NOT NULL,
	CONSTRAINT `interviewAccessLogs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `interviewResponses` (
	`id` varchar(64) NOT NULL,
	`interviewId` varchar(64) NOT NULL,
	`questionNumber` int NOT NULL,
	`questionText` text NOT NULL,
	`responseTimestamp` int,
	`followUpQuestions` json,
	`isFollowUp` enum('yes','no') NOT NULL DEFAULT 'no',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `interviewResponses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `interviews` (
	`id` varchar(64) NOT NULL,
	`createdBy` int NOT NULL,
	`intervieweeName` text NOT NULL,
	`intervieweeEmail` varchar(320),
	`companyName` text NOT NULL,
	`businessType` enum('b2b','b2c') NOT NULL,
	`industry` varchar(100) NOT NULL,
	`goals` json,
	`customQuestions` json,
	`allowVideoDisable` enum('yes','no') NOT NULL DEFAULT 'no',
	`requireNameConfirmation` enum('yes','no') NOT NULL DEFAULT 'no',
	`expectedDuration` int NOT NULL DEFAULT 30,
	`expirationDate` timestamp,
	`status` enum('scheduled','in_progress','completed','expired','failed') NOT NULL DEFAULT 'scheduled',
	`uniqueLink` varchar(128) NOT NULL,
	`dailyRoomUrl` text,
	`dailyRoomName` varchar(255),
	`startedAt` timestamp,
	`completedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `interviews_id` PRIMARY KEY(`id`),
	CONSTRAINT `interviews_uniqueLink_unique` UNIQUE(`uniqueLink`)
);
--> statement-breakpoint
CREATE TABLE `recordings` (
	`id` varchar(64) NOT NULL,
	`interviewId` varchar(64) NOT NULL,
	`recordingType` enum('daily','local','backup') NOT NULL,
	`dailyRecordingId` varchar(255),
	`dailyDownloadUrl` text,
	`s3Url` text,
	`s3Key` text,
	`duration` int,
	`fileSize` bigint,
	`resolution` varchar(32),
	`format` varchar(32),
	`status` enum('recording','processing','ready','failed') NOT NULL DEFAULT 'recording',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`processedAt` timestamp,
	CONSTRAINT `recordings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `updatedAt` timestamp NOT NULL DEFAULT (now());