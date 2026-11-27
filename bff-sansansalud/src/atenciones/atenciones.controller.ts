// atenciones.controller.ts  →  LAS RUTAS (URLs) QUE EL BFF ENTREGA AL PÚBLICO
// El controlador es la "puerta de entrada": recibe las peticiones HTTP del
// portal de pacientes y responde. NO hace trabajo complicado: solo coordina.
// Flujo de cada petición:
//   1) Llega la petición              →  (controlador)
//   2) Pide los datos al servicio     →  (servicio, que consulta la API central)
//   3) Transforma/reduce los datos    →  (mapper)
//   4) Devuelve la respuesta al cliente

// Controller: marca la clase como controlador.
// Get: marca un método como respuesta a peticiones GET.
// Param: permite leer un valor que viene dentro de la URL (ej: el :id).
import { Controller, Get, Param } from '@nestjs/common';
import { AtencionesService } from './atenciones.service';
import { AtencionMapper } from './mappers/atencion.mapper';
import { AtencionFrontDto } from './dto/atencion-front.dto';

// Todas las rutas de esta clase empiezan con "/atenciones".
@Controller('atenciones')
export class AtencionesController {
  // Constructor con "inyección de dependencias":
  // no creamos el servicio ni el mapper con "new". Simplemente los pedimos
  // aquí y Nest nos los entrega listos para usar.
  // "private readonly" crea automáticamente las propiedades
  // this.atencionesService y this.mapper dentro de la clase.
  constructor(
    private readonly atencionesService: AtencionesService,
    private readonly mapper: AtencionMapper,
  ) {}

  /** GET /atenciones -> 200 con la lista simplificada */
  // @Get() sin texto significa la ruta base: GET http://localhost:3000/atenciones
  // Promise<AtencionFrontDto[]> = "entregará (en el futuro) una lista de atenciones
  // con el formato reducido que ve el frontend".
  @Get()
  async listar(): Promise<AtencionFrontDto[]> {
    // Paso 1: pedir al servicio TODAS las atenciones tal como vienen de la API central
    // (con todos los campos, incluso los sensibles como el RUT).
    const atenciones = await this.atencionesService.obtenerTodas();
    // Paso 2: pasar cada atención por el mapper, que quita lo sensible
    // y transforma lo necesario. Eso es lo que se devuelve al cliente.
    return this.mapper.toFrontList(atenciones);
  }

  /** GET /atenciones/:id -> 200 con el detalle simplificado, 404 si no existe */
  // @Get(':id') significa que la URL lleva un valor variable al final,
  // por ejemplo GET /atenciones/5  →  aquí id = "5".
  @Get(':id')
  // @Param('id') extrae ese valor de la URL y lo guarda en la variable "id".
  async detalle(@Param('id') id: string): Promise<AtencionFrontDto> {
    // Pide al servicio UNA atención. Si no existe, el servicio lanza un error 404
    // y Nest lo convierte automáticamente en la respuesta HTTP 404 (no hace falta
    // manejarlo aquí).
    const atencion = await this.atencionesService.obtenerPorId(id);
    // Transforma esa única atención al formato reducido y la devuelve.
    return this.mapper.toFront(atencion);
  }
}
