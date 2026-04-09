import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const VehicleMaintenanceRecord = sequelize.define('VehicleMaintenanceRecord', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  vehicleId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  maintenanceRecordId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  workPerformed: {
    type: DataTypes.STRING,
    allowNull: false
  },
  cost: {
    type: DataTypes.FLOAT,
    allowNull: true
  }
}, {
  tableName: 'vehicle_maintenance_records',
  timestamps: false
});

export default VehicleMaintenanceRecord;