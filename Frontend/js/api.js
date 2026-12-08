// Stage 2: API communication functions will be added here.
// Stage 1 intentionally keeps the original localStorage implementation in app.js.
const API = "/api";

async function errorText(r) {
    const t = await r.text();
    try {
        const j = JSON.parse(t);
        if (j.errors) return Object.values(j.errors).flat()[0];
        if (j.title) return j.title;
    } catch (e) { }
    return t || "Request failed (" + r.status + ")";
}

async function req(path, opts = {}) {
    let r;
    try {
        r = await fetch(API + path, { headers: { "Content-Type": "application/json" }, ...opts });
    } catch (e) {
        throw new Error("Cannot reach the server. Is the backend running?");
    }
    if (!r.ok) throw new Error(await errorText(r));
    return r.status === 204 ? null : r.json();
}

const api = {
    listProducts: () => req("/products"),
    createProduct: p => req("/products", { method: "POST", body: JSON.stringify(p) }),
    updateProduct: (id, p) => req("/products/" + id, { method: "PUT", body: JSON.stringify(p) }),
    deleteProduct: id => req("/products/" + id, { method: "DELETE" }),
    addMovement: (id, m) => req("/products/" + id + "/movements", { method: "POST", body: JSON.stringify(m) })
};