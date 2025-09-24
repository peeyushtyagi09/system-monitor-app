# System Monitor Backend

This directory contains the Node.js backend server for the System Monitor application. It acts as the data engine, responsible for collecting real-time system metrics, persisting historical data, and serving it all through a local REST API for the frontend to consume.

## Table of Contents

- [Overview](#overview)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [How It Works](#how-it-works)
- [API Endpoints](#api-endpoints)
- [Data Models (Mongoose Schemas)](#data-models-mongoose-schemas)
- [Setup and Installation](#setup-and-installation)

## Overview

The backend has three primary responsibilities:

1.  **Data Collection**: It uses native Node.js modules and libraries (like `systeminformation`) to periodically poll the operating system for performance data, including CPU load, memory usage, disk activity, and more.
2.  **Data Persistence**: It connects to a MongoDB database using Mongoose. It stores snapshots of system metrics over time, allowing the application to display historical performance charts.
3.  **API Server**: It runs an Express.js server that exposes several REST endpoints. The React frontend fetches data from these endpoints to display real-time and historical information to the user.

## Technology Stack

- **Runtime**: Node.js
- **Framework**: Express.js *(assumed)*
- **Database**: MongoDB
- **ODM**: Mongoose for data modeling and database interaction.
- **System Information**: A library like systeminformation to gather hardware/software data.

## Project Structure

The backend code is organized to separate concerns, making it easier to maintain and extend.

```
backend/
├── node_modules/
├── src/
│   ├── models/         # Mongoose schema definitions (e.g., cpuHistory.js)
│   ├── routes/         # API route handlers (e.g., info.js)
│   ├── services/       # Business logic for data collection and processing
│   └── server.js       # Express server initialization and main entry point
├── .env                # Environment variables (MONGO_URI, PORT)
└── package.json
```

## How It Works

1.  The `server.js` file initializes the Express application and establishes a connection to the MongoDB database using Mongoose.
2.  It sets up a recurring task (e.g., using `setInterval`) that calls functions in the `services/` directory every second.
3.  These service functions gather fresh system data (CPU, Memory, etc.).
4.  The collected data is then saved to the corresponding MongoDB collections (e.g., `cpu_metrics`, `memory_metrics`) to build up a history.
5.  The Express routes defined in `routes/` are set up to handle incoming GET requests from the frontend.
6.  When a request hits an endpoint (e.g., `/api/info`), the corresponding route handler fetches the latest live data and/or historical data from the database and returns it as a JSON response.

## API Endpoints

The server exposes the following endpoints, which are consumed by the React frontend.

**Base URL**: `/api`

| Method | Endpoint                    | Description                                                              |
| :----- | :-------------------------- | :----------------------------------------------------------------------- |
| `GET`  | `/info`                     | Fetches a single, comprehensive snapshot of the latest system metrics.   |
| `GET`  | `/info/cpu/history`         | Retrieves a collection of recent CPU usage records for charting.         |
| `GET`  | `/info/memory/history`      | Retrieves a collection of recent memory usage records for charting.      |
| `GET`  | `/info/disk/history`        | Retrieves a collection of recent disk I/O records for charting.          |
| `GET`  | `/info/network/history`     | Retrieves a collection of recent network activity records for charting.  |
| `GET`  | `/info/battery/history`     | Retrieves a collection of recent battery status records for charting.    |

*(Note: The above endpoints are inferred from the `frontend/src/App.jsx` file. Please verify and update them to match your actual implementation.)*

### Sample Response for `GET /info`

```json
{
  "info": {
    "cpu": { "cpuLoad": 15.5, "temperature": 55 },
    "memory": { "used": 8192, "total": 16384 },
    "disk": { "io": 1204, "write": 500 },
    "network": { "rx_sec": 1024, "tx_sec": 512 },
    "battery": { "percent": 85, "charging": true },
    "system": { "os": "Windows 10", "uptime": 3600 },
    "processes": [ { "pid": 123, "name": "Code.exe", "cpu": 5.2, "mem": 256 } ]
  }
}
```

## Data Models (Mongoose Schemas)

To store historical data, Mongoose schemas are defined. Below is an example of what a schema for CPU metrics might look like.

#### `src/models/cpuHistory.js` (Example)

```javascript
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const CPUHistorySchema = new Schema({
  timestamp: {
    type: Date,
    default: Date.now,
    index: true // Index for faster time-based queries
  },
  cpuLoad: {
    type: Number,
    required: true
  },
  temperature: {
    type: Number
  }
  // You could add per-core stats here as well
});

// To keep the collection size manageable, a TTL index can be used
// to automatically delete documents older than a certain period (e.g., 1 day).
CPUHistorySchema.index({ timestamp: 1 }, { expireAfterSeconds: 86400 });

module.exports = mongoose.model('CPUHistory', CPUHistorySchema);
```

## Setup and Installation

1.  **Navigate to the backend directory:**
    ```sh
    cd path/to/system-monitor-app/backend
    ```

2.  **Install dependencies:**
    ```sh
    npm install
    ```

3.  **Create an environment file:**
    Create a `.env` file in the `backend` directory and add your MongoDB connection string and a port for the server.
    ```
    # backend/.env
    MONGO_URI=mongodb://127.0.0.1:27017/system-monitor
    PORT=4000
    ```

4.  **Run the server:**
    ```sh
    npm start
    ```

The backend server should now be running on the specified port (e.g., `http://localhost:4000`).


# System Monitor - Electron Main Process

This directory contains the core Electron application code. This is the "shell" or "container" that transforms your web-based frontend into a native desktop application. It manages the application window, handles interactions with the operating system, and provides a secure bridge for communication between the web UI and Node.js.

## Table of Contents

- [Overview](#overview)
- [Core Responsibilities](#core-responsibilities)
- [Technology Stack](#technology-stack)
- [Project Structure Explained](#project-structure-explained)
- [The Boot Process: How It Works](#the-boot-process-how-it-works)
- [Inter-Process Communication (IPC): The Secure Bridge](#inter-process-communication-ipc-the-secure-bridge)
- [Setup and Running](#setup-and-running)

## Overview

The Electron process serves as the foundational layer of the desktop application. Unlike the `frontend` (which runs in a browser-like environment) or the `backend` (which is a standard Node.js server), the Electron main process has special privileges. It can access native OS APIs, allowing it to create windows, define menus, show notifications, and manage the application's lifecycle.

Its primary job is to create a `BrowserWindow` and load the React frontend into it.

## Core Responsibilities

1.  **Window Management**: Creates and configures the main application window, setting its size, title, icon, and behavior.
2.  **Frontend Loading**: Loads the React application. In a development environment, it points to the Vite dev server (e.g., `http://localhost:5173`). In a production build, it loads the static `index.html` file from the build output.
3.  **Native OS Integration**: Manages native desktop features. A key example in this project is displaying system notifications for high CPU load or temperature alerts, as triggered by the frontend.
4.  **Application Lifecycle**: Handles application-level events, such as what happens when the app is launched (`ready`), when all windows are closed (`window-all-closed`), or when the app is activated (`activate`).
5.  **Security**: Implements a secure bridge (`preload.js`) to expose specific, trusted Node.js/Electron functions to the frontend (renderer process) without compromising the security of the user's system.

## Technology Stack

- **Framework**: Electron
- **Runtime**: Node.js (for the main process)

## Project Structure Explained

The structure is minimal but the roles of the files are distinct and critical.

```
electron/
├── node_modules/
├── main.js           # The heart of the Electron app. The main process entry point.
├── preload.js        # The secure bridge between the main process and the frontend.
└── package.json
```

- **`main.js`**: This is the first file that runs when you start the Electron application. It has full Node.js API access and is the only place where you can interact with Electron's main process modules (like `app`, `BrowserWindow`, `ipcMain`, and `Notification`).
- **`preload.js`**: This script runs in a privileged context before the web page (your React app) is loaded into the `BrowserWindow`. It has access to both the `window` object of the web page and a limited set of Node.js APIs. Its primary purpose is to use the `contextBridge` to securely expose functions to your frontend.

## The Boot Process: How It Works

Understanding the startup sequence is key to understanding Electron.

1.  When you run `npm start` in this directory, the command `electron .` is executed.
2.  Electron starts and immediately runs the `main.js` script.
3.  `main.js` listens for the `app.whenReady()` promise to resolve. This ensures Electron has finished its initialization.
4.  Inside `whenReady()`, a new `BrowserWindow` is created. A critical part of this creation is the `webPreferences` object, which specifies the path to our `preload.js` script.
5.  The `preload.js` script is executed. It attaches an object (e.g., `electronAPI`) to the global `window` object of the renderer process. This object contains the functions we want to expose, like `notify`.
6.  The `BrowserWindow` instance is then instructed to load the frontend URL via `win.loadURL(...)`.
7.  The React application from the `frontend` directory loads and runs. It can now safely call `window.electronAPI.notify(...)` because the preload script has already exposed it.

## Inter-Process Communication (IPC): The Secure Bridge

Electron has two types of processes: one **main** process and one or more **renderer** processes (your `BrowserWindow` content). For security reasons, the renderer process cannot directly access Node.js APIs. Communication must happen through a secure channel called Inter-Process Communication (IPC).

The `preload.js` script is the modern, secure way to set up this channel.

Here is how the notification feature works across the three key files:

#### 1. `electron/main.js` (Listens for the event)

This file listens for a message from the frontend on the `'notify'` channel and uses Electron's `Notification` module to show an OS-level notification.

```javascript
// In main.js
const { app, BrowserWindow, ipcMain, Notification } = require('electron');

ipcMain.on('notify', (event, { title, body, icon }) => {
  new Notification({ title, body, icon }).show();
});

// ... rest of the window creation code
```

#### 2. `electron/preload.js` (Exposes the function)

This script creates the `window.electronAPI` and defines the `notify` function that the frontend will call. This function sends the data to the main process over the `'notify'` channel.

```javascript
// In preload.js
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  notify: (notification) => ipcRenderer.send('notify', notification)
});
```

#### 3. `frontend/src/App.jsx` (Calls the function)

The React component can now call this function as if it were a regular browser API.

```javascript
// In App.jsx
if (window.electronAPI?.notify) {
  window.electronAPI.notify({
    title: "⚠️ System Warning",
    body: "CPU load is critically high!",
  });
}
```

This one-way communication (`renderer` -> `main`) is perfect for triggering native actions like notifications.

## Setup and Running

1.  **Navigate to the electron directory:**
    ```sh
    cd path/to/system-monitor-app/electron
    ```

2.  **Install dependencies:**
    ```sh
    npm install
    ```

3.  **Run the application:**
    To run the Electron app in development, you must first have the `backend` and `frontend` servers running in separate terminals. Once they are active, run:
    ```sh
    npm start
    ```

This will launch the desktop window, which will then load the content from the Vite development server.



# System Monitor - Frontend (UI)

This directory contains the React-based frontend for the System Monitor application. This is the User Interface (UI) that the user sees and interacts with. It's responsible for visualizing all the data collected by the `backend` and is displayed within the `electron` desktop window.

## Table of Contents

- Overview
- Core Responsibilities
- Technology Stack
- Project Structure Explained
- State Management and Data Flow
- Key Features Implemented
- Setup and Development

## Overview

Built as a modern Single-Page Application (SPA) using React and Vite, the frontend provides a dynamic and responsive dashboard for system metrics. It communicates with the local `backend` server via a REST API to fetch both real-time and historical data, which it then renders using a series of specialized React components.

## Core Responsibilities

1.  **Data Visualization**: Its primary role is to present complex system data in an understandable format using components for charts, gauges, and tables.
2.  **API Communication**: It continuously fetches data from the `backend`'s API endpoints (e.g., `/api/info`, `/api/info/cpu/history`) to ensure the display is always up-to-date.
3.  **User Interaction**: It provides a tab-based navigation system, allowing the user to switch between different views like CPU, Memory, Processes, etc.
4.  **Native Integration**: It communicates with the Electron main process via the `preload.js` bridge (`window.electronAPI`) to trigger native OS functionality, such as displaying desktop notifications for system alerts (e.g., high CPU load).
5.  **State Management**: It manages the application's state, including the latest system info, historical data for charts, and UI state like the currently active tab.

## Technology Stack

| Category             | Technology                                                                                                  | Role                                                              |
| -------------------- | ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| **UI Library**       | React                                                                               | Core library for building the component-based user interface.     |
| **Build Tool**       | Vite                                                                                 | Provides a fast development server and optimized production builds. |
| **State Management**   | React Hooks (`useState`, `useEffect`) & Redux Toolkit | Manages local component state and global application state.       |
| **Data Fetching**    | Axios (or a similar client, via `api.js`)                                        | Makes HTTP requests to the backend's REST API.                    |
| **AI Integration**   | @copilotkit/react-ui                                                          | Provides an in-app AI chat assistant feature.                     |
| **Styling**            | *e.g., Tailwind CSS, CSS Modules*                                                                           | *(Inferred from classNames like `bg-gray-950`, `text-center`)*    |
| **Data Visualization** | *e.g., Victory, D3.js, Chart.js*                                                                            | *(A charting library is used by components like `CPU.jsx`)*       |

## Project Structure Explained

The `src` directory is the heart of the application, organized to separate concerns.

```
frontend/
├── public/               # Static assets (icons, etc.)
├── src/
│   ├── api/
│   │   └── api.js        # Axios/API client configuration, base URL for the backend.
│   ├── app/              # Redux Toolkit setup (store, slices).
│   ├── components/       # Reusable UI components (e.g., charts, tables, tabs).
│   │   ├── CPU.jsx
│   │   ├── Memory.jsx
│   │   ├── Disk.jsx
│   │   ├── Network.jsx
│   │   ├── Battery.jsx
│   │   ├── System.jsx
│   │   ├── Systemaction.jsx
│   │   └── Processes.jsx
│   ├── App.jsx           # Main application component, layout, and routing logic.
│   └── main.jsx          # The entry point of the React application.
├── .eslintrc.cjs
├── index.html
├── package.json
└── vite.config.js
```

- **`src/api/api.js`**: This file likely configures an Axios instance, setting the `baseURL` to the backend's address (e.g., `http://localhost:4000`). This allows components to make requests like `api.get('/info')` without repeating the full URL.
- **`src/components/*.jsx`**: Each file here is a major feature view. For example, `CPU.jsx` receives CPU data as props and is responsible for rendering the CPU load chart and temperature gauges.
- **`src/App.jsx`**: This is the top-level component. It orchestrates the entire application by:
    - Managing the main layout (sidebar and content area).
    - Handling the state for the active tab.
    - Fetching all system and historical data in a `useEffect` hook.
    - Passing the relevant data down to the active component (e.g., passing `sysInfo.cpu` to the `<CPU />` component).
    - Implementing the alert logic for sending notifications.
- **`src/main.jsx`**: This file renders the `<App />` component into the DOM. It's also where the Redux `<Provider>` would wrap the application if Redux is used for global state.

## State Management and Data Flow

The application follows a clear, top-down data flow pattern.

1.  **Fetch**: The main `<App>` component's `useEffect` hook triggers two functions: `fetchSysInfo` and `fetchHistory`. These functions use the `api` client to make HTTP requests to the backend.
2.  **State Update**: The data returned from the API is stored in the `<App>` component's state using `useState` hooks (`sysInfo`, `cpuHistory`, `memoryHistory`, etc.).
3.  **Continuous Refresh**: A `setInterval` is set up to re-run the fetching functions every second, ensuring the data is always live.
4.  **Props Drilling**: The `<App>` component determines which tab is active. Based on the `activeTab` state, it renders the corresponding component (e.g., `<CPU />`) and passes only the necessary data down as props (e.g., `cpu={sysInfo?.cpu}`).
5.  **Render**: The child components (`CPU.jsx`, `Memory.jsx`, etc.) receive the data as props and render the UI. They are "presentational" in nature, simply displaying the data they are given.

### Alerting Logic

A unique part of the data flow is the alerting system within `App.jsx`:
- After fetching new data, it checks if certain values (like `info.cpu.cpuLoad`) have crossed a predefined threshold (e.g., 80%).
- If a threshold is crossed and a notification hasn't already been sent for it, it calls `window.electronAPI.notify()`.
- This sends an IPC message to the Electron main process, which then displays a native desktop notification.
- The state for whether a notification has been sent (`notified`) is managed to prevent spamming the user with alerts every second.

## Key Features Implemented

Based on the component structure and logic in `App.jsx`, the frontend supports:

- **Real-time Monitoring**: Live updates for CPU, Memory, Disk, Network, and Battery.
- **Historical Charting**: Visualizes performance over time for all key metrics.
- **System Information Display**: Shows static OS and hardware details.
- **Process Management**: Lists running processes in a table.
- **System Actions**: Provides buttons to trigger system-level actions (e.g., shutdown, restart).
- **Desktop Notifications**: Proactively alerts the user about high resource usage.
- **AI Assistant**: Integrates a "Copilot" popup for user assistance.

## Setup and Development

To run the frontend in a development environment, you need to have the `backend` server running first.

1.  **Navigate to the frontend directory:**
    ```sh
    cd path/to/system-monitor-app/frontend
    ```

2.  **Install dependencies:**
    ```sh
    npm install
    ```

3.  **Run the Vite development server:**
    ```sh
    npm run dev
    ```

This will start the frontend on its development server (typically `http://localhost:5173`). You can then start the `electron` process, which will load this URL in its window.

<!--
[PROMPT_SUGGESTION]How can I use Redux Toolkit to manage the global state instead of `useState` in `App.jsx`?[/PROMPT_SUGGESTION]
[PROMPT_SUGGESTION]Can you show me how to create a reusable Chart component for the history data?[/PROMPT_SUGGESTION]
->