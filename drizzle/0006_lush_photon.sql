ALTER TABLE `interviews` ADD `elevenLabsConversationId` varchar(255);--> statement-breakpoint
ALTER TABLE `interviews` ADD `elevenLabsAgentId` varchar(255);--> statement-breakpoint
ALTER TABLE `interviews` ADD `transcript` json;