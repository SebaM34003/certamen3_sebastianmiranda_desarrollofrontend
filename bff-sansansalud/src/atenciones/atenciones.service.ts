// atenciones.service.ts  →  EL QUE VA A BUSCAR LOS DATOS A LA API CENTRAL
// Este es el único archivo que "habla" con el sistema externo (la API central
// del hospital, simulada con Mockoon).
//   1) Hacer las peticiones HTTP a esa API.
//   2) Verificar que lo que llegó tiene sentido.
//   3) Si algo falla, convertir el fallo en un error limpio y controlado,
//      sin filtrar detalles internos hacia el cliente.


import {
  Injectable, // Marca la clase como "inyectable": Nest puede entregarla a otros (ej: al controlador).
  InternalServerErrorException, // Error HTTP 500 (algo falló de nuestro lado).
  Logger, // Herramienta de Nest para escribir mensajes en la consola/logs.
  NotFoundException, // Error HTTP 404 (no se encontró lo pedido).
} from '@nestjs/common';
// axios: librería para hacer peticiones HTTP (como un "navegador" para código).
// AxiosInstance: tipo de un cliente axios ya configurado.
// isAxiosError: función que nos dice si un error vino de axios (y por tanto trae info de la respuesta HTTP).
import axios, { AxiosInstance, isAxiosError } from 'axios';
import { AtencionApiDto } from './dto/atencion-api.dto';

@Injectable()
export class AtencionesService {
  // Logger para dejar registro de errores en la consola del servidor.
  // Usamos el nombre de la clase para que cada mensaje diga de dónde viene.
  private readonly logger = new Logger(AtencionesService.name);

  // Cliente HTTP (Axios) hacia la API simulada en Mockoon (puerto 3001, prefijo /api)
  // Se crea UNA sola vez con la configuración común, y luego se reutiliza en cada petición.
  private readonly http: AxiosInstance = axios.create({
    // Dirección base de la API central. Cada petición se agrega al final de esta URL.
    // "process.env.MOCK_API_URL" lee una variable de entorno (configurable sin tocar el código).
    // El "??" significa: "si esa variable no existe, usa esta otra dirección por defecto".
    baseURL: process.env.MOCK_API_URL ?? 'http://localhost:3001/api',
    // Si la API central no responde en 5000 ms (5 segundos), se cancela la petición.
    // Así el BFF no se queda esperando para siempre si el otro sistema está caído.
    timeout: 5000,
  });

  // Obtiene TODAS las atenciones desde la API central.
  async obtenerTodas(): Promise<AtencionApiDto[]> {
    // "try" = intenta hacer esto; si algo falla, salta al "catch".
    try {
      // GET a: <baseURL>/atenciones  →  http://localhost:3001/api/atenciones
      // La respuesta trae muchas cosas (status, headers...). Con { data } nos quedamos
      // solo con el cuerpo (el contenido útil).
      const { data } = await this.http.get<AtencionApiDto[]>('/atenciones');
      // Validación de seguridad: esperamos una lista (array). Si la API central
      // nos devolvió otra cosa (un texto, un objeto, nada...), lo tratamos como error.
      if (!Array.isArray(data)) {
        throw new Error('Respuesta inesperada de la API central');
      }
      return data;
    } catch (error) {
      // Cualquier falla (ya sea de la petición o de la validación) termina aquí,
      // donde se decide qué error mostrar al cliente.
      this.manejarError(error, 'obtener el listado de atenciones');
    }
  }

  // Obtiene UNA atención específica según su id.
  async obtenerPorId(id: string): Promise<AtencionApiDto> {
    try {
      const { data } = await this.http.get<AtencionApiDto>(
        // encodeURIComponent "limpia" el id para que sea seguro dentro de una URL.
        // Ejemplo: si alguien manda un id raro como "1/../admin", se convierte en texto
        // inofensivo y no puede alterar la ruta que consultamos.
        `/atenciones/${encodeURIComponent(id)}`,
      );
      // Validación: esperamos un objeto con datos. Si viene vacío o de otro tipo, es error.
      if (!data || typeof data !== 'object') {
        throw new Error('Respuesta inesperada de la API central');
      }
      return data;
    } catch (error) {
      this.manejarError(error, `obtener la atención ${id}`);
    }
  }

  /**
   * 404 del backend  -> NotFoundException (404)
   * Cualquier otra falla (caído, timeout, 5xx, respuesta inválida) -> 500 controlado,
   * sin propagar trazas ni detalles internos al cliente.
   */
  // Este método es el "traductor de errores". Recibe lo que salió mal y decide
  // qué responderle al cliente.
  // El tipo "never" significa que este método SIEMPRE lanza un error y nunca
  // termina normalmente (por eso los métodos de arriba no necesitan un "return" después del catch).
  private manejarError(error: unknown, contexto: string): never {
    // Caso 1: la API central respondió "404" (no existe esa atención).
    // Le devolvemos al cliente un 404 con un mensaje amigable.
    // El "?." evita que el programa se caiga si "response" no existe (por ejemplo,
    // cuando el servidor ni siquiera respondió).
    if (isAxiosError(error) && error.response?.status === 404) {
      throw new NotFoundException('Atención médica no encontrada');
    }

    // Caso 2: cualquier otro problema (servidor caído, demasiado lento, error 5xx,
    // datos inválidos...). Primero armamos un texto con el detalle técnico
    // para guardarlo en el LOG (solo lo ve quien administra el servidor).
    const detalle = isAxiosError(error)
      ? // Si es un error de axios: juntamos el código (ej: ECONNREFUSED), el estado HTTP y el mensaje.
        `${error.code ?? ''} ${error.response?.status ?? ''} ${error.message}`
      : error instanceof Error
        ? // Si es un error normal de JavaScript: usamos su mensaje.
          error.message
        : // Si es otra cosa rara: la convertimos a texto.
          String(error);
    // Guardamos el detalle técnico en la consola del servidor. ".trim()" elimina espacios sobrantes.
    this.logger.error(`Error al ${contexto}: ${detalle.trim()}`);

    // Al CLIENTE le respondemos con un 500 y un mensaje genérico.
    // Así no le mostramos detalles internos (rutas, direcciones, trazas) que
    // podrían ser un riesgo de seguridad o simplemente confundirlo.
    throw new InternalServerErrorException(
      'El servicio de atenciones no está disponible en este momento',
    );
  }
}
