# Exercise 10 - Relational Databases

## Task 1 - PostgreSQL setup and vehicle app initialization
A vehicle application was created using Express, Sequelize, and PostgreSQL.  
The PostgreSQL database was hosted on Render.  
The application was connected to the cloud database using Sequelize, and the models were synchronized successfully.

results
![screenshot](./screenshots/Task%201.png)

## Task 2 - User model implementation
A `User` model was added with the following fields:
- `id`
- `username`
- `name`

Routes were implemented for:
- creating users with `POST /api/users`
- listing users with `GET /api/users`

Both routes were tested successfully.

Results
![screenshot](./screenshots/Task%202.png)

## Task 3 - One-to-many relationship
A one-to-many relationship was created between users and vehicles:
- one user can own many vehicles
- each vehicle belongs to one user

A `userId` field was added to the `Vehicle` model.  
The vehicle creation process was updated so that each vehicle is linked to its owner.  
Vehicle queries were also updated to include user information.

Results
![screenshot](./screenshots/Task%203.png)

## Task 4 - Many-to-many relationship
A many-to-many relationship was created between vehicles and maintenance records using a junction table.

Models added:
- `MaintenanceRecord`
- `VehicleMaintenanceRecord`

Relationships were defined so that:
- one vehicle can have many maintenance records
- one maintenance record can be linked to many vehicles

The junction table stores extra information:
- `workPerformed`
- `cost`

Routes implemented:
- `POST /api/maintenance` → create maintenance record
- `POST /api/maintenance/:maintenanceId/vehicles/:vehicleId` → assign vehicle to maintenance record
- `GET /api/maintenance/vehicles/:vehicleId/history` → get vehicle maintenance history

All routes were tested successfully.

Results
![screenshot](./screenshots/Task%204.png)

## Technologies used
- Node.js
- Express
- Sequelize
- PostgreSQL
- Render

## Result
The application successfully demonstrates one-to-many and many-to-many relationships in PostgreSQL using Sequelize.

## 🤖 AI Assistance

AI assistance was used at an estimated level of **20%**.

It was used for:

* Guidance on setting up PostgreSQL and Sequelize
* Understanding database relationships (one-to-many and many-to-many)
* Debugging connection issues and API routes
* General troubleshooting during development

All implementation, testing, and integration were completed by the student.
