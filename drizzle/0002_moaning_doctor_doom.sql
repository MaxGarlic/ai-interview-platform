ALTER TABLE `users` MODIFY COLUMN `role` enum('user','admin','business') NOT NULL DEFAULT 'user';--> statement-breakpoint
ALTER TABLE `interviews` ADD `interviewType` enum('initial','deep-dive') DEFAULT 'initial' NOT NULL;--> statement-breakpoint
ALTER TABLE `interviews` ADD `audioOnly` enum('yes','no') DEFAULT 'no' NOT NULL;