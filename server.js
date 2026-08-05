const express = require("express");
const session = require("express-session");
const bcrypt = require("bcryptjs");
const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = 8000;

const db = new Database(
    path.join(__dirname, "database", "maurice-blog.db")
);

db.pragma("journal_mode = WAL");

db.exec(`
CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    site_name TEXT DEFAULT 'MAURICE BLOG',
    logo TEXT DEFAULT '',
    primary_color TEXT DEFAULT '#2563eb',
    background_color TEXT DEFAULT '#f4f7fb'
);

CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    image TEXT DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
`);

const adminExists = db
    .prepare("SELECT id FROM admins WHERE username = ?")
    .get("admin");

if (!adminExists) {
    const passwordHash = bcrypt.hashSync("ChangeMe123!", 12);

    db.prepare(`
        INSERT INTO admins (username, password)
        VALUES (?, ?)
    `).run("admin", passwordHash);

    console.log("Default admin created.");
    console.log("Username: admin");
    console.log("Password: ChangeMe123!");
    console.log("IMPORTANT: Change this password immediately.");
}

const settingsExists = db
    .prepare("SELECT id FROM settings WHERE id = 1")
    .get();

if (!settingsExists) {
    db.prepare(`
        INSERT INTO settings
        (id, site_name, logo, primary_color, background_color)
        VALUES (1, 'MAURICE BLOG', '', '#2563eb', '#f4f7fb')
    `).run();
}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
    session({
        secret: "maurice-blog-change-this-secret",
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            sameSite: "lax"
        }
    })
);

app.use(express.static(path.join(__dirname, "public")));

app.use(
    "/admin",
    express.static(path.join(__dirname, "admin"))
);

function requireAdmin(req, res, next) {
    if (!req.session.admin) {
        return res.status(401).json({
            error: "Unauthorized"
        });
    }

    next();
}

app.post("/api/login", (req, res) => {

    const {
        username,
        password
    } = req.body;

    const admin = db
        .prepare(
            "SELECT * FROM admins WHERE username = ?"
        )
        .get(username);

    if (!admin) {
        return res.status(401).json({
            error: "Invalid login"
        });
    }

    const valid = bcrypt.compareSync(
        password,
        admin.password
    );

    if (!valid) {
        return res.status(401).json({
            error: "Invalid login"
        });
    }

    req.session.admin = {
        id: admin.id,
        username: admin.username
    };

    res.json({
        success: true
    });
});

app.post("/api/logout", requireAdmin, (req, res) => {

    req.session.destroy(() => {

        res.json({
            success: true
        });

    });

});

app.post("/api/change-password", requireAdmin, (req, res) => {

    const {
        currentPassword,
        newPassword,
        confirmPassword
    } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
        return res.status(400).json({
            error: "All password fields are required"
        });
    }

    if (newPassword !== confirmPassword) {
        return res.status(400).json({
            error: "New passwords do not match"
        });
    }

    if (newPassword.length < 8) {
        return res.status(400).json({
            error: "New password must be at least 8 characters"
        });
    }

    const admin = db
        .prepare("SELECT * FROM admins WHERE id = ?")
        .get(req.session.admin.id);

    if (!admin) {
        return res.status(401).json({
            error: "Admin account not found"
        });
    }

    const valid = bcrypt.compareSync(
        currentPassword,
        admin.password
    );

    if (!valid) {
        return res.status(401).json({
            error: "Current password is incorrect"
        });
    }

    const passwordHash = bcrypt.hashSync(
        newPassword,
        12
    );

    db.prepare(`
        UPDATE admins
        SET password = ?
        WHERE id = ?
    `).run(
        passwordHash,
        admin.id
    );

    req.session.destroy(() => {

        res.json({
            success: true,
            message: "Password changed successfully. Please log in again."
        });

    });

});

app.get("/api/me", requireAdmin, (req, res) => {

    res.json({
        admin: req.session.admin
    });

});

app.get("/api/settings", (req, res) => {

    const settings = db
        .prepare(
            "SELECT * FROM settings WHERE id = 1"
        )
        .get();

    res.json(settings);

});

app.put(
    "/api/settings",
    requireAdmin,
    (req, res) => {

        const {
            site_name,
            logo,
            primary_color,
            background_color
        } = req.body;

        db.prepare(`
            UPDATE settings
            SET site_name = ?,
                logo = ?,
                primary_color = ?,
                background_color = ?
            WHERE id = 1
        `).run(
            site_name,
            logo,
            primary_color,
            background_color
        );

        res.json({
            success: true
        });

    }
);

app.get("/api/posts", (req, res) => {

    const posts = db
        .prepare(`
            SELECT *
            FROM posts
            ORDER BY created_at DESC
        `)
        .all();

    res.json(posts);

});

app.post(
    "/api/posts",
    requireAdmin,
    (req, res) => {

        const {
            title,
            content,
            image
        } = req.body;

        if (!title || !content) {
            return res.status(400).json({
                error: "Title and content are required"
            });
        }

        const result = db
            .prepare(`
                INSERT INTO posts
                (title, content, image)
                VALUES (?, ?, ?)
            `)
            .run(
                title,
                content,
                image || ""
            );

        res.json({
            success: true,
            id: result.lastInsertRowid
        });

    }
);

app.put(
    "/api/posts/:id",
    requireAdmin,
    (req, res) => {

        const {
            title,
            content,
            image
        } = req.body;

        db.prepare(`
            UPDATE posts
            SET title = ?,
                content = ?,
                image = ?
            WHERE id = ?
        `).run(
            title,
            content,
            image || "",
            req.params.id
        );

        res.json({
            success: true
        });

    }
);

app.delete(
    "/api/posts/:id",
    requireAdmin,
    (req, res) => {

        db.prepare(
            "DELETE FROM posts WHERE id = ?"
        ).run(req.params.id);

        res.json({
            success: true
        });

    }
);

app.get("/admin", (req, res) => {

    res.sendFile(
        path.join(
            __dirname,
            "admin",
            "login.html"
        )
    );

});

app.listen(PORT, "0.0.0.0", () => {

    console.log("");
    console.log("==============================");
    console.log("     MAURICE BLOG SERVER");
    console.log("==============================");
    console.log("");
    console.log(
        `Website: http://127.0.0.1:${PORT}`
    );
    console.log(
        `Admin:   http://127.0.0.1:${PORT}/admin`
    );
    console.log("");
});
