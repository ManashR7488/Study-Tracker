export const AsyncLocalStorage = class {
  getStore() { return undefined; }
  run(store, callback) { return callback(); }
  enterWith(store) {}
  disable() {}
};

export const createHook = () => ({
  enable: () => {},
  disable: () => {},
});

export const executionAsyncId = () => 1;
export const triggerAsyncId = () => 1;
