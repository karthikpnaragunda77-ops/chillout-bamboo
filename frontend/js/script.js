// ============================================================
// CHILLOUT BAMBOO - MENU + BOOKING JAVASCRIPT
// ============================================================


// ============================================================
// MENU ITEMS
// ============================================================

const menuItems = {

    Indian: [
        {
            name: "Paneer Butter Masala",
            desc: "Creamy tomato gravy with soft paneer.",
            price: "₹240",
            img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQwRO9423culvRaDaBBr4Rf0SOpclL3L0s94fC8C-_X5g&s=10"
        },
        {
            name: "Veg Biryani",
            desc: "Fragrant basmati rice with aromatic spices.",
            price: "₹220",
            img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQF_EV-qh4Pu13muRkx4ElZUeOKOb7DLA3HNpUfLreGtA&s=10"
        },
        {
            name: "Masala Dosa",
            desc: "Crispy dosa served with chutney and sambar.",
            price: "₹130",
            img: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=900&q=80"
        },
        {
            name: "Butter Naan",
            desc: "Soft tandoor-baked naan finished with butter.",
            price: "₹70",
            img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS38a2uH-H2Zp9u9TtvqNzC9F6bEoypkbYeAhm1G9Lp7Q&s=10"
        },
        {
            name: "Veg Thali",
            desc: "A wholesome Indian meal with seasonal sides.",
            price: "₹260",
            img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQeRvQ-lDmiS8uEhOsCMNu2pA2r3wfCKiTQIyOJZ-yKOg&s=10"
        },
        {
            name: "Gobi Manchurian",
            desc: "Crispy cauliflower tossed in Indo-Chinese sauce.",
            price: "₹190",
            img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS0_4WIgLuz31MUu3dS5XmgybwODmdVP3nt3wFJUIAnyw&s=10"
        }
    ],

    Italian: [
        {
            name: "Margherita Pizza",
            desc: "Tomato, mozzarella and basil.",
            price: "₹280",
            img: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=80"
        },
        {
            name: "Penne Arrabbiata",
            desc: "Penne in a spicy tomato and garlic sauce.",
            price: "₹250",
            img: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=80"
        },
        {
            name: "Creamy Alfredo Pasta",
            desc: "Pasta with a rich creamy parmesan sauce.",
            price: "₹290",
            img: "https://images.unsplash.com/photo-1555949258-eb67b1ef0ceb?auto=format&fit=crop&w=900&q=80"
        }
    ],

    Continental: [
        {
            name: "Veg Burger",
            desc: "Grilled vegetable patty with fresh toppings.",
            price: "₹220",
            img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80"
        },
        {
            name: "French Fries",
            desc: "Crispy golden fries with seasoning.",
            price: "₹130",
            img: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=900&q=80"
        },
        {
            name: "Grilled Sandwich",
            desc: "Toasted sandwich with vegetables and cheese.",
            price: "₹180",
            img: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=900&q=80"
        }
    ]
};


// ============================================================
// RENDER MENU
// ============================================================

function renderMenu(category) {

    const grid = document.getElementById("menuGrid");

    if (!grid) {
        return;
    }

    const items = menuItems[category] || [];

    grid.innerHTML = items
        .map(item => {

            return `
                <article class="food-card">

                    <img
                        src="${item.img}"
                        alt="${item.name}"
                        loading="lazy"
                    >

                    <div class="food-card-body">

                        <h3>${item.name}</h3>

                        <p>${item.desc}</p>

                        <div class="price">
                            ${item.price}
                        </div>

                    </div>

                </article>
            `;

        })
        .join("");
}


// ============================================================
// SET MINIMUM BOOKING DATE
// ============================================================

function setMinimumBookingDate() {

    const dateInput =
        document.querySelector('input[name="booking_date"]');

    if (!dateInput) {
        return;
    }

    const today = new Date();

    const year = today.getFullYear();

    const month = String(
        today.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        today.getDate()
    ).padStart(2, "0");

    dateInput.min =
        `${year}-${month}-${day}`;
}


