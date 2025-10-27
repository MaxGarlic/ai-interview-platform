CREATE TABLE `businesses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`ownerEmail` varchar(320) NOT NULL,
	`category` enum('saas','ecommerce','healthcare','finance','education','consulting','real_estate','manufacturing','retail','other') NOT NULL,
	`status` enum('active','inactive','pending') NOT NULL DEFAULT 'pending',
	`invitationSent` enum('yes','no') NOT NULL DEFAULT 'no',
	`invitationAccepted` enum('yes','no') NOT NULL DEFAULT 'no',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `businesses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('user','admin','business','super_admin') NOT NULL DEFAULT 'user';--> statement-breakpoint
ALTER TABLE `interviews` ADD `businessId` int;--> statement-breakpoint
ALTER TABLE `users` ADD `businessId` int;