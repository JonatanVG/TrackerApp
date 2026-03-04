import { useState, useEffect } from "react";

export default function useTimer() {
  const [time, setTime] = useState<number>(0);
  const [active, setActive] = useState<boolean>(false);

  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval>;

    if (active) {
      intervalId = setInterval(() => {
        setTime(prevTime => prevTime + 1);
      }, 1000);
    }

    return (() => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    })
  }, [active]);

  const staStoTimer = () => {
    setActive(!active);
  }

  const resetTimer = () => {
    if (active) {
      setActive(false);
    }
    setTime(0);
  }

  return {
    time,
    active,
    staStoTimer,
    resetTimer
  }
}