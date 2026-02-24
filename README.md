# Surya Industries Management System

A full-stack web application designed for Surya Industries to manage stock, job work, and manufacturing processes efficiently.

## 🚀 Features

- **Stock Management**: Track sales, view inventory, and add new stock.
- **Job Work Management**: Monitor ongoing job work operations and maintain a comprehensive history.
- **Manufacturing Dashboard**: Visualize and track manufacturing metrics and data.
- **Interactive UI**: Responsive and animated user interface using Framer Motion and Recharts.

## 🛠️ Tech Stack

**Frontend:**
- React 19
- Vite
- React Router DOM
- Tailwind CSS / Custom CSS
- Framer Motion (Animations)
- Recharts (Data Visualization)
- Lucide React (Icons)
- Axios (API Calls)

**Backend:**
- Node.js
- Express.js
- SQLite3 (Database)
- CORS & Body-Parser

## 📁 Project Structure

```text
SURYA APP/
├── client/          # React frontend application
├── server/          # Node.js + Express backend API
└── sequence/        # Project diagrams/sequences
```

## ⚙️ Setup & Installation

Follow these steps to run the application locally.

### Prerequisites
- [Node.js](https://nodejs.org/) installed on your machine.

### 1. Server Setup (Backend API)

Open a terminal and navigate to the `server` directory:

```bash
cd server
npm install
node index.js
```
The server will start running at `http://localhost:5000`.

### 2. Client Setup (Frontend UI)

Open a new terminal and navigate to the `client` directory:

```bash
cd client
npm install
npm run dev
```
The Vite development server will start (usually at `http://localhost:5173`). Open this URL in your browser to view the application.

## 📝 Usage Flow

1. **Dashboard**: Navigate to `/` to view the comprehensive landing page.
2. **Stock Operations**: Add stock variants via `/stock/add` and track sales at `/stock/sales`.
3. **Job Work Flow**: Use Job Work Management `/jobwork/management` to create/edit jobs, and history `/jobwork/history` to review completed jobs.
4. **Manufacturing**: Operations can be monitored at `/manufacturing`.
