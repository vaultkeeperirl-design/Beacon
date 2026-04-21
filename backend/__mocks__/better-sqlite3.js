class Database {
  constructor(path, options) {
    this.path = path;
    this.options = options;
    this.pragmas = {};
  }
  pragma(str) {
    const parts = str.split('=');
    const key = parts[0].trim();
    if (parts.length > 1) {
      this.pragmas[key] = parts[1].trim();
    }
    return this.pragmas[key];
  }
  exec(sql) { return this; }
  prepare(sql) {
    return {
      run: (...args) => ({ changes: 1, lastInsertRowid: 1 }),
      get: (...args) => ({ id: 1, username: 'testuser', credits: 100, follower_count: 0 }),
      all: (...args) => []
    };
  }
  transaction(fn) {
    const wrapped = (...args) => fn(...args);
    wrapped.default = wrapped;
    wrapped.deferred = wrapped;
    wrapped.immediate = wrapped;
    wrapped.exclusive = wrapped;
    return wrapped;
  }
}

module.exports = Database;
