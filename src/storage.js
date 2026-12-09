const NAMA_DB = "fanmeet-maze";
const STORE = "artists";

function bukaDb() {
  return new Promise((selesai, gagal) => {
    const req = indexedDB.open(NAMA_DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "id" });
    req.onsuccess = () => selesai(req.result);
    req.onerror = () => gagal(req.error);
  });
}

export async function simpanSemua(daftar) {
  const db = await bukaDb();
  const tx = db.transaction(STORE, "readwrite");
  const store = tx.objectStore(STORE);
  store.clear();                    // timpa dengan daftar terbaru
  daftar.forEach((rec) => store.put(rec));
  return new Promise((selesai, gagal) => {
    tx.oncomplete = selesai;
    tx.onerror = () => gagal(tx.error);
  });
}

export async function muatSemua() {
  const db = await bukaDb();
  return new Promise((selesai, gagal) => {
    const req = db.transaction(STORE).objectStore(STORE).getAll();
    req.onsuccess = () => selesai(req.result);
    req.onerror = () => gagal(req.error);
  });
}