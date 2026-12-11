// Store checked files and recoverable submissions by learner and exercise revision.
export function checkedWordFile(key, file) {
  if (!key) return Promise.resolve(null);
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('gca-word-practice', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('checked-files');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction('checked-files', file === undefined ? 'readonly' : 'readwrite');
      const files = tx.objectStore('checked-files');
      let request;
      if (file === null) request = files.delete(key);
      else if (file === undefined) request = files.get(key);
      else request = files.put(file, key);
      tx.oncomplete = () => { db.close(); resolve(request.result); };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  });
}
