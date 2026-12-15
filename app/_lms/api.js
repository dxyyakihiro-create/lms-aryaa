// Pembantu fetch ke API LMS. Kalau sesi habis (401), otomatis kembali ke halaman login.
export async function api(path, method = "GET", data) {
  const res = await fetch("/api/lms/" + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: data !== undefined ? JSON.stringify(data) : undefined,
    credentials: "same-origin",
  });
  let j = null;
  try { j = await res.json(); } catch {}
  if (res.status === 401 && typeof window !== "undefined") window.location.href = "/login";
  if (!res.ok) throw new Error(j?.error || `Terjadi error (${res.status}).`);
  return j;
}
