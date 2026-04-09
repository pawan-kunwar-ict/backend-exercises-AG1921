import sequelize from '../config/db.js';
import User from './User.js';
import Vehicle from './Vehicle.js';
import MaintenanceRecord from './MaintenanceRecord.js';
import VehicleMaintenanceRecord from './VehicleMaintenanceRecord.js';

User.hasMany(Vehicle, { foreignKey: 'userId' });
Vehicle.belongsTo(User, { foreignKey: 'userId' });

Vehicle.belongsToMany(MaintenanceRecord, {
  through: VehicleMaintenanceRecord,
  foreignKey: 'vehicleId',
  otherKey: 'maintenanceRecordId'
});

MaintenanceRecord.belongsToMany(Vehicle, {
  through: VehicleMaintenanceRecord,
  foreignKey: 'maintenanceRecordId',
  otherKey: 'vehicleId'
});

export {
  sequelize,
  User,
  Vehicle,
  MaintenanceRecord,
  VehicleMaintenanceRecord
};