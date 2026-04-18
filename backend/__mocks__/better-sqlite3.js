const mockStmt = {
  run: jest.fn().mockReturnValue({ changes: 1, lastInsertRowid: 1 }),
  get: jest.fn().mockImplementation((...args) => {
    return { id: 1, username: args[0], credits: 100, password_hash: '$2a$10$mockhash' };
  }),
  all: jest.fn().mockReturnValue([]),
};

const mockDb = {
  pragma: jest.fn(),
  exec: jest.fn(),
  prepare: jest.fn().mockReturnValue(mockStmt),
  transaction: jest.fn((fn) => {
    const wrapper = (...args) => fn(...args);
    wrapper.default = wrapper;
    return wrapper;
  }),
};

const Database = jest.fn().mockReturnValue(mockDb);

module.exports = Database;
