import {
  MaintenanceRecord,
  Vehicle,
  VehicleMaintenanceRecord
} from '../models/index.js';

export const createMaintenanceRecord = async (req, res) => {
  try {
    const record = await MaintenanceRecord.create(req.body);

    res.status(201).json({ success: true, data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const assignVehicleToMaintenance = async (req, res) => {
  try {
    const { maintenanceId, vehicleId } = req.params;
    const { workPerformed, cost } = req.body;

    const maintenance = await MaintenanceRecord.findByPk(maintenanceId);
    if (!maintenance) {
      return res.status(404).json({
        success: false,
        message: 'Maintenance record not found'
      });
    }

    const vehicle = await Vehicle.findByPk(vehicleId);
    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: 'Vehicle not found'
      });
    }

    await VehicleMaintenanceRecord.create({
      vehicleId,
      maintenanceRecordId: maintenanceId,
      workPerformed,
      cost
    });

    res.status(201).json({
      success: true,
      msg: 'Vehicle assigned to maintenance record successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getVehicleMaintenanceHistory = async (req, res) => {
  try {
    const { vehicleId } = req.params;

    const vehicle = await Vehicle.findByPk(vehicleId, {
      include: [
        {
          model: MaintenanceRecord,
          through: {
            attributes: ['workPerformed', 'cost']
          }
        }
      ]
    });

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: 'Vehicle not found'
      });
    }

    res.status(200).json({ success: true, data: vehicle });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};