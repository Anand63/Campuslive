# CampusLive 🎓

**CampusLive** is a comprehensive Full-Stack College Fest Management platform built with the MERN stack (MongoDB, Express, React, Node.js). It allows students to discover, register, and participate in campus events natively, while providing administrators with powerful tools to manage events, track registrations, and host live video sessions.

---

## 🚀 Features

### 👤 For Students (Users)
- **Browse Events:** View upcoming, live, and past events with a clean, dynamic UI.
- **Easy Registration:** Register for upcoming events with a single click.
- **Manage Registrations:** View all registered events in your dashboard and cancel registrations if plans change.
- **Join Live Events:** Jump straight into live video conferences for active events using integrated Jitsi Meet.
- **Seamless Authentication:** Secure JWT-based login and signup.

### 👑 For Administrators
- **Complete Event Management:** Create new events specifying Title, Venue, Date, Time, Description, and Max Participants.
- **Event Lifecycle Control:** Start events (switch to "Live") and end events (switch to "Completed").
- **Live Broadcasting:** Host live video conferences directly from the dashboard when an event goes live.
- **Participant Tracking:** View how many users and exactly who is registered for each event.
- **Clean Up:** Delete obsolete or cancelled events from the system safely.

---

## 🛠️ Tech Stack

- **Frontend:** React.js (built with Vite), Tailwind CSS, React Router DOM, Axios, React Hot Toast, React Icons.
- **Video Conferencing:** `@jitsi/react-sdk` (Jitsi Meet integration for seamless, keyless video calls).
- **Backend:** Node.js, Express.js.
- **Database:** MongoDB (using Mongoose ODM).
- **Authentication:** JWT (JSON Web Tokens) and Bcrypt for secure password hashing.

---

## ⚙️ Local Development Setup

To run this project locally, follow these steps:

### 1. Clone the repository
```bash
git clone https://github.com/Anand63/campuslive.git
cd campuslive
```

### 2. Backend Setup
```bash
cd server
npm install
```
Create a `.env` file inside the `server` directory and add the following variables:
```env
MONGO_URI=your_mongodb_connection_string
CLIENT_URL=http://localhost:5173
JWT_SECRET=your_jwt_secret_key
PORT=8000
```
Run the Seed Script to populate the database with default Admin/Users/Events (Optional but recommended):
```bash
npm run seed
```
Start the backend server:
```bash
npm run dev
```

### 3. Frontend Setup
Open a new terminal and navigate to the `client` directory:
```bash
cd client
npm install
```
Create a `.env` file inside the `client` directory:
```env
VITE_API_URL=http://localhost:8000/api
```
Start the frontend development server:
```bash
npm run dev
```

The application will now be running at `http://localhost:5173`.

---

## 🔐 Default Seed Credentials

If you ran `npm run seed`, you can use the following credentials to test the platform:

**Admin Account:**
- **Email:** `admin@campuslive.com`
- **Password:** `Admin@123`

**User Accounts:**
- **Email:** `rahul@gmail.com` / `priya@gmail.com`
- **Password:** `User@123`

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

*Built with ❤️ for better college events.*
