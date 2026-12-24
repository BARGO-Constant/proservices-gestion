# ProServices Gestion

**A web-based management application for handling internal requests, needs, and disbursements within an organization.**

ProServices Gestion is a full-stack web application designed to organize internal management workflows, centralize requests, and facilitate coordination between different departments and users.

The project focuses on improving traceability, simplifying administrative processes, and providing a structured workflow for request validation and financial operations.

## Features

- **Needs management:** Create, submit, and track internal needs and requests.
- **Disbursement management:** Organize and monitor disbursement operations.
- **Role-based workflows:** Support different user roles and responsibilities.
- **Authentication and security:** Password hashing and JWT-based authentication.
- **Centralized management:** Provide a shared interface for managing organizational operations.
- **Real-time communication infrastructure:** Socket.IO integration.
- **Progressive Web App (PWA):** Frontend includes PWA-related assets and configuration.


## Screenshots

The following screenshots showcase the main interfaces and workflows of ProServices Gestion.

### Authentication
![Login page](screenshots/connexion.png)

### Needs Management
![Needs management](screenshots/besoins.png)

![Needs details](screenshots/fiche_besoins.png)

### Disbursement Management
![Disbursement management](screenshots/decaissements.png)

![Disbursement details](screenshots/fiche_decaissements.png)

### User Management
![User management](screenshots/utilisateurs.png)

![User creation](screenshots/creation-utilisateur.png)


## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| ORM | Sequelize |
| Authentication | JSON Web Tokens (JWT), bcrypt |
| Real-time communication | Socket.IO |
| PWA | Web App Manifest, Service Worker |

## Project Structure

```text
proservices-gestion/
│
├── src/
│   ├── api/
│   ├── db/
│   └── ...
│
├── test/
│
├── vite-project/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── pages/
│   │   └── ...
│   ├── package.json
│   └── vite.config.js
│
├── package.json
├── package-lock.json
├── server.js
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/)
- npm
- [PostgreSQL](https://www.postgresql.org/)

### 1. Clone the repository

```bash
git clone https://github.com/BARGO-Constant/proservices-gestion.git
cd proservices-gestion
```

### 2. Install backend dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root.

```env
PORT=5000

DB_USER=your_database_user
DB_PASSWORD=your_database_password

JWT_SECRET=your_secret_key_at_least_32_characters

CLIENT_ORIGINS=http://localhost:5173
```

Configure the remaining database connection settings according to the Sequelize configuration in `src/db/`.

**Important:** Never commit your `.env` file or expose your database credentials or JWT secret.

### 4. Start the backend

```bash
node server.js
```

The backend runs on port `5000` by default.

### 5. Install frontend dependencies

Open another terminal:

```bash
cd vite-project
npm install
```

### 6. Start the frontend

```bash
npm run dev
```

The frontend development server will display its local URL in the terminal.

## Database

The application uses PostgreSQL with Sequelize as its ORM.

Before starting the application, make sure that:

- PostgreSQL is running.
- The database exists.
- The database connection is correctly configured.
- The required environment variables are defined.

## Security

The backend includes:

- Password hashing with bcrypt.
- JWT-based authentication.
- Environment variable validation.
- A minimum 32-character JWT secret requirement.
- Configurable CORS origins.

For production deployment, configure HTTPS, secure environment variables, database permissions, and appropriate access controls.

## Testing

The root project includes a Node.js test script:

```bash
npm test
```

## Project Purpose

ProServices Gestion was developed as a practical software engineering project to address organizational management needs through a centralized web application.

It demonstrates the implementation of a full-stack architecture, database integration, authentication mechanisms, and workflow-oriented application development.

## Author

**Constant BARGO**

Full Stack Developer | Software Engineering

- GitHub: [BARGO-Constant](https://github.com/BARGO-Constant)
- Portfolio: [portfolio-bargo-constant.netlify.app](https://portfolio-bargo-constant.netlify.app/)

## License

This project is distributed under the ISC license, as specified in the root package configuration.
