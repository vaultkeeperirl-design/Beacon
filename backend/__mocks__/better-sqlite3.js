class Statement {
  run() { return { changes: 1, lastInsertRowid: 1 }; }
  get() { return null; }
  all() { return []; }
}

class Database {
  constructor(path, options) {}
  pragma(str) {}
  exec(str) {}
  prepare(str) { return new Statement(); }
  transaction(fn) {
    const wrapped = (...args) => fn(...args);
    wrapped.default = wrapped;
    wrapped.deferred = wrapped;
    wrapped.immediate = wrapped;
    wrapped.exclusive = wrapped;
    return wrapped;
  }
  close() {}
}

module.exports = Database;
