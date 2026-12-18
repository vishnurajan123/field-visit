type Listener = () => void;

/** Tiny pub/sub so screens re-read the store whenever visits change. */
export function createChangeEmitter() {
  const listeners = new Set<Listener>();
  return {
    subscribe(fn: Listener) {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
    emit() {
      listeners.forEach((fn) => fn());
    },
  };
}

export type ChangeEmitter = ReturnType<typeof createChangeEmitter>;
