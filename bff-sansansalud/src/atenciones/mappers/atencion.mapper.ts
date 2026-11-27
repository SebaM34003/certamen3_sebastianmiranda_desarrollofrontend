// ============================================================================
// atencion.mapper.ts  →  EL "TRANSFORMADOR" DE DATOS
// ----------------------------------------------------------------------------
// Esta es la razón de ser del BFF: no es un simple "proxy" que reenvía todo tal
// cual, sino que adapta los datos para el frontend.
// Toma una atención "cruda" de la API central (15 campos, algunos sensibles) y la
// convierte en una versión pequeña, segura y lista para mostrar (8 campos).
//
// Ejemplo de lo que hace:
//   ENTRA:  { pacienteNombre: "Constanza", pacienteApellido: "Valenzuela",
//             especialidad: "CARDIOLOGIA", prevision: "FONASA",
//             valorConsulta: 30000, pacienteRut: "12.345.678-9", ... }
//   SALE:   { paciente: "C. Valenzuela", especialidad: "cardiologia",
//             prevision: "FONASA", copago: 6000, ... }   (sin RUT)
// ============================================================================

import { Injectable } from '@nestjs/common';
import { AtencionApiDto } from '../dto/atencion-api.dto';
import { AtencionFrontDto } from '../dto/atencion-front.dto';

/** Porcentaje del valor de la consulta que paga el paciente según su previsión. */
// "Record<string, number>" es un diccionario: la llave es un texto (la previsión)
// y el valor es un número (qué fracción del precio paga el paciente).
// 0.2 = 20 %, 0.3 = 30 %, 1 = 100 %.
// Si algún día cambia un porcentaje, solo se modifica aquí, en un único lugar.
const PORCENTAJE_COPAGO: Record<string, number> = {
  FONASA: 0.2, // Fonasa cubre el 80 %, el paciente paga el 20 %
  ISAPRE: 0.3, // Isapre cubre el 70 %, el paciente paga el 30 %
  PARTICULAR: 1, // Sin seguro: el paciente paga todo (100 %)
};

@Injectable()
export class AtencionMapper {
  /** Transforma una atención de la API central en el modelo reducido del frontend. */
  // Recibe una atención completa (AtencionApiDto) y devuelve la versión reducida (AtencionFrontDto).
  toFront(api: AtencionApiDto): AtencionFrontDto {
    // Aquí armamos el objeto de salida, campo por campo.
    // Lo que NO aparece en esta lista (rut, box, observaciones, sucursal,
    // código arancelario, valor total) queda descartado y nunca llega al cliente.
    return {
      // El id se copia igual.
      id: api.id,
      // Une nombre + apellido en formato corto: "C. Valenzuela".
      paciente: this.formatearNombre(api.pacienteNombre, api.pacienteApellido),
      // Igual que el paciente, pero con los datos del médico.
      medico: this.formatearNombre(api.medicoNombre, api.medicoApellido),
      // Deja la especialidad en minúsculas: "CARDIOLOGIA" -> "cardiologia".
      especialidad: this.normalizarEspecialidad(api.especialidad),
      // Estos tres campos se copian tal cual, sin cambios.
      fechaHora: api.fechaHora,
      prevision: api.prevision,
      // En vez de mostrar el valor total de la consulta, calculamos cuánto
      // pagará realmente el paciente (según su previsión).
      copago: this.calcularCopago(api.prevision, api.valorConsulta),
      estado: api.estado,
    };
  }

  // Versión para listas: aplica toFront a cada elemento y devuelve la lista transformada.
  // ".map" recorre la lista y crea una nueva con el resultado de cada elemento.
  toFrontList(lista: AtencionApiDto[]): AtencionFrontDto[] {
    return lista.map((atencion) => this.toFront(atencion));
  }

  /** "Constanza" + "Valenzuela" -> "C. Valenzuela" */
  formatearNombre(nombre: string, apellido: string): string {
    // (nombre ?? '')  → si el nombre viene vacío o nulo, usa un texto vacío para no fallar.
    // .trim()         → elimina espacios al inicio y al final.
    // .charAt(0)      → toma solo la primera letra.
    // .toUpperCase()  → la deja en mayúscula.
    const inicial = (nombre ?? '').trim().charAt(0).toUpperCase();
    // Arma el resultado final: inicial + punto + apellido (también limpiado de espacios).
    return `${inicial}. ${(apellido ?? '').trim()}`;
  }

  /** "CARDIOLOGIA" -> "cardiologia" */
  normalizarEspecialidad(especialidad: string): string {
    // Quita espacios sobrantes y convierte todo a minúsculas.
    // El "?? ''" protege el caso de que el dato venga nulo.
    return (especialidad ?? '').trim().toLowerCase();
  }

  /** FONASA 20%, ISAPRE 30%, PARTICULAR 100% (una previsión desconocida se trata como particular). */
  calcularCopago(prevision: string, valorConsulta: number): number {
    // 1) Normaliza la previsión (sin espacios y en mayúsculas) para que "fonasa",
    //    " Fonasa " y "FONASA" se entiendan igual.
    // 2) La busca en el diccionario de porcentajes de arriba.
    // 3) Si no la encuentra (previsión desconocida), el "?? 1" usa 100 %:
    //    ante la duda, se cobra como particular.
    const porcentaje =
      PORCENTAJE_COPAGO[(prevision ?? '').trim().toUpperCase()] ?? 1;
    // Multiplica el valor de la consulta por el porcentaje (ej: 30000 * 0.2 = 6000)
    // y redondea para no devolver decimales raros (pesos chilenos no usan centavos).
    return Math.round(valorConsulta * porcentaje);
  }
}
