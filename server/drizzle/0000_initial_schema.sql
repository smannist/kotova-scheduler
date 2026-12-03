CREATE TABLE `absences` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`cleaner_id` integer NOT NULL,
	`start_date` text NOT NULL,
	`end_date` text NOT NULL,
	`type` text NOT NULL,
	FOREIGN KEY (`cleaner_id`) REFERENCES `cleaners`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "absences_type" CHECK("absences"."type" IN ('VACATION', 'SICK', 'OTHER')),
	CONSTRAINT "absences_date_range" CHECK("absences"."start_date" <= "absences"."end_date")
);
--> statement-breakpoint
CREATE INDEX `absences_cleaner_idx` ON `absences` (`cleaner_id`);--> statement-breakpoint
CREATE TABLE `cleaners` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`area` text NOT NULL,
	`work_days` text NOT NULL,
	`work_start` text NOT NULL,
	`work_end` text NOT NULL,
	CONSTRAINT "cleaners_work_hours" CHECK("cleaners"."work_start" < "cleaners"."work_end")
);
--> statement-breakpoint
CREATE TABLE `customers` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`first_name` text NOT NULL,
	`last_name` text NOT NULL,
	`street_address` text NOT NULL,
	`postal_code` text NOT NULL,
	`city` text NOT NULL,
	`area` text NOT NULL,
	`square_meters` integer NOT NULL,
	`notes` text DEFAULT '' NOT NULL,
	`regular_cleaner_id` integer,
	FOREIGN KEY (`regular_cleaner_id`) REFERENCES `cleaners`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "customers_size" CHECK("customers"."square_meters" > 0),
	CONSTRAINT "customers_postal_code" CHECK("customers"."postal_code" GLOB '[0-9][0-9][0-9][0-9][0-9]')
);
--> statement-breakpoint
CREATE TABLE `series` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`customer_id` integer NOT NULL,
	`preferred_cleaner_id` integer NOT NULL,
	`day_of_month` integer NOT NULL,
	`start_time` text NOT NULL,
	`duration_min` integer NOT NULL,
	`start_month` text NOT NULL,
	`months` integer,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`preferred_cleaner_id`) REFERENCES `cleaners`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "series_day_of_month" CHECK("series"."day_of_month" BETWEEN 1 AND 31),
	CONSTRAINT "series_months" CHECK("series"."months" IS NULL OR "series"."months" BETWEEN 1 AND 12),
	CONSTRAINT "series_duration" CHECK("series"."duration_min" > 0)
);
--> statement-breakpoint
CREATE TABLE `visits` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`series_id` integer,
	`customer_id` integer NOT NULL,
	`cleaner_id` integer,
	`date` text NOT NULL,
	`start_time` text NOT NULL,
	`duration_min` integer NOT NULL,
	`original_date` text,
	`status` text NOT NULL,
	`reasons` text DEFAULT '[]' NOT NULL,
	FOREIGN KEY (`series_id`) REFERENCES `series`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`cleaner_id`) REFERENCES `cleaners`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "visits_status" CHECK("visits"."status" IN ('OK', 'SUBSTITUTE', 'UNASSIGNED')),
	CONSTRAINT "visits_unassigned_has_no_cleaner" CHECK(("visits"."status" = 'UNASSIGNED') = ("visits"."cleaner_id" IS NULL)),
	CONSTRAINT "visits_duration" CHECK("visits"."duration_min" > 0)
);
--> statement-breakpoint
CREATE INDEX `visits_cleaner_date_idx` ON `visits` (`cleaner_id`,`date`);