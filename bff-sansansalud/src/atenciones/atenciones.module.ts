// atenciones.module.ts  →  LA "CAJA" QUE AGRUPA TODO LO DE ATENCIONES
// Este módulo junta las 3 piezas que trabajan en equipo para las atenciones
// médicas.
//   • Controller (controlador) = recibe el pedido y entrega la respuesta final.
//   • Service    (servicio)    = hace el trabajo pesado (aquí, ir a buscar los datos a la API central).
//   • Mapper     (mapeador)    = toma solo lo necesario

import { Module } from '@nestjs/common';
import { AtencionesController } from './atenciones.controller';
import { AtencionesService } from './atenciones.service';
import { AtencionMapper } from './mappers/atencion.mapper';

@Module({
  // Controladores: las clases que definen las rutas (URLs) que el BFF expone.
  controllers: [AtencionesController],
  // Providers: las clases "de apoyo" que Nest crea y le entrega automáticamente
  // a quien las pida (esto se llama "inyección de dependencias").
  // Si una clase no está en esta lista, Nest no puede dársela al controlador.
  providers: [AtencionesService, AtencionMapper],
})
export class AtencionesModule {}
