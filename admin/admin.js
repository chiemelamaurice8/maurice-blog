const loginForm =
    document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener(
        "submit",
        async (event) => {

            event.preventDefault();

            const username =
                document.getElementById(
                    "username"
                ).value;

            const password =
                document.getElementById(
                    "password"
                ).value;

            const response =
                await fetch(
                    "/api/login",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body: JSON.stringify({
                            username,
                            password
                        })
                    }
                );

            if (response.ok) {

                window.location =
                    "/admin/dashboard.html";

            } else {

                document.getElementById(
                    "message"
                ).textContent =
                    "Invalid username or password.";

            }

        }
    );

}


async function loadSettings() {

    const response =
        await fetch("/api/settings");

    const settings =
        await response.json();

    if (
        document.getElementById(
            "site_name"
        )
    ) {

        document.getElementById(
            "site_name"
        ).value =
            settings.site_name;

        document.getElementById(
            "logo"
        ).value =
            settings.logo;

        document.getElementById(
            "primary_color"
        ).value =
            settings.primary_color;

        document.getElementById(
            "background_color"
        ).value =
            settings.background_color;

    }

}


async function loadPosts() {

    const response =
        await fetch("/api/posts");

    const posts =
        await response.json();

    const container =
        document.getElementById("posts");

    if (!container) return;

    container.innerHTML = "";

    posts.forEach(post => {

        const div =
            document.createElement("div");

        div.className =
            "post";

        div.innerHTML = `

            <h3>
                ${post.title}
            </h3>

            <p>
                ${post.content}
            </p>

            <button
                onclick="deletePost(${post.id})"
            >
                Delete
            </button>

        `;

        container.appendChild(div);

    });

}


const settingsForm =
    document.getElementById(
        "settingsForm"
    );

if (settingsForm) {

    loadSettings();

    settingsForm.addEventListener(
        "submit",
        async event => {

            event.preventDefault();

            await fetch(
                "/api/settings",
                {
                    method: "PUT",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({

                        site_name:
                            document.getElementById(
                                "site_name"
                            ).value,

                        logo:
                            document.getElementById(
                                "logo"
                            ).value,

                        primary_color:
                            document.getElementById(
                                "primary_color"
                            ).value,

                        background_color:
                            document.getElementById(
                                "background_color"
                            ).value

                    })

                }
            );

            alert(
                "Settings saved!"
            );

        }
    );

}


const postForm =
    document.getElementById(
        "postForm"
    );

if (postForm) {

    loadPosts();

    postForm.addEventListener(
        "submit",
        async event => {

            event.preventDefault();

            await fetch(
                "/api/posts",
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({

                        title:
                            document.getElementById(
                                "title"
                            ).value,

                        content:
                            document.getElementById(
                                "content"
                            ).value,

                        image:
                            document.getElementById(
                                "image"
                            ).value

                    })

                }
            );

            postForm.reset();

            loadPosts();

        }
    );

}


async function deletePost(id) {

    if (
        !confirm(
            "Delete this post?"
        )
    ) return;

    await fetch(
        `/api/posts/${id}`,
        {
            method: "DELETE"
        }
    );

    loadPosts();

}


const logout =
    document.getElementById(
        "logout"
    );

if (logout) {

    logout.addEventListener(
        "click",
        async () => {

            await fetch(
                "/api/logout",
                {
                    method: "POST"
                }
            );

            window.location =
                "/admin";

        }
    );

}


const changePasswordForm =
    document.getElementById(
        "changePasswordForm"
    );

if (changePasswordForm) {

    changePasswordForm.addEventListener(
        "submit",
        async event => {

            event.preventDefault();

            const currentPassword =
                document.getElementById(
                    "currentPassword"
                ).value;

            const newPassword =
                document.getElementById(
                    "newPassword"
                ).value;

            const confirmPassword =
                document.getElementById(
                    "confirmPassword"
                ).value;

            const message =
                document.getElementById(
                    "passwordMessage"
                );

            if (newPassword !== confirmPassword) {

                message.textContent =
                    "New passwords do not match.";

                return;

            }

            if (newPassword.length < 8) {

                message.textContent =
                    "Password must be at least 8 characters.";

                return;

            }

            try {

                const response =
                    await fetch(
                        "/api/change-password",
                        {
                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body: JSON.stringify({

                                currentPassword,

                                newPassword,

                                confirmPassword

                            })

                        }
                    );

                const data =
                    await response.json();

                if (!response.ok) {

                    message.textContent =
                        data.error ||
                        "Password change failed.";

                    return;

                }

                message.textContent =
                    "Password changed successfully. Redirecting to login...";

                setTimeout(
                    () => {

                        window.location =
                            "/admin";

                    },
                    2000
                );

            } catch (error) {

                message.textContent =
                    "Unable to connect to the server.";

            }

        }
    );

}
