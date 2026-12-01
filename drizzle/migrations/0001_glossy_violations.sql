CREATE TABLE `portal_parent_student_links` (
	`id` int AUTO_INCREMENT NOT NULL,
	`school_id` int NOT NULL,
	`parent_user_id` int NOT NULL,
	`student_user_id` int NOT NULL,
	`relationship` varchar(64) NOT NULL DEFAULT 'guardian',
	`active` int NOT NULL DEFAULT 1,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `portal_parent_student_links_id` PRIMARY KEY(`id`),
	CONSTRAINT `portal_parent_student_unique` UNIQUE(`school_id`,`parent_user_id`,`student_user_id`)
);
--> statement-breakpoint
ALTER TABLE `portal_parent_student_links` ADD CONSTRAINT `portal_parent_student_links_school_id_portal_schools_id_fk` FOREIGN KEY (`school_id`) REFERENCES `portal_schools`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `portal_parent_student_links` ADD CONSTRAINT `portal_parent_student_links_parent_user_id_portal_users_id_fk` FOREIGN KEY (`parent_user_id`) REFERENCES `portal_users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `portal_parent_student_links` ADD CONSTRAINT `portal_parent_student_links_student_user_id_portal_users_id_fk` FOREIGN KEY (`student_user_id`) REFERENCES `portal_users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `portal_parent_student_parent_idx` ON `portal_parent_student_links` (`parent_user_id`);