import db from "../config/db.js";

// ─────────────────────────────────────────
// 1. OBTENER DATOS DEL DASHBOARD MECÁNICO
// ─────────────────────────────────────────
export const getMecanicoDashboard = async (req, res) => {
  try {
    // Se asume que el id_usuario viene del middleware de autenticación (JWT)
    const id_mecanico = req.user.id;
    const hoy = new Date().toISOString().split("T")[0];

    // Métrica 1: Tareas Asignadas Totales Activas (Pendientes o En Proceso)
    const [[tareasAsignadasRow]] = await db.query(
      `SELECT COUNT(*) AS total FROM ordenes_servicio 
       WHERE creado_por = ? AND estado IN ('pendiente', 'en_proceso') AND activo = 1`,
      [id_mecanico]
    );

    // Métrica 2: Tareas actualmente "En Trabajo / En Proceso"
    const [[enTrabajoRow]] = await db.query(
      `SELECT COUNT(*) AS total FROM ordenes_servicio 
       WHERE creado_por = ? AND estado = 'en_proceso' AND activo = 1`,
      [id_mecanico]
    );

    // Métrica 3: Servicios finalizados por este mecánico HOY
    const [[completadasHoyRow]] = await db.query(
      `SELECT COUNT(*) AS total FROM ordenes_servicio 
       WHERE creado_por = ? AND estado = 'finalizado' AND DATE(fecha_finalizacion) = ? AND activo = 1`,
      [id_mecanico, hoy]
    );

    // Lista de Clientes Activos (Para el selector de la HU3)
    const [clientes] = await db.query(
      `SELECT id_cliente, nombre, apellido FROM clientes WHERE activo = 1 ORDER BY nombre ASC`
    );

    // Lista de Vehículos Activos (Para el selector de la HU3)
    const [vehiculos] = await db.query(
      `SELECT id_vehiculo, id_cliente, marca, modelo, patente FROM vehiculos WHERE activo = 1`
    );

    res.json({
      tareasAsignadas: tareasAsignadasRow.total || 0,
      enTrabajo: enTrabajoRow.total || 0,
      completadasHoy: completadasHoyRow.total || 0,
      clientes,
      vehiculos,
    });

  } catch (error) {
    console.error("Error getMecanicoDashboard:", error);
    res.status(500).json({ message: "Error al obtener datos del dashboard mecánico" });
  }
};

// ─────────────────────────────────────────
// 2. HU3 - CREAR ORDEN DE SERVICIO (ALTA)
// ─────────────────────────────────────────
export const crearOrdenServicio = async (req, res) => {
  try {
    const { id_vehiculo, descripcion_problema, descripcion_reparacion, estado } = req.body;
    const creado_por = req.user?.id; // ID extraído del token del mecánico

    // Criterios de Aceptación: Validaciones obligatorias
    if (!id_vehiculo || !descripcion_problema) {
      return res.status(400).json({ 
        success: false, 
        message: "Por favor, seleccione un vehículo y detalle el problema." 
      });
    }

    // Insertar la nueva orden siguiendo tu modelo relacional
    // Nota: Si usás columnas de texto como 'descripcion_problema', se agregan acá. 
    // Si tu esquema maneja un id_servicio por defecto, podés setearlo en NULL inicialmente.
    await db.query(
      `INSERT INTO ordenes_servicio 
        (id_vehiculo, creado_por, estado, fecha_ingreso, activo) 
       VALUES (?, ?, ?, NOW(), 1)`,
      [id_vehiculo, creado_por, estado || "pendiente"]
    );

    // Criterio de Aceptación: Muestra mensaje de confirmación
    res.status(201).json({
      success: true,
      message: "¡Orden de servicio creada con éxito!",
    });

  } catch (error) {
    console.error("Error al crear orden de servicio (HU3):", error);
    res.status(500).json({ success: false, message: "Error interno del servidor al dar de alta la orden" });
  }
};