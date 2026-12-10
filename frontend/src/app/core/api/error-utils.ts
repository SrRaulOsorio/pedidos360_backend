import { HttpErrorResponse } from '@angular/common/http';

export function extractApiErrorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    const detail = error.error?.detail ?? error.error?.message ?? error.message;
    const detailText = normalizeDetail(detail);

    switch (error.status) {
      case 0:
        return 'No se pudo conectar con el servidor. Verifica que el backend esté disponible.';
      case 400:
        return detailText || 'Solicitud inválida.';
      case 401:
        return detailText || 'Sesión inválida o credenciales incorrectas.';
      case 403:
        return 'No autorizado.';
      case 404:
        return detailText || 'Recurso no encontrado.';
      case 409:
        return detailText || 'Conflicto: el recurso ya existe o hay un conflicto de datos.';
      case 422:
        return detailText || 'Error de validación de datos.';
      case 500:
        return detailText ? `Error interno del servidor: ${detailText}` : 'Error interno del servidor.';
      default:
        return detailText || `Error inesperado (${error.status}).`;
    }
  }
  if (error instanceof Error) return error.message;
  return 'Ocurrió un error inesperado.';
}

function normalizeDetail(detail: unknown): string {
  if (detail == null) return '';
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) {
    return detail
      .map((item) => {
        if (typeof item === 'string') return item;
        if (item && typeof item === 'object') {
          const maybeMsg = (item as { msg?: string; message?: string }).msg || (item as { message?: string }).message;
          const loc = (item as { loc?: unknown[] }).loc;
          if (Array.isArray(loc) && maybeMsg) return `${loc.join('.')}: ${maybeMsg}`;
          return maybeMsg || JSON.stringify(item);
        }
        return String(item);
      })
      .join(' | ');
  }
  if (typeof detail === 'object') {
    const maybeMsg = (detail as { msg?: string; message?: string }).msg || (detail as { message?: string }).message;
    return maybeMsg || JSON.stringify(detail);
  }
  return String(detail);
}
