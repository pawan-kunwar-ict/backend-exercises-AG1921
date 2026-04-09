import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const MaintenanceRecord = sequelize.define('MaintenanceRecord', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  maintenanceDate: {
    type: DataTypes.DATEONLY,
    allowNull: false
  }
}, {
  tableName: 'maintenance_records',
  timestamps: false
});

export default MaintenanceRecord;