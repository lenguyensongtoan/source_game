import React, { useEffect, useState } from "react";
import QRCode from "react-qr-code";

/**
 * Defines the shape of the countdown timer state. Each unit of time is
 * stored as a number. This interface ensures TypeScript understands the
 * properties available on the `timeLeft` state object.
 */
interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

/**
 * Welcome component displays the event greeting, location, date, and a
 * dynamic countdown timer leading up to the event. It also shows the
 * company logo using the Next.js Image component. The target date is
 * January 31st, 2026 at 11:00 local time.
 */
interface WelcomeProps {
  /**
   * Callback invoked when the fullscreen button is clicked. The parent
   * component controls whether fullscreen is active.
   */
  onToggleFullscreen: () => void;
  /**
   * Indicates whether the site is currently in fullscreen mode. Used to
   * adjust the button label.
   */
  isFullscreen: boolean;
}

const Welcome: React.FC<WelcomeProps> = ({
  onToggleFullscreen,
  isFullscreen,
}) => {
  const targetTimestamp = new Date("2026-01-31T11:00:00").getTime();
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  // Add a confetti effect when the welcome component first mounts. This uses
  // a dynamic import to ensure that canvas-confetti is only loaded in the
  // browser environment and not during server-side rendering.
  useEffect(() => {
    (async () => {
      if (typeof window !== "undefined") {
        try {
          const module = await import("canvas-confetti");
          const confetti = module.default;
          // var duration = 3000 * 1000;
          // var end = Date.now() + duration;
          (function frame() {
            // bắn ngẫu nhiên nhiều điểm dưới đáy
            for (let i = 0; i < 400; i++) {
              confetti({
                particleCount: 3,
                angle: 90,
                spread: 70,
                startVelocity: 22,
                origin: {
                  x: Math.random(), // trải đều ngang
                  y: 1, // đáy màn hình
                },
              });
            }

            // if (Date.now() < end) {
            //   requestAnimationFrame(frame);
            // }
          })();
        } catch (error) {
          // If the module fails to load, fail silently to avoid crashing the app
          console.error("Failed to load confetti module", error);
        }
      }
    })();
  }, []);

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const diff = targetTimestamp - now.getTime();
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      setTimeLeft({ days, hours, minutes, seconds });
    };

    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [targetTimestamp]);

  return (
    <>
      <button onClick={onToggleFullscreen} className="fullscreen-toggle">
        {!isFullscreen ? (
          <svg
            fill="#fff"
            height="30px"
            width="30px"
            version="1.1"
            id="Layer_1"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 512 512"
          >
            <g>
              <g>
                <g>
                  <path
                    d="M511.179,6.592c-1.647-3.986-5.533-6.587-9.845-6.592H362.667C356.776,0,352,4.776,352,10.667
				c0,5.891,4.776,10.667,10.667,10.667h112.917L291.125,205.792c-4.237,4.093-4.354,10.845-0.262,15.083s10.845,4.354,15.083,0.262
				c0.089-0.086,0.176-0.173,0.262-0.262L490.667,36.416v112.917c0,5.891,4.776,10.667,10.667,10.667S512,155.224,512,149.333
				V10.667C511.996,9.268,511.717,7.883,511.179,6.592z"
                  />
                  <path
                    d="M205.792,291.125L21.333,475.584V362.667c0-5.891-4.776-10.667-10.667-10.667C4.776,352,0,356.776,0,362.667v138.667
				C0,507.224,4.776,512,10.667,512h138.667c5.891,0,10.667-4.776,10.667-10.667s-4.776-10.667-10.667-10.667H36.416
				l184.459-184.459c4.093-4.237,3.976-10.99-0.262-15.083C216.479,287.133,209.926,287.133,205.792,291.125z"
                  />
                </g>
              </g>
            </g>
          </svg>
        ) : (
          <svg
            fill="#fff"
            height="30px"
            width="30px"
            version="1.1"
            id="Layer_1"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 512.201 512.201"
          >
            <g>
              <g>
                <g>
                  <path
                    d="M509.081,3.193c-4.16-4.16-10.88-4.16-15.04,0l-195.2,195.2V75.086c0-5.333-3.84-10.133-9.067-10.88
				c-6.613-0.96-12.267,4.16-12.267,10.56V224.1c0,5.867,4.8,10.667,10.667,10.667h149.013c5.333,0,10.133-3.84,10.88-9.067
				c0.96-6.613-4.16-12.267-10.56-12.267H313.881l195.2-195.093C513.241,14.18,513.241,7.353,509.081,3.193z"
                  />
                  <path
                    d="M224.174,277.433H75.161c-5.333,0-10.133,3.84-10.88,9.067c-0.96,6.613,4.16,12.267,10.56,12.267h123.627L3.268,493.86
				c-4.267,4.053-4.373,10.88-0.213,15.04c4.16,4.16,10.88,4.373,15.04,0.213c0.107-0.107,0.213-0.213,0.213-0.213l195.2-195.093
				v123.2c0,5.333,3.84,10.133,9.067,10.88c6.613,0.96,12.267-4.16,12.267-10.56V288.1
				C234.841,282.233,230.041,277.433,224.174,277.433z"
                  />
                </g>
              </g>
            </g>
          </svg>
        )}
      </button>
    </>
  );
};

export default Welcome;
