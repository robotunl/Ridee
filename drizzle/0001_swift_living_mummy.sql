CREATE TABLE `challenges` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`routeId` int NOT NULL,
	`challengeType` varchar(50),
	`targetValue` int,
	`badgeName` varchar(255),
	`badgeIcon` varchar(500),
	`startDate` timestamp,
	`endDate` timestamp,
	`isActive` boolean DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `challenges_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ride_records` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`routeId` int,
	`rideMode` varchar(50),
	`startTime` timestamp NOT NULL DEFAULT (now()),
	`endTime` timestamp,
	`totalDistance` decimal(10,2),
	`totalTime` int,
	`avgSpeed` decimal(5,2),
	`maxSpeed` decimal(5,2),
	`elevationGain` int,
	`calories` int,
	`trackData` json,
	`status` varchar(50) DEFAULT 'ongoing',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `ride_records_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ride_rooms` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`hostId` int NOT NULL,
	`routeId` int,
	`password` varchar(50),
	`maxMembers` int DEFAULT 10,
	`status` varchar(50) DEFAULT 'waiting',
	`startedAt` timestamp,
	`endedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ride_rooms_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `room_members` (
	`id` int AUTO_INCREMENT NOT NULL,
	`roomId` int NOT NULL,
	`userId` int NOT NULL,
	`currentLocation` json,
	`joinedAt` timestamp NOT NULL DEFAULT (now()),
	`isOnline` boolean DEFAULT true,
	CONSTRAINT `room_members_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `routes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`routeType` varchar(50),
	`difficulty` varchar(50),
	`distance` decimal(10,2),
	`estimatedTime` int,
	`elevationGain` int,
	`sceneryRating` decimal(2,1),
	`startPoint` json,
	`endPoint` json,
	`waypoints` json,
	`pathCoordinates` json,
	`region` varchar(100),
	`isPopular` boolean DEFAULT false,
	`tags` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `routes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `user_challenges` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`challengeId` int NOT NULL,
	`progress` int DEFAULT 0,
	`isCompleted` boolean DEFAULT false,
	`completedAt` timestamp,
	`bestRecord` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `user_challenges_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `user_preferences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`rideType` varchar(50),
	`routeLength` varchar(50),
	`terrainPreference` varchar(50),
	`sceneryPreference` varchar(50),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `user_preferences_id` PRIMARY KEY(`id`)
);
