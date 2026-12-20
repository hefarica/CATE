CREATE TABLE `cate_escenarios` (
	`id` int AUTO_INCREMENT NOT NULL,
	`workspaceId` int NOT NULL,
	`nombre` varchar(160) NOT NULL,
	`descripcion` text,
	`modelo` json NOT NULL,
	`resultado` json,
	`motivos` json,
	`estado` enum('borrador','aceptado','cancelado','inviable') NOT NULL DEFAULT 'borrador',
	`viable` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`decididoEn` timestamp,
	CONSTRAINT `cate_escenarios_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `cate_facturas` (
	`id` int AUTO_INCREMENT NOT NULL,
	`workspaceId` int NOT NULL,
	`fecha` varchar(10) NOT NULL,
	`frenteId` varchar(32) NOT NULL,
	`ingenioId` varchar(64) NOT NULL,
	`numero` varchar(64) NOT NULL,
	`toneladas` double NOT NULL DEFAULT 0,
	`valor` double NOT NULL DEFAULT 0,
	`diasCredito` int NOT NULL DEFAULT 30,
	CONSTRAINT `cate_facturas_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `cate_gastos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`workspaceId` int NOT NULL,
	`fecha` varchar(10) NOT NULL,
	`categoria` varchar(32) NOT NULL,
	`frenteId` varchar(32) NOT NULL,
	`labor` varchar(32),
	`proveedor` varchar(160),
	`descripcion` text,
	`valor` double NOT NULL DEFAULT 0,
	CONSTRAINT `cate_gastos_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `cate_horas` (
	`id` int AUTO_INCREMENT NOT NULL,
	`workspaceId` int NOT NULL,
	`fecha` varchar(10) NOT NULL,
	`frenteId` varchar(32) NOT NULL,
	`cargoId` varchar(32) NOT NULL,
	`equipoId` varchar(32),
	`labor` varchar(32) NOT NULL,
	`horasOrdinarias` double NOT NULL DEFAULT 0,
	`horasExtraDiurnas` double NOT NULL DEFAULT 0,
	`horasExtraNocturnas` double NOT NULL DEFAULT 0,
	`horasDominicales` double NOT NULL DEFAULT 0,
	CONSTRAINT `cate_horas_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `cate_pagos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`workspaceId` int NOT NULL,
	`fecha` varchar(10) NOT NULL,
	`tipo` enum('Cobro','Pago') NOT NULL,
	`contraparte` varchar(160) NOT NULL,
	`concepto` text,
	`valor` double NOT NULL DEFAULT 0,
	CONSTRAINT `cate_pagos_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `cate_registros` (
	`id` int AUTO_INCREMENT NOT NULL,
	`workspaceId` int NOT NULL,
	`fecha` varchar(10) NOT NULL,
	`frenteId` varchar(32) NOT NULL,
	`ingenioId` varchar(64) NOT NULL,
	`toneladas` double NOT NULL DEFAULT 0,
	`galones` double NOT NULL DEFAULT 0,
	CONSTRAINT `cate_registros_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `cate_workspaces` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`nombre` varchar(160) NOT NULL,
	`modelo` json,
	`capitalInicial` double NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `cate_workspaces_id` PRIMARY KEY(`id`)
);
