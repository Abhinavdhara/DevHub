// assets/js/global-search.js
import { apiFetch } from "./api.js";

const overlay = document.getElementById("search-overlay");
const input = document.getElementById("search-input");
const results = document.getElementById("search-results");
const closeBtn = document.getElementById("close-search");
const searchBar = document.getElementById("global-search");

// 🟣 Filter buttons (All, Accounts, Projects, Discussions)
let currentType = "all";
const filterButtons = document.querySelectorAll("#search-filters .tab-btn");

filterButtons?.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) =>
      b.classList.remove("bg-indigo-600", "text-white")
    );
    btn.classList.add("bg-indigo-600", "text-white");
    currentType = btn.dataset.type;

    // re-run the search immediately if there's text
    if (input.value.trim()) input.dispatchEvent(new Event("input"));
  });
});

// 🟢 Open overlay when focusing search bar
searchBar?.addEventListener("focus", () => {
  overlay.classList.remove("hidden");
  input.focus();
});

// 🟢 Close overlay
closeBtn?.addEventListener("click", () => {
  overlay.classList.add("hidden");
  input.value = "";
  results.innerHTML = "";
});

// 🟢 Handle typing inside overlay input
input?.addEventListener("input", async (e) => {
  const query = e.target.value.trim();
  if (!query) {
    results.innerHTML = "";
    return;
  }

  try {
    // Add cache-buster to avoid browser 304 caching
    const { data, res } = await apiFetch(
      `/search?query=${encodeURIComponent(query)}&type=${currentType}&_=${Date.now()}`
    );

    // 🟣 Debug: log API response
    console.log("🔍 Search API response:", data);
    console.log("🧾 HTTP Status:", res.status);

    if (!data?.items || data.items.length === 0) {
      results.innerHTML = `<p class="text-sm text-zinc-500 dark:text-zinc-400 p-3">No results found</p>`;
      return;
    }

    // Render results
    results.innerHTML = data.items
      .map(
        (item) => `
        <div 
          class="search-result p-3 rounded-lg border dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition cursor-pointer"
          data-kind="${item.kind}"
          data-id="${item.id}"
        >
          <h4 class="font-medium">${item.username || item.title || "Unknown"}</h4>
          <p class="text-sm text-zinc-500">${item.description || item.email || ""}</p>
        </div>
      `
      )
      .join("");

    // Add click handlers for results
    document.querySelectorAll(".search-result").forEach((el) => {
      el.addEventListener("click", () => {
        const kind = el.dataset.kind;
        const id = el.dataset.id;

        if (kind === "account") {
          window.location.href = `developer-profile.html?id=${id}`;
        } else if (kind === "project") {
          window.location.href = `project-details.html?id=${id}`;
        } else if (kind === "discussion") {
          window.location.href = `discussion.html?id=${id}`;
        }
      });
    });
  } catch (err) {
    console.error("❌ Search error (frontend):", err);
    results.innerHTML = `<p class="text-sm text-red-500 p-3">Error fetching results</p>`;
  }
});

// 🟢 Handle pressing Enter on the navbar search bar
searchBar?.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    overlay.classList.remove("hidden");
    input.value = searchBar.value;
    input.dispatchEvent(new Event("input")); // Trigger search immediately
    input.focus();
  }
});
