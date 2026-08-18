import os
import re
from datetime import date, datetime

from flask import Flask, jsonify, request, send_from_directory
from dotenv import load_dotenv
import pymysql


# =========================================================
# PATH CONFIGURATION
# =========================================================

BASE_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..")
)

FRONTEND_DIR = os.path.join(BASE_DIR, "frontend")


# =========================================================
# LOAD .ENV
# =========================================================

load_dotenv(
    os.path.join(BASE_DIR, ".env")
)


# =========================================================
# FLASK CONFIGURATION
# =========================================================

app = Flask(
    __name__,
    static_folder=FRONTEND_DIR,
    static_url_path=""
)

app.config["SECRET_KEY"] = os.getenv(
    "SECRET_KEY",
    "change-this-secret-key"
)


# =========================================================
# DATABASE CONNECTION
# =========================================================

def get_connection():

    return pymysql.connect(
        host=os.getenv(
            "DB_HOST",
            "localhost"
        ),

        port=int(
            os.getenv(
                "DB_PORT",
                "3306"
            )
        ),

        user=os.getenv(
            "DB_USER",
            "root"
        ),

        password=os.getenv(
            "DB_PASSWORD",
            ""
        ),

        database=os.getenv(
            "DB_NAME",
            "chillout_bamboo"
        ),

        cursorclass=pymysql.cursors.DictCursor,

        autocommit=True
    )


# =========================================================
# INITIALIZE DATABASE
# =========================================================

def init_db():

    conn = get_connection()

    try:

        with conn.cursor() as cur:

            cur.execute("""
                CREATE TABLE IF NOT EXISTS bookings(

                    id INT AUTO_INCREMENT PRIMARY KEY,

                    customer_name VARCHAR(100) NOT NULL,

                    phone VARCHAR(20) NOT NULL,

                    email VARCHAR(150),

                    guests VARCHAR(10) NOT NULL,

                    booking_date DATE NOT NULL,

                    booking_time TIME NOT NULL,

                    special_request VARCHAR(500),

                    status ENUM(
                        'confirmed',
                        'cancelled'
                    ) NOT NULL DEFAULT 'confirmed',

                    created_at TIMESTAMP
                        DEFAULT CURRENT_TIMESTAMP

                ) ENGINE=InnoDB;
            """)

    finally:

        conn.close()


# =========================================================
# VALIDATE BOOKING
# =========================================================

def validate_booking(data):

    required_fields = [
        "customer_name",
        "phone",
        "guests",
        "booking_date",
        "booking_time"
    ]

    # -----------------------------------------------------
    # CHECK REQUIRED FIELDS
    # -----------------------------------------------------

    for field in required_fields:

        if not str(
            data.get(field, "")
        ).strip():

            return (
                f"{field.replace('_', ' ').title()} "
                "is required."
            )


    # -----------------------------------------------------
    # GET VALUES
    # -----------------------------------------------------

    name = str(
        data["customer_name"]
    ).strip()

    phone = str(
        data["phone"]
    ).strip()

    email = str(
        data.get("email", "")
    ).strip()

    guests = str(
        data["guests"]
    ).strip()


    # =====================================================
    # DATE AND TIME
    # =====================================================

    try:

        booking_date = datetime.strptime(
            str(
                data["booking_date"]
            ).strip(),

            "%Y-%m-%d"
        ).date()


        datetime.strptime(
            str(
                data["booking_time"]
            ).strip(),

            "%H:%M"
        )

    except ValueError:

        return "Invalid date or time."


    # -----------------------------------------------------
    # PREVENT PAST BOOKINGS
    # -----------------------------------------------------

    if booking_date < date.today():

        return "Booking date cannot be in the past."


    # =====================================================
    # NAME VALIDATION
    # =====================================================

    if len(name) > 100:

        return "Name is too long."


    # =====================================================
    # PHONE VALIDATION
    # =====================================================

    if not re.fullmatch(
        r"[0-9+()\-\s]{7,20}",
        phone
    ):

        return "Enter a valid phone number."


    # =====================================================
    # EMAIL VALIDATION
    # =====================================================

    if email:

        if len(email) > 150:

            return "Email is too long."


        if not re.fullmatch(
            r"[^@\s]+@[^@\s]+\.[^@\s]+",
            email
        ):

            return "Enter a valid email address."


    # =====================================================
    # GUEST VALIDATION
    # =====================================================

    if guests not in {
        "1",
        "2",
        "3",
        "4",
        "5",
        "6"
    }:

        return "Invalid guest count."


    # =====================================================
    # VALIDATION SUCCESS
    # =====================================================

    return None


