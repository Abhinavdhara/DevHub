// assets/js/developer-profile.js
const BASE_URL = "http://localhost:8080/api";
const token = localStorage.getItem("accessToken");
const userId = new URLSearchParams(window.location.search).get("id");

async function loadProfile() {
  const res = await fetch(`${BASE_URL}/users/${userId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();

  document.querySelector(".profile-info h1").textContent = data.name;
  document.querySelector(".profile-info h2").textContent = `@${data.username}`;
  document.querySelector(".profile-info p").textContent = data.email;
}

loadProfile();
