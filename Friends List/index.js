const express = require('express');
const bcrypt = require('bcrypt');
const {routes, users} = require('./routes/users.js');
const jwt = require('jsonwebtoken');
const session = require('express-session');
const cors = require('cors');

const app = express();
const PORT = 5000;
const corsOptions ={
    origin: ['http://127.0.0.1:5500', 'http://localhost:5500'],
    credentials: true,  // Allow credentials
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'], // Allowed methods
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'] // Allowed headers
 }

// Initialize session middleware with options
app.use(cors(corsOptions));
// app.use(bodyParser.json());
app.use(express.json());

// Then session middleware
app.use(session({ 
    secret: "qEas5ns3gxl41G", 
    resave: false, 
    saveUninitialized: true,
    name: 'authorization',
    cookie: {
        secure: false, // set to true if using https
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 3600000,
        path: '/'
    }
}));



// Login endpoint
app.post("/login",async (req, res) => {
    const { email, password } = req.body.user;
    if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
    }

    try {
        // Find the user in the 'users' array (from users.js)
        const user = users?.find(u => u.email === email); // Access the users array from routes
        // console.log(user)

        if (!user) {
            return res.status(401).json({ message: "Invalid credentials - User not found" });
        }

        // const passwordMatch = await bcrypt.compare(password, user.password);

        // if (user.password !== password) {
        //     return res.status(401).json({ message: "Invalid credentials - Password incorrect" });
        // }

        const accessToken = jwt.sign(
            { data: { email: user.email, id: user.id } }, 
            'access', 
            { expiresIn: '1h' }
        );
        req.session.authorization = { accessToken };
        console.log(req.session.authorization)
  
        res.status(200).json({ 
            message: "Login Successful",
        });
       
        } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ message: "Login failed" });
    }
});

// Middleware for user authentication
app.use("/user", (req, res, next) => {
    // next()
// Check if user is authenticated
    console.log(req.session.authorization)
    if (req.session.authorization) {
        const token = req.session.authorization.accessToken;
        try {
            const decoded = jwt.verify(token, "access");
            req.user = decoded.data;
            next();
        } catch (err) {
            console.error("Token verification error:", err);
            return res.status(403).json({ message: "User not authenticated - Invalid token" });
        }
    } else {
        return res.status(401).json({ message: "User not logged in" });
    }
});

// User routes
app.use("/user", routes);

// Start server
app.listen(PORT, () => console.log("Server is running at port " + PORT));
