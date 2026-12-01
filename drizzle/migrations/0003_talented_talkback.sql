CREATE TABLE `portal_user_role_assignments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`school_id` int NOT NULL,
	`user_id` int NOT NULL,
	`role` varchar(32) NOT NULL,
	`active` int NOT NULL DEFAULT 1,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `portal_user_role_assignments_id` PRIMARY KEY(`id`),
	CONSTRAINT `portal_user_role_assignment_unique` UNIQUE(`school_id`,`user_id`,`role`)
);
--> statement-breakpoint
ALTER TABLE `portal_user_role_assignments` ADD CONSTRAINT `portal_user_role_assignments_school_id_portal_schools_id_fk` FOREIGN KEY (`school_id`) REFERENCES `portal_schools`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `portal_user_role_assignments` ADD CONSTRAINT `portal_user_role_assignments_user_id_portal_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `portal_users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `portal_user_role_assignment_user_idx` ON `portal_user_role_assignments` (`user_id`);