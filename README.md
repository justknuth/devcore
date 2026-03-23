# DevCore

DevCore is a modern web application featuring a React/Vite frontend and a Django/Ninja backend. 

## Project Architecture
- **`/api`**: The backend. Powered by Django, Django Ninja (REST API), and SQLite.
- **`/frontend`**: The frontend. Powered by React 19, Vite, TailwindCSS v4, and Framer Motion.

---

## Prerequisites
Before you begin the conquest, ensure you have the following installed:
- [Python 3.10+](https://www.python.org/downloads/)
- [Node.js 18+](https://nodejs.org/) (which includes `npm`)

---

## 🗡️ Backend Setup (Django)

1. **Navigate to the backend directory:**
   `cd api`

2. **Create and activate a virtual environment:**
   Keeps your Python dependencies isolated and clean.
   - **Windows:** `python -m venv venv` then `venv\Scripts\activate`
   - **macOS/Linux:** `python3 -m venv venv` then `source venv/bin/activate`

3. **Install the required weapons (dependencies):**
   `pip install django django-ninja django-cors-headers`

4. **Initialize the Database:**
   Forge your models into the SQLite database.
   `python manage.py makemigrations`
   `python manage.py migrate`

5. **Create an Admin Commander (Superuser):**
   `python manage.py createsuperuser`

6. **Start the Backend Server:**
   `python manage.py runserver`
   *(The API will now be running at http://localhost:8000/api/)*

---

## Frontend Setup (React / Vite)

Open a **new terminal window** (keep the backend server running).

1. **Navigate to the frontend directory:**
   `cd frontend`

2. **Install Node dependencies:**
   `npm install`

3. **Launch the Frontend Server:**
   `npm run dev`
   *(The frontend will now be running at http://localhost:3000/)*