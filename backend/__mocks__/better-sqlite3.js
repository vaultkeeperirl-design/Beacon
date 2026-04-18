const mockDb = {
  prepare: jest.fn().mockReturnValue({
    run: jest.fn().mockReturnValue({ changes: 1, lastInsertRowid: 1 }),
    get: jest.fn().mockReturnValue({ credits: 100 }),
    all: jest.fn().mockReturnValue([]),
  }),
  exec: jest.fn(),
  pragma: jest.fn(),
  transaction: jest.fn((fn) => {
    const wrapped = (...args) => fn(...args);
    wrapped.default = wrapped;
    return wrapped;
  }),
};

const Database = jest.fn(() => mockDb);

module.exports = Database;
