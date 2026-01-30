// assets/js/find-developers.js
const BASE_URL = "http://localhost:8080/api";
const token = localStorage.getItem("accessToken");

async function loadDevelopers() {
  const res = await fetch(`${BASE_URL}/users?search=`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();

  const grid = document.querySelector(".dev-grid");
  grid.innerHTML = "";

  data.items.forEach((user) => {
    const card = document.createElement("div");
    card.className = "dev-card";
    card.innerHTML = `
      <img src="${user.avatarUrl || "https://i.pravatar.cc/150"}" alt="User" />
      <h3>@${user.username}</h3>
      <p>${user.name}</p>
      <button class="btn-connect" onclick="sendRequest('${user._id}')">Connect</button>
    `;
    grid.appendChild(card);
  });
}

async function sendRequest(toUserId) {
  const res = await fetch(`${BASE_URL}/connections/requests`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ toUserId }),
  });

  const data = await res.json();
  if (res.ok) {
    alert("Connection request sent!");
  } else {
    alert(data.error?.message || "Request failed");
  }
}

loadDevelopers();
