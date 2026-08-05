document.addEventListener("DOMContentLoaded", function () {

    // Mobile navigation
    const menuToggle =
        document.getElementById("menuToggle");

    const navLinks =
        document.getElementById("navLinks");


    if (menuToggle && navLinks) {

        menuToggle.addEventListener(
            "click",
            function () {

                navLinks.classList.toggle(
                    "active"
                );

            }
        );

    }


    // Dark mode
    const themeToggle =
        document.getElementById(
            "themeToggle"
        );


    if (themeToggle) {

        themeToggle.addEventListener(
            "click",
            function () {

                document.body.classList.toggle(
                    "dark"
                );


                if (
                    document.body.classList.contains(
                        "dark"
                    )
                ) {

                    themeToggle.textContent = "☀️";

                    localStorage.setItem(
                        "theme",
                        "dark"
                    );

                } else {

                    themeToggle.textContent = "🌙";

                    localStorage.setItem(
                        "theme",
                        "light"
                    );

                }

            }
        );


        // Load saved theme
        if (
            localStorage.getItem(
                "theme"
            ) === "dark"
        ) {

            document.body.classList.add(
                "dark"
            );

            themeToggle.textContent = "☀️";

        }

    }


    // Dynamic copyright year
    const year =
        document.getElementById(
            "year"
        );


    if (year) {

        year.textContent =
            new Date().getFullYear();

    }


    // Contact form
    const contactForm =
        document.getElementById(
            "contactForm"
        );


    if (contactForm) {

        contactForm.addEventListener(
            "submit",
            function (event) {

                event.preventDefault();


                const name =
                    document.getElementById(
                        "name"
                    ).value;


                const formMessage =
                    document.getElementById(
                        "formMessage"
                    );


                formMessage.textContent =
                    "Thank you, " +
                    name +
                    "! Your message has been received.";


                contactForm.reset();

            }
        );

    }

});