// ============================================================
// BOOKING FORM
// ============================================================

function setupBookingForm() {

    const form =
        document.getElementById("bookingForm");

    if (!form) {
        return;
    }

    const message =
        document.getElementById("bookingMsg");

    const submitButton =
        form.querySelector(
            'button[type="submit"]'
        );


    form.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();


            // --------------------------------------------
            // HTML VALIDATION
            // --------------------------------------------

            if (!form.checkValidity()) {

                form.reportValidity();

                return;
            }


            // --------------------------------------------
            // GET FORM VALUES
            // --------------------------------------------

            const formData =
                new FormData(form);

            const bookingData = {

                customer_name:
                    formData.get("customer_name").trim(),

                phone:
                    formData.get("phone").trim(),

                email:
                    formData.get("email").trim(),

                guests:
                    formData.get("guests").trim(),

                booking_date:
                    formData.get("booking_date").trim(),

                booking_time:
                    formData.get("booking_time").trim(),

                special_request:
                    formData.get("special_request").trim()
            };


            // --------------------------------------------
            // CLEAR OLD MESSAGE
            // --------------------------------------------

            message.textContent = "";

            message.style.color = "";


            // --------------------------------------------
            // DISABLE BUTTON
            // --------------------------------------------

            submitButton.disabled = true;

            submitButton.textContent =
                "Confirming...";


            try {

                // ----------------------------------------
                // SEND DATA TO FLASK
                // ----------------------------------------

                const response =
                    await fetch(
                        "/api/bookings",
                        {
                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body:
                                JSON.stringify(
                                    bookingData
                                )
                        }
                    );


                // ----------------------------------------
                // READ SERVER RESPONSE
                // ----------------------------------------

                let data;

                try {

                    data =
                        await response.json();

                } catch (jsonError) {

                    throw new Error(
                        "Server returned an invalid response."
                    );
                }


                // ----------------------------------------
                // SERVER ERROR
                // ----------------------------------------

                if (!response.ok) {

                    throw new Error(
                        data.error ||
                        "Unable to create reservation."
                    );
                }


                // ----------------------------------------
                // SUCCESS
                // ----------------------------------------

                message.textContent =
                    `Reservation confirmed. Booking #${data.booking_id}.`;

                message.style.color =
                    "#27633e";


                // ----------------------------------------
                // RESET FORM
                // ----------------------------------------

                form.reset();


                // Restore minimum date after reset
                setMinimumBookingDate();


            } catch (error) {

                console.error(
                    "Booking error:",
                    error
                );


                message.textContent =
                    error.message ||
                    "Server error. Please try again.";


                message.style.color =
                    "#a33a2b";


            } finally {

                // ----------------------------------------
                // ENABLE BUTTON AGAIN
                // ----------------------------------------

                submitButton.disabled = false;

                submitButton.textContent =
                    "Confirm Reservation";
            }

        }
    );
}


// ============================================================
// MENU TAB BUTTONS
// ============================================================

function setupMenuTabs() {

    const buttons =
        document.querySelectorAll(
            ".menu-tabs button"
        );

    if (!buttons.length) {
        return;
    }


    // --------------------------------------------
    // INITIAL ACTIVE CATEGORY
    // --------------------------------------------

    const activeButton =
        document.querySelector(
            ".menu-tabs button.active"
        );

    if (activeButton) {

        renderMenu(
            activeButton.dataset.category
        );

    } else {

        renderMenu(
            buttons[0].dataset.category
        );

        buttons[0].classList.add("active");
    }


    // --------------------------------------------
    // TAB CLICK
    // --------------------------------------------

    buttons.forEach(button => {

        button.addEventListener(
            "click",
            function () {

                buttons.forEach(btn => {

                    btn.classList.remove(
                        "active"
                    );

                });


                button.classList.add(
                    "active"
                );


                renderMenu(
                    button.dataset.category
                );

            }
        );

    });
}


// ============================================================
// PAGE LOAD
// ============================================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        setupMenuTabs();

        setMinimumBookingDate();

        setupBookingForm();

    }
);