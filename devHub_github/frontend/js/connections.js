import { apiFetch } from "./api.js";

const tabs = document.querySelectorAll(".tab-btn");
const content = document.getElementById("tab-content");

function renderUserCard(user, actionsHTML = "") {
  return `
    <div class="connection-card">
      <div class="user-info">
        <img src="${user.avatarUrl || "https://i.pravatar.cc/100"}" alt="${user.username}">
        <div class="user-details">
          <h3>@${user.username}</h3>
          <p>${user.name || ""}</p>
        </div>
      </div>
      <div class="actions">${actionsHTML}</div>
    </div>`;
}

async function loadConnections() {
  const { data } = await apiFetch("/connections");
  content.innerHTML = data.items.length
    ? data.items.map(u => renderUserCard(u,
        `<button class='btn btn-msg'>Message</button>
         <button class='btn btn-remove'>Remove</button>`
      )).join("")
    : "<p class='text-center text-zinc-500'>No connections yet.</p>";
}

async function loadReceived() {
  const { data } = await apiFetch("/connections/requests?type=received");
  content.innerHTML = data.items.length
    ? data.items.map(r => renderUserCard(r.from,
        `<button class='btn btn-accept' data-id='${r._id}'>Accept</button>
         <button class='btn btn-reject' data-id='${r._id}'>Reject</button>`
      )).join("")
    : "<p class='text-center text-zinc-500'>No pending requests.</p>";
}

async function loadSent() {
  const { data } = await apiFetch("/connections/requests?type=sent");
  content.innerHTML = data.items.length
    ? data.items.map(r => renderUserCard(r.to,
        `<button class='btn btn-remove'>Pending</button>`
      )).join("")
    : "<p class='text-center text-zinc-500'>No sent requests.</p>";
}

async function handleAction(e) {
  const btn = e.target.closest("button");
  if (!btn) return;
  const id = btn.dataset.id;

  if (btn.classList.contains("btn-accept")) {
    await apiFetch(`/connections/requests/${id}/accept`, { method: "PATCH" });
    loadReceived();
  } else if (btn.classList.contains("btn-reject")) {
    await apiFetch(`/connections/requests/${id}/reject`, { method: "PATCH" });
    loadReceived();
  }
}

document.addEventListener("click", handleAction);

tabs.forEach(btn => {
  btn.addEventListener("click", () => {
    tabs.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    const type = btn.dataset.tab;
    if (type === "connections") loadConnections();
    if (type === "received") loadReceived();
    if (type === "sent") loadSent();
  });
});

loadConnections();
