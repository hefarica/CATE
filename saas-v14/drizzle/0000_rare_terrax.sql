CREATE TABLE `cate_bloques` (
	`cuenta` text NOT NULL,
	`lote` text NOT NULL,
	`posicion` integer NOT NULL,
	`contenido` text NOT NULL,
	PRIMARY KEY(`cuenta`, `lote`, `posicion`)
);
--> statement-breakpoint
CREATE TABLE `cate_cuentas` (
	`cuenta` text PRIMARY KEY NOT NULL,
	`revision` integer NOT NULL,
	`lote` text NOT NULL,
	`actualizado` text NOT NULL,
	`proyectos` integer NOT NULL,
	`registros` integer NOT NULL
);
