// atencion-front.dto.ts  →  CÓMO SALEN LOS DATOS HACIA EL FRONTEND
// Este es el "formato de salida": la versión reducida y segura que recibe el
// portal de pacientes. Compárala con atencion-api.dto.ts (la versión completa):
// aquí hay menos campos, porque el cliente solo debe ver lo que necesita.

/**
 * Modelo que el BFF entrega a los clientes web.
 * Estructura reducida: sin RUT, box, observaciones internas, sucursal ni código arancelario,
 * y sin el valor total de la consulta (se expone el copago estimado).
 */
export class AtencionFrontDto {
  id: string; // Mismo id de la atención (sin cambios)
  paciente: string; // Nombre abreviado: "C. Valenzuela" (antes eran 2 campos separados)
  medico: string; // Nombre abreviado del médico: "R. Munoz"
  especialidad: string; // En minúsculas: "cardiologia"
  fechaHora: string; // Fecha y hora (sin cambios)
  prevision: string; // Previsión del paciente (sin cambios)
  copago: number; // valor estimado a pagar por el paciente (CLP)
  estado: string; // Estado de la atención (sin cambios)
} 
