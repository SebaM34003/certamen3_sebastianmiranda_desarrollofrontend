// app.module.ts  →  EL MÓDULO RAÍZ (el "índice" de toda la aplicación)
// En NestJS el código se organiza en "módulos": cajas que agrupan piezas
// relacionadas. El módulo raíz es la caja más grande, y dentro de ella
// se meten las demás cajas.
// Hoy el proyecto solo tiene una caja (Atenciones), pero si mañana agregas
// "Pacientes" o "Médicos", se registrarían aquí.


// Module es un "decorador": una etiqueta que le avisa a Nest que la clase de
// abajo es un módulo.
import { Module } from '@nestjs/common';
// Importamos el módulo de atenciones médicas (el único que existe por ahora).
import { AtencionesModule } from './atenciones/atenciones.module';

@Module({
  // "imports" = lista de módulos que forman parte de la aplicación.
  // Si un módulo no está aquí, Nest no lo conoce y sus endpoints no existen.
  imports: [AtencionesModule],
})
// La clase queda vacía a propósito: toda la información está en el decorador @Module.
export class AppModule {}
