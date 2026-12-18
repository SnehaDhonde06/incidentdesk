import { useEffect, useState } from 'react';

// Waits until the user stops typing before updating the value
export default function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer); // cancel if the user types again
  }, [value, delay]);

  return debounced;
}