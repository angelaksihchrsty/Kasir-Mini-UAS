const form = document.getElementById("loginForm");
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  const response = await fetch("/api/auth/login", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data)
  });
  const result = await response.json();
  document.getElementById("message").textContent = result.message;
  if (response.ok) location.href = result.user.role === "admin" ? "/admin" : "/cashier";
});
