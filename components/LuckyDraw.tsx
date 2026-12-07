import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

const Wheel = dynamic(
  () => import("react-custom-roulette").then((mod) => mod.Wheel),
  { ssr: false },
);

const initialPrizes = [
  { option: "1 ly bia" },
  { option: "Phần quà" },
  { option: "1 ly bia" },
  { option: "Phần quà" },
  { option: "1 ly bia" },
  { option: "Phần quà" },
  { option: "1 ly bia" },
  { option: "Phần quà" },
  { option: "1 ly bia" },
  { option: "Phần quà" },
  { option: "1 ly bia" },
  { option: "Phần quà" },
  { option: "1 ly bia" },
  { option: "Phần quà" },
];

/**
 * LuckyDraw component uses a roulette wheel to select prizes. Each prize
 * is removed from the wheel after being won to avoid duplicates.
 */
const LuckyDraw: React.FC = () => {
  const [isMounted, setIsMounted] = useState(false);
  const [prizes, setPrizes] = useState(initialPrizes);
  const [mustSpin, setMustSpin] = useState(false);
  const [prizeNumber, setPrizeNumber] = useState(0);
  const spinSoundRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setIsMounted(true);
    if (typeof Audio !== "undefined") {
      spinSoundRef.current = new Audio(
        "/sounds/vong-quay-chiec-non-ky-dieu.mp3",
      );
      spinSoundRef.current.preload = "auto";
    }
    return () => {
      if (spinSoundRef.current) {
        spinSoundRef.current.pause();
        spinSoundRef.current = null;
      }
    };
  }, []);

  /**
   * Start the wheel spin with a random prize index.
   */
  const getWeightedRandomIndex = () => {
  const expanded: number[] = [];

  prizes.forEach((prize, index) => {
    const weight =
      prize.option === "Phần quà" ? 7 : 3;

    for (let i = 0; i < weight; i++) {
      expanded.push(index);
    }
  });

  return expanded[Math.floor(Math.random() * expanded.length)];
};


  const spin = () => {
  if (prizes.length === 0 || mustSpin) return;

  spinSoundRef.current?.play().catch(() => {});

  const nextIndex = getWeightedRandomIndex();
  setPrizeNumber(nextIndex);
  setMustSpin(true);
};

  /**
   * Reset the wheel to its initial prize list.
   */
  const reset = () => {
    setPrizes(initialPrizes);
    setMustSpin(false);
    setPrizeNumber(0);
  };

  return (
    <section id="lucky" className="section">
      <h2>Lucky Draw</h2>
      <div className="lucky-draw-container">
        <div className="lucky-draw-wheel">
          {isMounted && (
            <Wheel
              mustStartSpinning={mustSpin}
              prizeNumber={prizeNumber}
              data={prizes}
              backgroundColors={["#3e3e3e", "#df3428"]}
              textColors={["#ffffff"]}
              outerBorderColor="5b0f14eb"
              innerRadius={20}
              spinDuration={2.5}
              onStopSpinning={() => {
                setMustSpin(false);
              }}
            />
          )}
        </div>
        <button onClick={spin} disabled={prizes.length === 0 || mustSpin}>
          {mustSpin ? "Đang quay..." : "Quay thưởng"}
        </button>
        {prizes.length === 0 && <button onClick={reset}>Reset</button>}
      </div>
    </section>
  );
};

export default LuckyDraw;
