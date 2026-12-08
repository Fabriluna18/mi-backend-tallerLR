import express from "express";
import { 
  getClientes, 
  createCliente, 
  updateCliente, 
  desactivarCliente, 
  reactivarCliente,
  // NUEVOS
  getVehiculosCliente,
  addVehiculoCliente,
  deleteVehiculo
} from "../controllers/clientesController.js";
import verificarToken from "../middleware/authMiddleware.js";

const router = express.Router();

// Rutas existentes
router.get("/clientes", verificarToken, getClientes);
router.post("/clientes", verificarToken, createCliente);
router.put("/clientes/:id", verificarToken, updateCliente);
router.patch("/clientes/:id/desactivar", verificarToken, desactivarCliente);
router.patch("/clientes/:id/reactivar", verificarToken, reactivarCliente);

// NUEVAS RUTAS para múltiples vehículos
router.get("/clientes/:id/vehiculos", verificarToken, getVehiculosCliente);
router.post("/clientes/:id/vehiculos", verificarToken, addVehiculoCliente);
router.delete("/vehiculos/:id", verificarToken, deleteVehiculo);

export default router;