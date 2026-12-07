import React, { useEffect, useState } from "react";

interface Question {
  category: string;
  answer: string;
  image: string;
  color: string;
}

const QUESTIONS: Question[] = [
  {
    category: "Ngôn ngữ lập trình",
    answer: "Python",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d3/Python_icon_%28black_and_white%29.svg/1024px-Python_icon_%28black_and_white%29.svg.png",
    color: "#4C8CBC",
  },
  {
    category: "Ngôn ngữ lập trình",
    answer: "JavaScript",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/6/6a/JavaScript-logo.png",
    color: "#F0DB4F",
  },
  {
    category: "Ngôn ngữ lập trình",
    answer: "TypeScript",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/4/4c/Typescript_logo_2020.svg",
    color: "#3178C6",
  },
  {
    category: "Ngôn ngữ lập trình",
    answer: "Go",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/0/05/Go_Logo_Blue.svg",
    color: "#00ADD8",
  },
  {
    category: "Ngôn ngữ lập trình",
    answer: "Rust",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/d/d5/Rust_programming_language_black_logo.svg",
    color: "#DEA584",
  },

  {
    category: "Framework / Library",
    answer: "React",
    image: "https://upload.wikimedia.org/wikipedia/commons/a/a7/React-icon.svg",
    color: "#61DAFB",
  },
  {
    category: "Framework / Library",
    answer: "Next.js",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/8/8e/Nextjs-logo.svg",
    color: "#000000",
  },
  {
    category: "Framework / Library",
    answer: "Vue.js",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/9/95/Vue.js_Logo_2.svg",
    color: "#42B883",
  },
  {
    category: "Framework / Library",
    answer: "Angular",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/c/ca/AngularJS_logo.svg",
    color: "#DD0031",
  },
  {
    category: "Framework / Library",
    answer: "Laravel",
    image: "https://upload.wikimedia.org/wikipedia/commons/9/9a/Laravel.svg",
    color: "#FF2D20",
  },
  {
    category: "Database & Storage",
    answer: "MySQL",
    image: "https://upload.wikimedia.org/wikipedia/en/d/dd/MySQL_logo.svg",
    color: "#4479A1",
  },
  {
    category: "Database & Storage",
    answer: "PostgreSQL",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/2/29/Postgresql_elephant.svg",
    color: "#336791",
  },
  {
    category: "Database & Storage",
    answer: "MongoDB",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/e/eb/MongoDB_Logo.png",
    color: "#47A248",
  },
  {
    category: "Database & Storage",
    answer: "Redis",
    image: "https://upload.wikimedia.org/wikipedia/commons/6/64/Logo-redis.svg",
    color: "#DC382D",
  },
  {
    category: "Database & Storage",
    answer: "SQLite",
    image: "https://upload.wikimedia.org/wikipedia/commons/3/38/SQLite370.svg",
    color: "#003B57",
  },
  {
    category: "DevOps / Cloud",
    answer: "Docker",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/4/4e/Docker_%28container_engine%29_logo.svg",
    color: "#2496ED",
  },
  {
    category: "DevOps / Cloud",
    answer: "Kubernetes",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/3/39/Kubernetes_logo_without_workmark.svg",
    color: "#326CE5",
  },
  {
    category: "DevOps / Cloud",
    answer: "AWS",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/9/93/Amazon_Web_Services_Logo.svg",
    color: "#FF9900",
  },
  {
    category: "DevOps / Cloud",
    answer: "Google Cloud",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/5/51/Google_Cloud_logo.svg",
    color: "#4285F4",
  },
  {
    category: "IDE / Code Editor",
    answer: "Visual Studio Code",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/9/9a/Visual_Studio_Code_1.35_icon.svg",
    color: "#007ACC",
  },
  {
    category: "IDE / Code Editor",
    answer: "IntelliJ IDEA",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/9/9c/IntelliJ_IDEA_Icon.svg",
    color: "#000000",
  },
  {
    category: "IDE / Code Editor",
    answer: "WebStorm",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/c/c0/WebStorm_Icon.svg",
    color: "#00CDD7",
  },
  {
    category: "AI / Platform",
    answer: "OpenAI",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/4/4d/OpenAI_Logo.svg",
    color: "#007AFF",
  },
  {
    category: "AI / Platform",
    answer: "TensorFlow",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/2/2d/Tensorflow_logo.svg",
    color: "#FF6F00",
  },
  {
    category: "AI / Platform",
    answer: "PyTorch",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/9/96/Pytorch_logo.png",
    color: "#EE4C2C",
  },
];

