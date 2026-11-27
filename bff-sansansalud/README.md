# BFF SansanSalud – Certamen 3 (NestJS + Mockoon)

Backend for Frontend que consume la API central simulada en Mockoon, reduce y transforma los datos
(no es un proxy) y los expone al portal de pacientes.

## Cómo ejecutar

1. **Mockoon** (puerto 3001): abrir `mockoon-sansansalud.json` en Mockoon y presionar *Start*
   (o `npx @mockoon/cli start --data ./mockoon-sansansalud.json`).
   Endpoints del mock: `GET /api/atenciones` y `GET /api/atenciones/:id` (404 si el id no existe).
2. **BFF** (puerto 3000, CORS habilitado):
   ```bash
   npm install
   npm run start        # o: npm run build && npm run start:prod
   ```
   La URL del mock puede cambiarse con la variable `MOCK_API_URL` (por defecto `http://localhost:3001/api`).

## Endpoints del BFF

| Método | Ruta               | Respuestas        |
|--------|--------------------|-------------------|
| GET    | `/atenciones`      | 200, 500          |
| GET    | `/atenciones/:id`  | 200, 404, 500     |

## Estructura

```
src/
├── main.ts                      # puerto 3000 + CORS
├── app.module.ts
└── atenciones/
    ├── atenciones.module.ts
    ├── atenciones.controller.ts # endpoints REST + uso del mapper
    ├── atenciones.service.ts    # Axios hacia Mockoon + manejo de errores
    ├── dto/
    │   ├── atencion-api.dto.ts   # modelo completo de la API externa
    │   └── atencion-front.dto.ts # modelo reducido para el cliente
    └── mappers/atencion.mapper.ts
```

## Transformaciones (mapper)

- Se descartan: RUT, box de atención, observaciones internas, sucursal y código arancelario.
- Nombres: `Constanza` + `Valenzuela` → `C. Valenzuela` (paciente y médico).
- Especialidad en minúsculas: `CARDIOLOGIA` → `cardiologia`.
- `valorConsulta` se reemplaza por `copago`: FONASA 20 %, ISAPRE 30 %, PARTICULAR 100 %.

## Manejo de errores

- El backend responde 404 → el BFF responde 404.
- Mock caído, timeout, 5xx o respuesta inválida → el BFF responde 500 controlado (sin trazas).
