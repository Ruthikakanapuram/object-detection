export async function classifyImage({ file, category }) {
  const form = new FormData();
  form.append("image", file);
  form.append("category", category);

  const resp = await fetch("http://localhost:8080/api/classify", {
    method: "POST",
    body: form,
  });

  if (!resp.ok) {
    const err = await resp.json().catch(() => ({}));
    throw new Error(err?.error || "Request failed");
  }
  return resp.json();
}
