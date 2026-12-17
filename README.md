# To-Do List Application

A full-stack To-Do List application developed using React, Node.js, Express.js, and MongoDB. The application allows users to register, log in, and manage their personal tasks through a responsive web interface.

## Features

- User registration and login using JWT authentication.
- Protected routes for authenticated users.
- Create, view, update, and delete tasks.
- Mark tasks as completed or pending.
- Store task information in MongoDB.
- User-specific task management.
- Input validation and error handling.

## Technologies Used

**Frontend:** React, Vite, JavaScript, CSS

**Backend:** Node.js, Express.js

**Database:** MongoDB Atlas, Mongoose

**Authentication:** JSON Web Token (JWT), bcryptjs

**API Testing:** Postman

## Project Structure

```text
todo-list-api-sudikshya/
├── config/
├── middleware/
├── models/
├── postman/
├── routes/
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
├── server.js
├── package.json
├── .env.example
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/SudikshyaKarki/todo-list-api-sudikshya.git
cd todo-list-api-sudikshya
```

### 2. Install Backend Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root project directory and add:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
```

Replace the example values with your own MongoDB connection string and a strong JWT secret.

### 4. Initialize the Database

Create a MongoDB database using MongoDB Atlas or a local MongoDB installation. Add the database connection string to the `MONGO_URI` variable in your `.env` file.

Mongoose connects to MongoDB when the backend server starts. The application creates the required collections when data is first stored.

### 5. Start the Backend Server

For development:

```bash
npm run dev
```

The backend runs at:

`http://localhost:5000`

### 6. Install Frontend Dependencies

Open a separate terminal and navigate to the frontend directory:

```bash
cd frontend
npm install
```

### 7. Start the Frontend

```bash
npm run dev
```

Open the local URL displayed in the terminal, usually:

`http://localhost:5173`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/signup` | Register a new user |
| POST | `/api/auth/login` | Log in |
| GET | `/api/tasks` | Retrieve user tasks |
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks/:id` | Retrieve a specific task |
| PATCH | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

Task endpoints require a valid JWT Bearer token.

## Security Notes

- Never upload your actual `.env` file to GitHub.
- Keep your MongoDB credentials and JWT secret private.
- Use a strong, unique JWT secret.
- Authenticated API requests must include a valid Bearer token.

## Author

**Sudikshya Karki**

Model Institute of Technology