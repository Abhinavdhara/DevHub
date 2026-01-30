// frontend/assets/js/auth.js

const BASE_URL = "http://localhost:8080/api/auth"; // your backend base URL

// ---------------- LOGIN ----------------
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const emailOrUsername = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    try {
      const res = await fetch(`${BASE_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: emailOrUsername, password }),
        credentials: "include", // allows sending cookies
      });

      const data = await res.json();
      if (res.ok) {
        localStorage.setItem("accessToken", data.accessToken);
        alert("Login successful!");
        window.location.href = "index.html"; // redirect after login
      } else {
        alert(data.error?.message || "Login failed");
      }
    } catch (err) {
      console.error(err);
      alert("Server not reachable");
    }
  });
}

// ---------------- SIGNUP ----------------
const signupForm = document.getElementById("signupForm");
if (signupForm) {
  signupForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("name").value.trim();
    const username = document.getElementById("username").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    try {
      const res = await fetch(`${BASE_URL}/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, username, email, password }),
        credentials: "include",
      });

      const data = await res.json();
      if (res.ok) {
        alert("Signup successful! Please log in.");
        window.location.href = "login.html";
      } else {
        alert(data.error?.message || "Signup failed");
      }
    } catch (err) {
      console.error(err);
      alert("Server not reachable");
    }
  });
}
// LOGOUT HANDLER
async function logout() {
  try {
    const res = await fetch("http://localhost:8080/api/auth/logout", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + localStorage.getItem("accessToken"),
      },
      credentials: "include",
    });

    if (res.ok) {
      localStorage.removeItem("accessToken");
      alert("Logged out successfully");
      window.location.href = "login.html";
    } else {
      alert("Logout failed");
    }
  } catch (err) {
    console.error(err);
  }
}
