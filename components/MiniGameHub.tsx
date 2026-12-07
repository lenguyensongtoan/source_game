import React, { useState } from "react";

/**
 * Describes a mini game entry on the MiniGameHub. Each game has an ID,
 * a title and a description. The ID is used to determine which placeholder
 * to render when the user clicks on a game card.
 */
interface Game {
  id: string;
  title: string;
  description: string;
}

/**
 * A list of mini games available for the Year End Party. These entries
 * populate the game cards displayed on the MiniGameHub. Additional games
 * can be added here as needed.
 */
const games: Game[] = [
  {
    id: "quiz",
    title: "Quiz",
    description: "Quiz hiểu biết chung cho tất cả mọi người",
  },
  {
    id: "guess-logo",
    title: "Guess the Logo",
    description: "Đoán logo công nghệ qua từng góc ảnh.",
  },
  {
    id: "scramble-word",
    title: "Vua tiếng việt",
    description: "Giải mã từ vựng theo từng ký tự gợi ý.",
  },
  {
    id: "image-guess",
    title: "Nhìn hình đoán tên",
    description: "Mini game sân khấu đoán tên trò chơi qua hình ảnh.",
  },
];

/**
 * MiniGameHub displays a grid of available mini games. When a card is
 * clicked, it shows a placeholder explaining that the feature is under
 * development. The user can return to the list by clicking a back button.
 */
const MiniGameHub: React.FC = () => {
  const [currentGame, setCurrentGame] = useState<string | null>(null);

  return (
    <section id="games" className="section">
      {!currentGame ? (
        <div className="minigame-list">
          {games.map((game) => (
            <>
              {game.id !== "quiz" ? (
                <div
                  key={game.id}
                  className="minigame-card"
                  onClick={() => setCurrentGame(game.id)}
                >
                  <h3>{game.title}</h3>
                  <p>{game.description}</p>
                </div>
              ) : (
                <a
                  target="_blank"
                  className="minigame-card"
                  href="https://quiz.com/play/82e7f0d7-ec75-4e94-96cb-1c013f1a48b4/"
                >
                  <h3>{game.title}</h3>
                  <p>{game.description}</p>
                </a>
              )}
            </>
          ))}
        </div>
      ) : (
        <div>
          <button
            onClick={() => setCurrentGame(null)}
            style={{ marginBottom: "1rem" }}
          >
            ← Quay lại
          </button>
          <GamePlaceholder id={currentGame} />
        </div>
      )}
    </section>
  );
};

/**
 * GamePlaceholder renders a message corresponding to the given game ID.
 * Each case informs the user that the feature is being developed and
 * encourages participation during the event. Use of a typed prop ensures
 * only known IDs are passed from MiniGameHub.
 */
const GamePlaceholder: React.FC<{ id: string }> = ({ id }) => {
  switch (id) {
    case "quiz":
      return;
    case "guess-logo":
      // Dynamically require the GuessLogoGame component to avoid loading it when not needed
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const GuessLogoGame = require("./GuessLogoGame").default;
      return <GuessLogoGame />;
    case "scramble-word":
      // Dynamically require the ScrambleWordGame component to avoid loading it when not needed
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const ScrambleWordGame = require("./ScrambleWordGame").default;
      return <ScrambleWordGame />;
    case "image-guess":
      // Dynamically require the ImageGuessGame component to avoid loading it when not needed
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const ImageGuessGame = require("./ImageGuessGame").default;
      return <ImageGuessGame />;
    default:
      return null;
  }
};

export default MiniGameHub;
