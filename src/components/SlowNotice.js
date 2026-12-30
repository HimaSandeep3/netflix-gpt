import { useEffect, useState } from "react";

const DELAY_MS = 5000;

// Render this only while something is loading. It appears if the wait is long.
const SlowNotice = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div role="status">
      {visible && (
        <p className="py-3 text-sm text-center text-gray-300 page-x">
          Waking up the server. This can take about a minute.
        </p>
      )}
    </div>
  );
};

export default SlowNotice;
