ALTER TABLE `interviews` MODIFY COLUMN `status` enum('designed','sent','scheduled','started','in_progress','following_up','short_interview','request_long_interview','long_interview','completed','send_to_tacklebox','sent_to_tacklebox','expired','failed') NOT NULL DEFAULT 'designed';--> statement-breakpoint
ALTER TABLE `interviews` ADD `released` enum('yes','no') DEFAULT 'no' NOT NULL;--> statement-breakpoint
ALTER TABLE `interviews` ADD `releasedAt` timestamp;--> statement-breakpoint
ALTER TABLE `interviews` ADD `releasedBy` int;