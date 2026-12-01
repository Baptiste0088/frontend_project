// Keep the checked document when continuing from the editor to the lesson.
export function checkedWordFile(key, file) {
  if (!key) return Promise.resolve(null);
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('gca-word-practice', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('checked-files');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction('checked-files', file ? 'readwrite' : 'readonly');
      const files = tx.objectStore('checked-files');
      const request = file ? files.put(file, key) : files.get(key);
      tx.oncomplete = () => { db.close(); resolve(request.result); };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  });
}