const CLIP_PATHS: string[] = [
  "polygon(0% 0%, 50% 0%, 50% 50%, 0% 50%)",
  "polygon(0% 0%, 100% 0%, 100% 50%, 0% 50%)",
  "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
];

const REVEAL_INTERVAL = 10000;

const GuessLogoGame: React.FC = () => {
  const [availableQuestions, setAvailableQuestions] = useState<Question[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [stage, setStage] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const STEP_TIME = REVEAL_INTERVAL / 1000;
  const TOTAL_TIME = STEP_TIME * (CLIP_PATHS.length - 1);
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME);
  /* -----------------------------
   * Start game by category
   * ----------------------------- */
  const startGame = (category: string) => {
    const filtered = QUESTIONS.filter((q) => q.category === category);

    setAvailableQuestions(filtered);
    setCurrentQuestion(null);
    setStage(0);
    setShowAnswer(false);
  };

  /* -----------------------------
   * Pick random question & remove it
   * ----------------------------- */
  const nextQuestion = () => {
    if (availableQuestions.length === 0) {
      alert("🎉 Hết câu hỏi trong danh mục này!");
      setCurrentQuestion(null);
      return;
    }

    const randomIndex = Math.floor(Math.random() * availableQuestions.length);
    const selected = availableQuestions[randomIndex];

    setCurrentQuestion(selected);
    setAvailableQuestions((prev) =>
      prev.filter((_, index) => index !== randomIndex),
    );

    setStage(0);
    setShowAnswer(false);
    setTimeLeft(TOTAL_TIME);
  };

  /* -----------------------------
   * Auto start first question
   * ----------------------------- */
  useEffect(() => {
    if (availableQuestions.length > 0 && !currentQuestion) {
      nextQuestion();
    }
  }, [availableQuestions]);

  /* -----------------------------
   * Reveal logo by timer
   * ----------------------------- */
  useEffect(() => {
    if (!currentQuestion) return;
    setStage(0);
    setShowAnswer(false);
    setTimeLeft(TOTAL_TIME);
  }, [currentQuestion]);

  useEffect(() => {
    if (!currentQuestion || showAnswer) return;

    if (timeLeft <= 0) {
      setShowAnswer(true);
      return;
    }

    const interval = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timeLeft, currentQuestion, showAnswer]);

  useEffect(() => {
    if (!currentQuestion || showAnswer) return;

    const newStage = Math.min(
      CLIP_PATHS.length - 1,
      Math.floor((TOTAL_TIME - timeLeft) / STEP_TIME),
    );

    setStage(newStage);
  }, [timeLeft, currentQuestion, showAnswer]);

  const categories = Array.from(new Set(QUESTIONS.map((q) => q.category)));

  return (
    <section className="section">
      {!currentQuestion ? (
        <>
          <p>Chọn một danh mục để bắt đầu</p>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "1rem",
              justifyContent: "center",
            }}
          >
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => startGame(category)}
                style={{
                  padding: "0.5rem 1rem",
                  borderRadius: "0.5rem",
                }}
              >
                {category}
              </button>
            ))}
          </div>
        </>
      ) : (
        <>

          <div
            style={{
              width: 300,
              height: 300,
              margin: "1rem auto",
              border: `4px solid ${currentQuestion.color}`,
              borderRadius: "1rem",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                clipPath: CLIP_PATHS[stage],
                transition: "clip-path 0.3s ease",
              }}
            >
              <img
                src={currentQuestion.image}
                alt="Logo"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                }}
              />
            </div>
          </div>

          {!showAnswer ? (
            <p style={{ color: timeLeft <= 5 ? "red" : "inherit" }}>
              ⏳ Thời gian còn lại: {timeLeft} giây
            </p>
          ) : (
            <p>
              ✅ Đáp án: <strong>{currentQuestion.answer}</strong>
            </p>
          )}

          <div style={{ marginTop: "1rem" }}>
            <button
              onClick={() => {
                setShowAnswer(true);
                setStage(CLIP_PATHS.length - 1);
                setTimeLeft(0);
              }}
              disabled={showAnswer}
              style={{ marginRight: "1rem" }}
            >
              Hiện đáp án
            </button>

            <button onClick={nextQuestion}>Câu tiếp theo</button>
          </div>
        </>
      )}
    </section>
  );
};

export default GuessLogoGame;
