# Customer Lead Management System Backend

Production-ready SaaS backend for a Customer Lead Management System built with Node.js, Express, and MySQL.

## Technology Stack

- **Runtime**: Node.js (LTS)
- **Framework**: Express.js
- **Database**: MySQL (InnoDB)
- **Driver**: mysql2
- **Authentication**: JWT & bcrypt
- **Validation**: express-validator
- **Security**: Helmet, Rate Limiting

## Prerequisites

- Node.js installed
- MySQL Server running
- Database created (e.g., `client_ms_db`)

## Setup Instructions

1.  **Clone the repository** (if applicable) or navigate to the project directory.

2.  **Install Dependencies**:

    ```bash
    npm install
    ```

3.  **Environment Configuration**:
    Copy the example environment file and update it with your credentials:

    ```bash
    cp .env.example .env
    ```

    Update `.env` with your DB details and correct JWT secret.

4.  **Database Upgrade**:
    Run the setup script to create tables:

    ```bash
    node src/config/setupDb.js
    ```

    _Ensure your MySQL server is running and the credentials in `.env` are correct before running this._

5.  **Start the Server**:
    - Development:
      ```bash
      npm run dev
      ```
    - Production:
      ```bash
      npm start
      ```

## Project Structure

```
src/
 ├── config/        # DB connection and setup
 ├── middleware/    # Auth, Validation, Error handling
 ├── routes/        # API Routes
 ├── controllers/   # Request logic
 ├── services/      # Business logic (integrated in controllers for this scope)
 ├── utils/         # Helper classes (AppError, catchAsync)
 ├── app.js         # Express app setup
 └── server.js      # Entry point
```

## API Endpoints

### Authentication

- `POST /api/auth/signup` - Create Organization and Admin
- `POST /api/auth/login` - Login to get JWT

### Contacts (Protected)

- `POST /api/contacts` - Create Contact
- `GET /api/contacts` - List Contacts
- `PATCH /api/contacts/:id` - Update Contact
- `DELETE /api/contacts/:id` - Soft Delete Contact

### Leads (Protected)

- `POST /api/leads` - Create Lead from Contact
- `GET /api/leads` - List Leads (filters: status, assigned_to)
- `PATCH /api/leads/:id` - Update Lead (status, assignment)

### Call History (Protected)

- `POST /api/calls` - Log call activity
- `GET /api/calls/lead/:leadId` - Get call history for a lead

## Postman Collection

Import `postman_collection.json` into Postman to test the APIs.
