// main.ts   EL PUNTO DE ENTRADA DE LA APLICACIÓN
// Este es el primer archivo que se ejecuta cuando haces `npm run start`.
// Su único trabajo es "encender" el servidor: crear la aplicación NestJS
// y dejarla escuchando peticiones en un puerto.
// Piensa en él como el botón de encendido del BFF.


// NestFactory es la "fábrica" de NestJS: construye la aplicación completa.
import { NestFactory } from '@nestjs/core';
// AppModule es el módulo raíz: el "índice" que le dice a Nest qué piezas tiene el proyecto.
import { AppModule } from './app.module';

// Función que arranca el servidor. Es "async" porque crear la app y abrir el
// puerto toma tiempo, y usamos "await" para esperar a que termine cada paso.
async function bootstrap() {
  // Crea la aplicación a partir del módulo raíz (carga controladores, servicios, etc.).
  const app = await NestFactory.create(AppModule);

  // CORS habilitado para permitir peticiones desde clientes web (portal de pacientes)
  // ¿Qué es CORS? Por seguridad, los navegadores bloquean que una página web
  // (por ejemplo, el portal en localhost:4200) llame a un servidor distinto
  // (este BFF en localhost:3000). Al habilitar CORS, el BFF le dice al navegador: que puede entrar traqnuilamente
  
  app.enableCors();

  // Abre el puerto 3000 y se queda escuchando peticiones.
  // Desde ahora puedes entrar a http://localhost:3000/atenciones
  await app.listen(3000);
}
// Llama a la función de arriba. Sin esta línea, el servidor nunca arrancaría.
bootstrap();
