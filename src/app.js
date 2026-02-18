const express = require('express');
const path = require('path');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);
const flash = require('connect-flash');
const expressLayouts = require('express-ejs-layouts'); // <-- Added require here
const dbPool = require('./config/db');

require('dotenv').config();

const app = express();

// 1. Session Store Setup (Saving sessions in MySQL)
const sessionStore = new MySQLStore({
    clearExpired: true,
    checkExpirationInterval: 900000, // Check every 15 minutes
    expiration: 86400000 // Sessions expire after 1 day
}, dbPool);

// 2. Body Parser & Static Files Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// 3. View Engine Setup (EJS) & Layouts
app.use(expressLayouts); // <-- Added layout middleware
app.set('layout', 'layouts/main'); // <-- Tells Express to use our main.ejs file
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// 4. Session Configuration
app.use(session({
    key: 'inventory_session',
    secret: process.env.SESSION_SECRET || 'super_secret_fallback',
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24 // 1 day limit
    }
}));

// 5. Flash Messaging Middleware
app.use(flash());

// 6. Global Variables for Views
// This makes flash messages and user session data available in every EJS file automatically
app.use((req, res, next) => {
    res.locals.success_msg = req.flash('success_msg');
    res.locals.error_msg = req.flash('error_msg');
    res.locals.error = req.flash('error');
    res.locals.user = req.session.user || null;
    next();
});

// 7. Route Imports
const authRoutes = require('./routes/auth.routes');
const itemRoutes = require('./routes/item.routes');
const salesRoutes = require('./routes/sales.routes');
const reportRoutes = require('./routes/report.routes');
const dashboardRoutes = require('./routes/dashboard.routes');

// 8. Mount Routes
app.use('/auth', authRoutes);
app.use('/items', itemRoutes);
app.use('/sales', salesRoutes);
app.use('/reports', reportRoutes);
app.use('/', dashboardRoutes);

// 9. 404 Error Handler
app.use((req, res) => {
    res.status(404).send('Page Not Found'); // You can replace this with a dedicated 404 EJS page later
});

module.exports = app;