const API_URL = 'http://localhost:5000';

function showError(message) {
    const alertBox = document.getElementById('alertBox');
    if (alertBox) {
        alertBox.textContent = message;
        alertBox.classList.remove('d-none');
    } else {
        alert(message); // Fallback if alertBox doesn't exist
    }
}

function hideError() {
    const alertBox = document.getElementById('alertBox');
    if (alertBox) {
        alertBox.classList.add('d-none');
    }
}

// Login form handler
document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    if (!email || !password) {
        showError("Email and password are required.");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ user: { email, password } })
        });

        const data = await response.json();

        if (response.ok) {
            window.location.href = 'index.html';
        } else {
            showError(data.message || "Login failed");
        }
    } catch (error) {
        showError('Network error. Please try again.');
    }
});

// Add user function
async function addUser() {
    try {
        // Get form values
        const firstName = document.getElementById('firstName').value.trim();
        const lastName = document.getElementById('lastName').value.trim();
        const email = document.getElementById('email').value.trim();
        const dob = document.getElementById('DOB').value;

        // Validation
        if (!firstName || !lastName || !email || !dob) {
            showError("All fields are required.");
            return;
        }

        const formData = {
            firstName,
            lastName,
            email,
            dob,
            password: "defaultPassword" // You might want to add a password field to your form
        };

        const response = await fetch(`${API_URL}/user`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(formData)
        });

        const data = await response.json();

        if (response.ok) {
            // Close modal
            const modal = bootstrap.Modal.getInstance(document.getElementById('addUserModal'));
            modal.hide();
            
            // Clear form
            document.getElementById('addUserForm').reset();
            
            // Reload users list
            await loadUsers();
            
            // Optionally show success message
            showError("User added successfully");
        } else {
            showError(data.message || "Failed to add user");
        }
    } catch (error) {
        showError('Error adding user: ' + error.message);
    }
}

// Load users function
async function loadUsers() {
    try {
        const response = await fetch(`${API_URL}/user`, {
            credentials: 'include'
        });

        // if (!response.ok) {
        //     if (response.status === 401) {
        //         // window.location.href = 'login.html';
        //         return;
        //     }
        //     throw new Error('Failed to load users');
        // }

        const data = await response.json();
        const users = data.users || [];

        const tbody = document.querySelector('table tbody');
        if (tbody) {
            tbody.innerHTML = users.map(user => `
                <tr>
                    <td>${user.id}</td>
                    <td>${user.firstName} ${user.lastName}</td>
                    <td>${user.email}</td>
                    <td>${user.DOB}</td>
                    <td>
                        <button class="btn btn-sm btn-warning" onclick="editUser('${user.email}')">Edit</button>
                        <button class="btn btn-sm btn-danger" onclick="deleteUser('${user.email}')">Delete</button>
                    </td>
                </tr>
            `).join('');
        }
    } catch (error) {
        showError('Error loading users: ' + error.message);
    }
}

// Edit user function
async function editUser(email) {
    try {
        const response = await fetch(`${API_URL}/user/${email}`, {
            credentials: 'include'
        });
        
        if (!response.ok) {
            throw new Error('Failed to fetch user data');
        }

        const data = await response.json();
        const user = data.filtered_users[0];

        if (!user) {
            throw new Error('User not found');
        }

        // Populate form fields
        document.getElementById('editFirstName').value = user.firstName;
        document.getElementById('editLastName').value = user.lastName;
        document.getElementById('editEmail').value = user.email;
        document.getElementById('editDOB').value = user.DOB;

        // Store email for update operation
        document.getElementById('editUserForm').dataset.userEmail = user.email;

        // Show modal
        const modal = new bootstrap.Modal(document.getElementById('editUserModal'));
        modal.show();
    } catch (error) {
        showError('Error loading user data: ' + error.message);
    }
}

// Update user function
async function updateUser() {
    try {
        const email = document.getElementById('editUserForm').dataset.userEmail;
        const formData = {
            firstName: document.getElementById('editFirstName').value.trim(),
            lastName: document.getElementById('editLastName').value.trim(),
            dob: document.getElementById('editDOB').value
        };

        // Validation
        if (!formData.firstName || !formData.lastName || !formData.dob) {
            showError("All fields are required.");
            return;
        }

        const response = await fetch(`${API_URL}/user/${email}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(formData)
        });

        const data = await response.json();

        if (response.ok) {
            // Close modal
            const modal = bootstrap.Modal.getInstance(document.getElementById('editUserModal'));
            modal.hide();
            
            // Reload users list
            await loadUsers();
        } else {
            showError(data.message || "Failed to update user");
        }
    } catch (error) {
        showError('Error updating user: ' + error.message);
    }
}

// Delete user function
async function deleteUser(email) {
    if (confirm('Are you sure you want to delete this user?')) {
        try {
            const response = await fetch(`${API_URL}/user/${email}`, {
                method: 'DELETE',
                credentials: 'include'
            });

            if (response.ok) {
                await loadUsers();
            } else {
                const data = await response.json();
                showError(data.message || 'Error deleting user');
            }
        } catch (error) {
            showError('Error deleting user: ' + error.message);
        }
    }
}

// Load users on page load if we're on the main page
if (document.querySelector('table')) {
    loadUsers();
}