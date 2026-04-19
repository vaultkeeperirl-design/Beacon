class Database {
  constructor() {
    this.memory = new Map();
  }
  prepare(sql) {
    return {
      run: () => ({ changes: 1, lastInsertRowid: 1 }),
      get: () => ({ credits: 100, username: 'testuser', id: 1, password_hash: 'hash' }),
      all: () => [],
    };
  }
  transaction(fn) {
    return fn;
  }
  exec(sql) {}
  pragma(sql) {}
}

module.exports = Database;
