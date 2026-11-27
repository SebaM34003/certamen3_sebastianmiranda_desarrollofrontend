// atencion-api.dto.ts  →  CÓMO LLEGAN LOS DATOS DESDE LA API CENTRAL
// ¿Qué es un DTO? ("Data Transfer Object" = objeto de transferencia de datos).
// Es solo una "plantilla" que describe la forma de unos datos: qué campos tienen y de qué tipo son.
/**
 * Modelo de la API externa (Mockoon / sistema hospitalario central).
 * Representa fielmente TODOS los campos que entrega el contrato swagger.yaml.
 */
// Esta plantilla es el "formato de entrada": lo que envía la API central,
// completo y sin recortar (incluidos los datos sensibles).
export class AtencionApiDto {
  id: string; // Identificador único de la atención
  pacienteRut: string; // RUT del paciente (dato sensible: NO se envía al frontend)
  pacienteNombre: string; // Nombre del paciente
  pacienteApellido: string; // Apellido del paciente
  medicoNombre: string; // Nombre del médico
  medicoApellido: string; // Apellido del médico
  especialidad: string; // Especialidad médica (ej: "CARDIOLOGIA")
  fechaHora: string; // Fecha y hora de la atención (en formato texto)
  prevision: string; // Sistema de salud del paciente (FONASA, ISAPRE o PARTICULAR)
  valorConsulta: number; // Precio total de la consulta, en pesos chilenos (CLP)
  estado: string; // Estado de la atención (en el mock: CONFIRMADA, PENDIENTE o REALIZADA)
  boxAtencion: string; // Box/sala interna donde se atiende (dato interno: NO se envía)
  observacionesInternas: string; // Notas internas del personal (dato interno: NO se envía)
  sucursal: string; // Sucursal de la clínica (dato interno: NO se envía)
  codigoArancelario: string; // Código de facturación/arancel (dato interno: NO se envía)
}
