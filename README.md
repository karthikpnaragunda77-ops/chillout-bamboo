# Chillout Bamboo Hampi

Corrected responsive restaurant website with Flask + MySQL table booking.

## Run on Windows

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

Create the database in MySQL Workbench by running `backend/schema.sql`.

Check `.env` and set your MySQL password.

Then from the project root:

```powershell
python backend/app.py
```

Open `http://127.0.0.1:5000/`.

Test the database at `http://127.0.0.1:5000/api/health`.

Important: do not open `booking.html` directly with `file://`; the form posts to the Flask API.

The supplied `.env` contains a database password. Keep `.env` private and do not commit it to Git.

## Logo
The supplied Chillout Bamboo Hampi logo is included as `frontend/assets/logo.png` and is displayed in the website navigation on all pages.
