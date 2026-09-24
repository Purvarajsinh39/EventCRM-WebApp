# Event CRM Web App

This is a MERN stack application with a React frontend and a Node/Express backend. 

## Live URLs
- **Frontend URL:** https://event-crm-web-app.vercel.app/
- **Backend URL:** https://eventcrm-webapp.onrender.com

## Project Structure
- `Client/`: Contains the React frontend application.
- `Server/`: Contains the Node.js/Express backend API.

---

## How to Run the Project Locally

To run the full stack application, you will need to start both the Server and the Client in separate terminal windows.

### 1. Starting the Backend (Server)

The server is built with Node.js and Express.

Open a terminal and run the following commands:
```bash
# Navigate to the Server directory
cd Server

# Install the necessary dependencies
npm install

# Start the server in development mode (using nodemon)
npm run dev
```

*Note: You may need to create a `.env` file inside the `Server` directory with a `PORT` variable and MongoDB URI depending on your `Db.js` setup.*

### 2. Starting the Frontend (Client)

The frontend is a React application.

Open a **new, separate terminal window** and run the following commands:
```bash
# Navigate to the Client directory
cd Client

# Install the necessary dependencies
npm install

# Start the React application
npm start
```

The frontend will typically open on `http://localhost:3000`, and your backend will run on the port specified in your `.env` file.
