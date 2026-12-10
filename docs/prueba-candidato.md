# Prueba Técnica - Soporte Técnico (PEDIDOS360)

## Objetivo

Evaluar tu capacidad para:
- entender un backend existente (FastAPI + MySQL),
- reproducir y diagnosticar errores,
- identificar causa raíz,
- proponer/aplicar una corrección segura,
- comunicar evidencia técnica.

## Contexto

PEDIDOS360 es un backend MVP para gestionar usuarios, catálogo (categorías/productos) y pedidos.

## Credenciales de referencia (según entrega):
- admin@pedidos360.com / Admin123!
- soporte@pedidos360.com / Soporte123!
- cliente@pedidos360.com / Cliente123!

## Tickets a resolver

### TKT-01 - Total incorrecto en pedidos con varios productos
**Reporte:** "Cuando creo un pedido con 2 productos, el total guardado no coincide con la suma de los ítems."  
**Se espera:** reproducir el problema, identificar la causa, corregir y demostrar el resultado correcto.

### TKT-02 - Se permitió crear un pedido con producto sin stock
**Reporte:** "Se pudo registrar un pedido para un producto que no tenía stock disponible (y/o no debería venderse)."  
**Se espera:** reproducir el caso, explicar por qué ocurrió, corregir la validación y mostrar la respuesta de error adecuada.

### TKT-03 - Usuario de soporte no puede iniciar sesión
**Reporte:** "El usuario de soporte debería poder iniciar sesión con las credenciales entregadas, pero el login falla."  
**Se espera:** diagnosticar la causa (código, datos o configuración), corregir lo necesario y evidenciar el login exitoso.

## Entregables (formato)

Para cada ticket entrega:
1. **Reproducción:** pasos/comando/request usado.
2. **Evidencia:** respuesta/log/consulta SQL observada.
3. **Causa raíz:** dónde está el problema y por qué pasa.
4. **Corrección aplicada:** qué cambiaste (archivo/consulta/config).
5. **Verificación:** evidencia de que quedó resuelto.

## Criterios de evaluación

- Precisión del diagnóstico.
- Uso de evidencia (API/DB/logs).
- Calidad de la corrección (no rompe otros flujos).
- Claridad técnica en la comunicación.
- Manejo de errores HTTP y reglas de negocio.

## Análisis de pedidos solicitados

> **Estado:** pendiente de ejecutar sobre los datos de la base de datos. Este documento no contiene resultados numéricos.

1. Contar los pedidos pagados de enero a marzo de 2026 con total superior a $50.000 que incluyan el producto **Gaseosa 1.5L**.
2. Identificar los 5 productos con más unidades vendidas en pedidos pagados durante 2025, mostrando nombre, categoría y unidades totales.
3. Calcular las ventas mensuales de 2026 sumando los pedidos pagados e indicar el mes con más ventas y su importe.
4. Listar los clientes inactivos con pedidos pendientes, mostrando nombre, email, cantidad de pedidos pendientes y valor total pendiente.
5. Encontrar los pedidos cuyo total registrado difiere de la suma de los subtotales de sus ítems, mostrando id, total registrado, suma de ítems y diferencia.
