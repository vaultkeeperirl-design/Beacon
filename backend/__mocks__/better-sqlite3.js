class Statement {
  run() {
    return { changes: 1, lastInsertRowid: 1 };
  }
  get() {
    return { credits: 100, id: 1, username: "mockuser", password_hash: "hash" };
  }
  all() {
    return [];
  }
}

class Database {
  constructor() {}
  prepare() {
    return new Statement();
  }
  transaction(fn) {
    return (...args) => fn(...args);
  }
  pragma() {}
  exec() {}
  close() {}
}

module.exports = Database;
