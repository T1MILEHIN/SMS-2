CREATE TABLE `portal_events` (
	`id` int AUTO_INCREMENT NOT NULL,
	`school_id` int NOT NULL,
	`actor_user_id` int,
	`event_type` varchar(96) NOT NULL,
	`entity_type` varchar(96),
	`entity_id` int,
	`metadata` json,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `portal_events_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `portal_files` (
	`id` int AUTO_INCREMENT NOT NULL,
	`school_id` int NOT NULL,
	`record_id` int,
	`uploaded_by_user_id` int NOT NULL,
	`file_name` varchar(255) NOT NULL,
	`mime_type` varchar(128) NOT NULL,
	`storage_key` text NOT NULL,
	`url` text NOT NULL,
	`size_bytes` bigint,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `portal_files_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `portal_records` (
	`id` int AUTO_INCREMENT NOT NULL,
	`school_id` int NOT NULL,
	`module` varchar(64) NOT NULL,
	`record_type` varchar(96) NOT NULL,
	`title` varchar(255) NOT NULL,
	`status` varchar(48) NOT NULL DEFAULT 'draft',
	`audience` varchar(48) NOT NULL DEFAULT 'school',
	`owner_user_id` int,
	`related_user_id` int,
	`amount_kobo` bigint,
	`due_at` timestamp,
	`payload` json,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `portal_records_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `portal_sessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`token` varchar(128) NOT NULL,
	`user_id` int NOT NULL,
	`expires_at` timestamp NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `portal_sessions_id` PRIMARY KEY(`id`),
	CONSTRAINT `portal_sessions_token_unique` UNIQUE(`token`)
);
--> statement-breakpoint
CREATE TABLE `portal_settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`school_id` int NOT NULL,
	`setting_key` varchar(128) NOT NULL,
	`setting_value` json,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `portal_settings_id` PRIMARY KEY(`id`),
	CONSTRAINT `portal_settings_school_key_unique` UNIQUE(`school_id`,`setting_key`)
);
--> statement-breakpoint
CREATE TABLE `portal_users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`username` varchar(64) NOT NULL,
	`password_hash` varchar(255) NOT NULL,
	`name` varchar(160) NOT NULL,
	`email` varchar(320),
	`phone` varchar(40),
	`role` enum('super_admin','admin','teacher','parent','student','staff') NOT NULL DEFAULT 'staff',
	`school_id` int,
	`active` int NOT NULL DEFAULT 1,
	`last_login_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `portal_users_id` PRIMARY KEY(`id`),
	CONSTRAINT `portal_users_username_unique` UNIQUE(`username`)
);
--> statement-breakpoint
CREATE TABLE `school_memberships` (
	`id` int AUTO_INCREMENT NOT NULL,
	`school_id` int NOT NULL,
	`user_id` int NOT NULL,
	`role` varchar(32) NOT NULL,
	`permission_profile` varchar(64) NOT NULL DEFAULT 'standard',
	`active` int NOT NULL DEFAULT 1,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `school_memberships_id` PRIMARY KEY(`id`),
	CONSTRAINT `school_membership_unique` UNIQUE(`school_id`,`user_id`)
);
--> statement-breakpoint
CREATE TABLE `portal_schools` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(160) NOT NULL,
	`code` varchar(64) NOT NULL,
	`address` text,
	`phone` varchar(40),
	`email` varchar(320),
	`logo_url` text,
	`brand_scheme` varchar(32) NOT NULL DEFAULT 'monochromatic',
	`primary_color` varchar(16) NOT NULL DEFAULT '#0f5c4b',
	`accent_color` varchar(16) NOT NULL DEFAULT '#d9902f',
	`result_checker_enabled` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `portal_schools_id` PRIMARY KEY(`id`),
	CONSTRAINT `portal_schools_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`open_id` varchar(64) NOT NULL,
	`name` text,
	`email` varchar(320),
	`login_method` varchar(64),
	`role` enum('user','admin') NOT NULL DEFAULT 'user',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`last_signed_in` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_open_id_unique` UNIQUE(`open_id`)
);
--> statement-breakpoint
ALTER TABLE `portal_events` ADD CONSTRAINT `portal_events_school_id_portal_schools_id_fk` FOREIGN KEY (`school_id`) REFERENCES `portal_schools`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `portal_events` ADD CONSTRAINT `portal_events_actor_user_id_portal_users_id_fk` FOREIGN KEY (`actor_user_id`) REFERENCES `portal_users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `portal_files` ADD CONSTRAINT `portal_files_school_id_portal_schools_id_fk` FOREIGN KEY (`school_id`) REFERENCES `portal_schools`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `portal_files` ADD CONSTRAINT `portal_files_record_id_portal_records_id_fk` FOREIGN KEY (`record_id`) REFERENCES `portal_records`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `portal_files` ADD CONSTRAINT `portal_files_uploaded_by_user_id_portal_users_id_fk` FOREIGN KEY (`uploaded_by_user_id`) REFERENCES `portal_users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `portal_records` ADD CONSTRAINT `portal_records_school_id_portal_schools_id_fk` FOREIGN KEY (`school_id`) REFERENCES `portal_schools`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `portal_records` ADD CONSTRAINT `portal_records_owner_user_id_portal_users_id_fk` FOREIGN KEY (`owner_user_id`) REFERENCES `portal_users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `portal_records` ADD CONSTRAINT `portal_records_related_user_id_portal_users_id_fk` FOREIGN KEY (`related_user_id`) REFERENCES `portal_users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `portal_sessions` ADD CONSTRAINT `portal_sessions_user_id_portal_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `portal_users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `portal_settings` ADD CONSTRAINT `portal_settings_school_id_portal_schools_id_fk` FOREIGN KEY (`school_id`) REFERENCES `portal_schools`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `portal_users` ADD CONSTRAINT `portal_users_school_id_portal_schools_id_fk` FOREIGN KEY (`school_id`) REFERENCES `portal_schools`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `school_memberships` ADD CONSTRAINT `school_memberships_school_id_portal_schools_id_fk` FOREIGN KEY (`school_id`) REFERENCES `portal_schools`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `school_memberships` ADD CONSTRAINT `school_memberships_user_id_portal_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `portal_users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `portal_events_school_type_idx` ON `portal_events` (`school_id`,`event_type`);--> statement-breakpoint
CREATE INDEX `portal_files_record_idx` ON `portal_files` (`record_id`);--> statement-breakpoint
CREATE INDEX `portal_records_school_module_idx` ON `portal_records` (`school_id`,`module`);--> statement-breakpoint
CREATE INDEX `portal_records_school_type_idx` ON `portal_records` (`school_id`,`record_type`);--> statement-breakpoint
CREATE INDEX `portal_records_status_idx` ON `portal_records` (`status`);--> statement-breakpoint
CREATE INDEX `portal_sessions_expiry_idx` ON `portal_sessions` (`expires_at`);--> statement-breakpoint
CREATE INDEX `portal_users_school_idx` ON `portal_users` (`school_id`);