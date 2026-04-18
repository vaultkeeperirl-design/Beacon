class Database {
  constructor(path) {
    this.path = path;
  }

  prepare(sql) {
    return {
      run: jest.fn(() => ({ changes: 1, lastInsertRowid: 1 })),
      get: jest.fn(() => ({ id: 1, username: 'testuser', credits: 100, password_hash: 'hash' })),
      all: jest.fn(() => [])
    };
  }

  exec(sql) {
    return this;
  }

  pragma(pragma) {
    return this;
  }

  transaction(fn) {
    return (...args) => fn(...args);
  }
}

module.exports = Database;
