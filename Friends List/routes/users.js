const express = require('express');
const bcrypt = require('bcrypt');
const routes = express.Router();


users = [
    {   
        id: 1,
        firstName: "John",
        lastName: "wick",
        email:"johnwick@gamil.com",
        password: "lol",
        DOB:"22-01-1990",
    },
    {
        id: 2,
        firstName: "John",
        lastName: "smith",
        email:"johnsmith@gamil.com",
        password: 'hashedPassword',
        DOB:"21-07-1983",
    },
    {   
        id: 3,
        firstName: "Joyal",
        lastName: "white",
        email:"joyalwhite@gamil.com",
        password: "loopl",
        DOB:"21-03-1989",
    },
];


// GET request: Retrieve all users
routes.get("/", (req, res) => {
    try {
        // Send only necessary user data, excluding passwords
        const safeUsers = users.map(({ password, ...user }) => user);
        res.json({ users: safeUsers });
    } catch (error) {
        console.error("Error fetching users:", error);
        res.status(500).json({ message: "Internal server error" });
    }
});

// GET by specific ID request: Retrieve a single user with email ID
routes.get("/:email",(req,res)=>{
    try {
        const email = req.params.email;
        const user = users.find(user => user.email === email);
        
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Remove password before sending
        const { password, ...safeUser } = user;
        res.json({ filtered_users: [safeUser] });
    } catch (error) {
        console.error("Error fetching user:", error);
        res.status(500).json({ message: "Internal server error" });
    }

});


// POST request: Create a new user
routes.post("/",  async (req,res)=>{
    try {
        const { firstName, lastName, email, password, dob } = req.body;

        // Quick validation
        if (!firstName || !lastName || !email || !password || !dob) {
            return res.status(400).json({ message: "All fields are required" });
        }

        // Check for existing user - optimized with find
        if (users.find(user => user.email === email)) {
            return res.status(400).json({ message: "User with this email already exists" });
        }

        // const hashedPassword = await bcrypt.hash(password, 10);
        const hashedPassword = password;

        const newUser = {
            id: users.length + 1,
            firstName,
            lastName,
            email,
            password: hashedPassword,
            DOB: dob
        };

        users.push(newUser);
        
        // Return user without password
        const { password: _, ...safeUser } = newUser;
        res.status(201).json({ message: "User created successfully", user: safeUser });
    } catch (error) {
        console.error("Error creating user:", error);
        res.status(500).json({ message: "Failed to create user" });
    }
});



// PUT request: Update the details of a user by email ID
routes.put("/:email", async (req, res) => {
    try {
        const email = req.params.email;
        const { firstName, lastName, dob, password } = req.body;

        const userIndex = users.findIndex(user => user.email === email);
        if (userIndex === -1) {
            return res.status(404).json({ message: "User not found" });
        }

        // Update only provided fields
        const updatedUser = { ...users[userIndex] };
        if (firstName) updatedUser.firstName = firstName;
        if (lastName) updatedUser.lastName = lastName;
        if (dob) updatedUser.DOB = dob;
        if (password) {
            updatedUser.password = await bcrypt.hash(password, 10);
        }

        users[userIndex] = updatedUser;

        // Return user without password
        const { password: _, ...safeUser } = updatedUser;
        res.json({ message: "User updated successfully", user: safeUser });
    } catch (error) {
        console.error("Error updating user:", error);
        res.status(500).json({ message: "Failed to update user" });
    }
});

// DELETE request: Delete a user by email ID
routes.delete("/:email", (req, res) => {
    try {
        const email = req.params.email;
        const initialLength = users.length;
        users = users.filter(user => user.email !== email);

        if (users.length < initialLength) {
            res.json({ message: `User with the email ${email} deleted.` });
        } else {
            res.status(404).json({ message: "User not found" });
        }
    } catch (error) {
        console.error("Error deleting user:", error);
        res.status(500).json({ message: "Failed to delete user" });
    }
});

module.exports = {routes, users};
