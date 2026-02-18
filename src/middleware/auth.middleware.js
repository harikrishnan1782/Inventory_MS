module.exports = {
    // --------------------------------------------------------
    // Ensure the user is logged in
    // --------------------------------------------------------
    isAuthenticated: (req, res, next) => {
        // Check if the session exists and has a user object attached
        if (req.session && req.session.user) {
            return next(); // User is authenticated, proceed to the requested route
        }
        
        // If not logged in, flash an error message and redirect to the login page
        req.flash('error_msg', 'Please log in to view that resource.');
        res.redirect('/auth/login');
    },

    // --------------------------------------------------------
    // Ensure the user has Admin privileges
    // --------------------------------------------------------
    isAdmin: (req, res, next) => {
        // First ensure they are logged in, then check if their role is 'admin'
        if (req.session && req.session.user && req.session.user.role === 'admin') {
            return next(); // User is an admin, proceed
        }
        
        // If logged in but NOT an admin (e.g., 'staff'), deny access
        req.flash('error_msg', 'Access denied. This action requires Admin privileges.');
        res.redirect('/'); // Redirect back to the dashboard safely
    }
};