const app = require('./app');
require('dotenv').config();

// Define the port, falling back to 3000 if not specified in .env
const PORT = process.env.PORT || 3000;

// Start the server
const server = app.listen(PORT, () => {
    console.log(`🚀 Server is running in ${process.env.NODE_ENV || 'development'} mode.`);
    console.log(`🌐 Access the application at: http://localhost:${PORT}`);
});

// Handle unhandled promise rejections (e.g., database connection failure after initial start)
process.on('unhandledRejection', (err, promise) => {
    console.error(`❌ Error: ${err.message}`);
    // Close server & exit process
    server.close(() => process.exit(1));
});