# =========================================================
# FRONTEND HOME
# =========================================================

@app.get("/")
def home():

    return send_from_directory(
        FRONTEND_DIR,
        "index.html"
    )


# =========================================================
# FRONTEND FILES
# =========================================================

@app.get("/<path:path>")
def frontend_files(path):

    full_path = os.path.join(
        FRONTEND_DIR,
        path
    )

    if os.path.isfile(full_path):

        return send_from_directory(
            FRONTEND_DIR,
            path
        )

    return send_from_directory(
        FRONTEND_DIR,
        "index.html"
    )


# =========================================================
# HEALTH CHECK
# =========================================================

@app.get("/api/health")
def health():

    try:

        conn = get_connection()

        conn.close()

        return jsonify({

            "status": "ok",

            "database": "connected"

        })


    except Exception:

        app.logger.exception(
            "Database health check failed"
        )

        return jsonify({

            "status": "error",

            "database": "not connected"

        }), 503


# =========================================================
# CREATE BOOKING
# =========================================================

@app.post("/api/bookings")
def create_booking():

    data = request.get_json(
        silent=True
    ) or {}


    # =====================================================
    # VALIDATE BOOKING
    # =====================================================

    error = validate_booking(
        data
    )

    if error:

        return jsonify({

            "error": error

        }), 400


    conn = None


    try:

        # =================================================
        # CONNECT TO MYSQL
        # =================================================

        conn = get_connection()


        # =================================================
        # SAVE BOOKING TO MYSQL
        # =================================================

        with conn.cursor() as cur:

            cur.execute("""

                INSERT INTO bookings

                (
                    customer_name,
                    phone,
                    email,
                    guests,
                    booking_date,
                    booking_time,
                    special_request
                )

                VALUES

                (
                    %s,
                    %s,
                    %s,
                    %s,
                    %s,
                    %s,
                    %s
                )

            """, (

                data[
                    "customer_name"
                ].strip(),

                data[
                    "phone"
                ].strip(),

                data.get(
                    "email",
                    ""
                ).strip() or None,

                data[
                    "guests"
                ].strip(),

                data[
                    "booking_date"
                ].strip(),

                data[
                    "booking_time"
                ].strip(),

                data.get(
                    "special_request",
                    ""
                ).strip()[:500] or None

            ))


            # ---------------------------------------------
            # GET NEW BOOKING ID
            # ---------------------------------------------

            booking_id = cur.lastrowid


        # =================================================
        # SUCCESS
        # =================================================
        #
        # IMPORTANT:
        # NO EMAIL IS SENT HERE.
        #
        # Booking is ONLY stored in MySQL.
        # =================================================

        return jsonify({

            "message":
                "Booking saved successfully.",

            "booking_id":
                booking_id,

            "email_sent":
                False

        }), 201


    # =====================================================
    # MYSQL ERROR
    # =====================================================

    except pymysql.MySQLError as error:

        app.logger.exception(
            "Database error"
        )

        return jsonify({

            "error":
                "Database error. "
                "Check MySQL configuration and try again."

        }), 500


    # =====================================================
    # OTHER ERROR
    # =====================================================

    except Exception as error:

        app.logger.exception(
            "Booking error"
        )

        return jsonify({

            "error":
                f"Booking could not be saved: {str(error)}"

        }), 500


    # =====================================================
    # CLOSE DATABASE CONNECTION
    # =====================================================

    finally:

        if conn:

            conn.close()


# =========================================================
# RUN SERVER
# =========================================================
if __name__ == "__main__":
    try:
        init_db()
        print("Database initialized successfully.")
    except Exception as exc:
        print("Database initialization failed:", exc)

    app.run(
        host="0.0.0.0",
        port=int(os.getenv("PORT", 5000)),
        debug=False
    )