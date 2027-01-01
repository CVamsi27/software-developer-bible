// The same rule works in the browser and in the Node test runner.
export function openTimes(slots) {
  const times = [];
  for (const slot of slots) {
    if (slot.open) times.push(slot.time);
  }
  return times;
}

export function trace(url) {
  const day = url.searchParams.get("day") ?? "sat";
  if (day !== "sat" && day !== "sun") throw new Error("Choose Saturday or Sunday.");
  return { target: url.pathname + url.search, fragment: url.hash, day };
}

export async function loadDay(url, request = fetch) {
  const { day } = trace(url);
  const response = await request(new URL(day + ".json", url));
  if (!response.ok) throw new Error("Schedule request returned HTTP " + response.status + ".");
  const slots = await response.json();
  if (!Array.isArray(slots) || !slots.every(slot =>
    typeof slot?.time === "string" && typeof slot.open === "boolean"
  )) throw new Error("Invalid schedule.");
  return slots;
}

export async function mountStudio(window, request) {
  const { document, location } = window;
  const byId = id => document.getElementById(id);
  byId("status").textContent = "Loading schedule…";
  const url = new URL(location.href);
  const filter = byId("filter");
  const showHash = () => { byId("fragment").textContent = location.hash || "None"; };
  window.addEventListener("hashchange", showHash);
  showHash();

  try {
    const { day, target } = trace(url);
    byId("target").textContent = target;
    byId("day").value = day;
    byId("times").textContent = day === "sat" ? "Saturday times" : "Sunday times";
    byId("data").textContent = new URL(day + ".json", url).pathname;
    const slots = await loadDay(url, request);
    function render() {
      const items = [];
      for (const slot of slots) {
        if (filter.checked && !slot.open) continue;
        const item = document.createElement("li");
        const time = document.createElement("time");
        time.textContent = slot.time;
        const state = document.createElement("span");
        state.textContent = slot.open ? "Open" : "Booked";
        if (slot.open) state.className = "available";
        item.append(time, state);
        items.push(item);
      }
      byId("slots").replaceChildren(...items);
      byId("status").textContent = openTimes(slots).length + " open · " + items.length + " shown";
    }
    filter.disabled = false;
    filter.addEventListener("change", render);
    render();
  } catch (error) {
    byId("status").textContent = "Schedule unavailable. " + error.message + " Select a day and try again.";
  }
}
