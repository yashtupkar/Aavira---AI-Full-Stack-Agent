// import { useState, useEffect, useRef } from "react";
// import { X, CheckCircle, AlertCircle, Bird } from "lucide-react";

// const WaitingScreen = ({ isOpen, progress, status, onClose }) => {
//   // Original message rotation
//   const messages = [
//     "Compiling your code...",
//     "Analyzing patterns...",
//     "Building components...",
//     "Optimizing performance...",
//     "Almost there...",
//   ];

//   const [currentMessage, setCurrentMessage] = useState(messages[0]);
//   const [index, setIndex] = useState(0);

//   // Game state
//   const [gameStarted, setGameStarted] = useState(false);
//   const [score, setScore] = useState(0);
//   const [gameOver, setGameOver] = useState(false);
//   const [birdPosition, setBirdPosition] = useState(200);
//   const [obstacles, setObstacles] = useState([]);
//   const [velocity, setVelocity] = useState(0);

//   const gameIntervalRef = useRef(null);
//   const frameRef = useRef(0);

//   // Constants for game configuration
//   const GAME_HEIGHT = 350; // Increased height
//   const GRAVITY = 0.5;
//   const JUMP_STRENGTH = -10;
//   const BIRD_SIZE = 30;
//   const PIPE_WIDTH = 60;
//   const PIPE_GAP = 180; // Larger gap between pipes
//   const FRAME_RATE = 20; // ms between frames

//   // Handle message rotation
//   useEffect(() => {
//     if (status === "loading") {
//       const interval = setInterval(() => {
//         setIndex((prevIndex) => {
//           const newIndex = (prevIndex + 1) % messages.length;
//           setCurrentMessage(messages[newIndex]);
//           return newIndex;
//         });
//       }, 2000);

//       return () => clearInterval(interval);
//     }
//   }, [status]);

//   // Clean up intervals when component unmounts
//   useEffect(() => {
//     return () => {
//       if (gameIntervalRef.current) clearInterval(gameIntervalRef.current);
//     };
//   }, []);

//   // Game loop effect
//   useEffect(() => {
//     if (!gameStarted || gameOver) return;

//     const gameLoop = () => {
//       // Update bird position based on velocity
//       setBirdPosition((prev) => {
//         const newPosition = Math.max(
//           0,
//           Math.min(GAME_HEIGHT - BIRD_SIZE, prev + velocity)
//         );

//         // Check if bird hits the ground or ceiling
//         if (newPosition <= 0 || newPosition >= GAME_HEIGHT - BIRD_SIZE) {
//           endGame();
//           return prev;
//         }

//         return newPosition;
//       });

//       // Increase velocity (gravity effect)
//       setVelocity((prev) => prev + GRAVITY);

//       // Generate and update obstacles
//       setObstacles((prevObstacles) => {
//         // Create new obstacles periodically
//         let updatedObstacles = [...prevObstacles];

//         // Add new obstacle when needed
//         if (frameRef.current % 100 === 0 || updatedObstacles.length === 0) {
//           const gapTop =
//             Math.floor(Math.random() * (GAME_HEIGHT - PIPE_GAP - 100)) + 50;
//           updatedObstacles.push({
//             id: Date.now(),
//             x: 500, // Start offscreen
//             gapTop,
//             gapHeight: PIPE_GAP,
//             passed: false,
//           });
//         }

//         // Update obstacle positions and check collisions
//         return updatedObstacles
//           .map((obstacle) => {
//             const newX = obstacle.x - 3;

//             // Check for collision
//             const birdRight = 100 + BIRD_SIZE;
//             const birdLeft = 100;
//             const birdTop = birdPosition;
//             const birdBottom = birdPosition + BIRD_SIZE;

//             if (
//               newX < birdRight &&
//               newX + PIPE_WIDTH > birdLeft &&
//               (birdTop < obstacle.gapTop ||
//                 birdBottom > obstacle.gapTop + obstacle.gapHeight)
//             ) {
//               endGame();
//             }

//             // Update score when passing obstacle
//             if (!obstacle.passed && newX + PIPE_WIDTH < birdLeft) {
//               setScore((prev) => prev + 1);
//               return { ...obstacle, x: newX, passed: true };
//             }

//             return { ...obstacle, x: newX };
//           })
//           .filter((obstacle) => obstacle.x > -PIPE_WIDTH); // Remove offscreen obstacles
//       });

//       frameRef.current++;
//     };

//     // Set up game interval
//     gameIntervalRef.current = setInterval(gameLoop, FRAME_RATE);

//     return () => {
//       if (gameIntervalRef.current) clearInterval(gameIntervalRef.current);
//     };
//   }, [gameStarted, gameOver, birdPosition, velocity]);

//   // Start game
//   const startGame = () => {
//     setGameStarted(true);
//     setGameOver(false);
//     setScore(0);
//     setBirdPosition(200);
//     setVelocity(0);
//     setObstacles([]);
//     frameRef.current = 0;

//     // Clear any existing intervals
//     if (gameIntervalRef.current) {
//       clearInterval(gameIntervalRef.current);
//     }
//   };

//   // End game
//   const endGame = () => {
//     setGameOver(true);
//     if (gameIntervalRef.current) {
//       clearInterval(gameIntervalRef.current);
//     }
//   };

//   // Handle jump
//   const handleJump = (e) => {
//     e.preventDefault();
//     e.stopPropagation();

//     if (!gameStarted || gameOver) {
//       startGame();
//       return;
//     }

//     // Jump mechanics
//     setVelocity(JUMP_STRENGTH);
//   };

//   // Don't render if modal is closed
//   if (!isOpen) return null;

//   return (
//     <>
//       <div className="fixed inset-0 z-40 bg-gray-900 opacity-50"></div>
//       <div className="fixed inset-0 z-50 flex justify-center items-center">
//         <div className="relative flex flex-col items-center gap-3 bg-black border border-white/20 p-6 rounded-lg shadow-lg w-full max-w-lg text-center">
//           {status !== "loading" && (
//             <button
//               onClick={onClose}
//               className="absolute top-2 right-3 text-white hover:text-gray-400"
//             >
//               <X size={24} />
//             </button>
//           )}

//           {/* Header Message */}
//           <h2 className="text-xl font-semibold mb-3 text-white animate-pulse">
//             {status === "loading"
//               ? "Processing your request..."
//               : status === "success"
//               ? "Success!"
//               : "Error! Please try again..."}
//           </h2>

//           {/* Loading Video / Success Animation */}
//           {status === "loading" ? (
//             <video
//               autoPlay
//               loop
//               muted
//               className="w-40 rounded-full border-4 border-white/20"
//             >
//               <source src="/assets/codevideo.mp4" type="video/mp4" />
//               Your browser does not support the video tag.
//             </video>
//           ) : status === "success" ? (
//             <CheckCircle size={72} className="text-green-400 animate-bounce" />
//           ) : (
//             <AlertCircle size={64} className="text-red-400" />
//           )}

//           {/* Current message display */}
//           {status === "loading" && (
//             <h2 className="text-lg font-semibold mb-3 text-gray-400">
//               {currentMessage}
//             </h2>
//           )}

//           {/* Game Section */}
//           {status === "loading" && (
//             <div className="mt-4 w-full">
//               <div className="bg-gray-800 p-4 rounded-lg">
//                 <div className="flex justify-between items-center mb-2">
//                   <p className="text-white">
//                     {!gameStarted
//                       ? "Play Flappy Bird while you wait!"
//                       : gameOver
//                       ? "Game Over!"
//                       : "Jump through the pipes!"}
//                   </p>
//                   <p className="bg-black bg-opacity-50 px-3 py-1 rounded text-white font-bold">
//                     Score: {score}
//                   </p>
//                 </div>

//                 {/* Game Area */}
//                 <div
//                   className="relative w-full overflow-hidden cursor-pointer border border-gray-700 rounded"
//                   style={{ height: `${GAME_HEIGHT}px` }}
//                   onClick={handleJump}
//                 >
//                   {/* Background */}
//                   <div className="absolute inset-0 bg-gradient-to-b from-blue-400 to-blue-600"></div>

//                   {/* Bird */}
//                   <div
//                     className="absolute left-24"
//                     style={{
//                       top: `${birdPosition}px`,
//                       width: `${BIRD_SIZE}px`,
//                       height: `${BIRD_SIZE}px`,
//                       transform: `rotate(${velocity * 2}deg)`,
//                       transition: "transform 0.1s ease",
//                     }}
//                   >
//                     <Bird
//                       size={BIRD_SIZE}
//                       className="text-yellow-400 filter drop-shadow-md"
//                       strokeWidth={2}
//                     />
//                   </div>

//                   {/* Obstacles (pipes) */}
//                   {obstacles.map((obstacle) => (
//                     <div key={obstacle.id}>
//                       {/* Top pipe */}
//                       <div
//                         className="absolute bg-green-600"
//                         style={{
//                           left: `${obstacle.x}px`,
//                           top: 0,
//                           width: `${PIPE_WIDTH}px`,
//                           height: `${obstacle.gapTop}px`,
//                         }}
//                       >
//                         <div className="absolute bottom-0 left-0 right-0 h-6 bg-green-800"></div>
//                       </div>

//                       {/* Bottom pipe */}
//                       <div
//                         className="absolute bg-green-600"
//                         style={{
//                           left: `${obstacle.x}px`,
//                           top: `${obstacle.gapTop + obstacle.gapHeight}px`,
//                           width: `${PIPE_WIDTH}px`,
//                           bottom: 0,
//                         }}
//                       >
//                         <div className="absolute top-0 left-0 right-0 h-6 bg-green-800"></div>
//                       </div>
//                     </div>
//                   ))}

//                   {/* Clouds (decorative) */}
//                   <div className="absolute top-20 left-32 w-24 h-8 bg-white rounded-full opacity-60"></div>
//                   <div className="absolute top-60 left-80 w-20 h-6 bg-white rounded-full opacity-60"></div>
//                   <div className="absolute top-40 left-60 w-16 h-5 bg-white rounded-full opacity-60"></div>

//                   {/* Ground */}
//                   <div className="absolute bottom-0 w-full h-10 bg-green-800 border-t-4 border-green-900"></div>

//                   {/* Start game overlay */}
//                   {!gameStarted && !gameOver && (
//                     <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
//                       <button
//                         className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg font-bold text-lg"
//                         onClick={handleJump}
//                       >
//                         Start Game
//                       </button>
//                     </div>
//                   )}

//                   {/* Game over overlay */}
//                   {gameOver && (
//                     <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-70">
//                       <div className="text-center bg-gray-900 p-6 rounded-lg border-2 border-white">
//                         <p className="text-red-500 font-bold text-2xl mb-2">
//                           Game Over!
//                         </p>
//                         <p className="text-white text-xl mb-4">
//                           Your Score: {score}
//                         </p>
//                         <button
//                           className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg font-bold"
//                           onClick={handleJump}
//                         >
//                           Play Again
//                         </button>
//                       </div>
//                     </div>
//                   )}
//                 </div>

//                 <p className="text-gray-300 text-xs mt-2 text-center">
//                   Click or tap to make the bird flap its wings
//                 </p>
//               </div>
//             </div>
//           )}

//           {/* Status Message */}
//           <p className="text-white text-sm mt-4">
//             {status === "loading"
//               ? `Developing...`
//               : status === "success"
//               ? "Your project is ready!"
//               : "Something went wrong. Try again."}
//           </p>
//         </div>
//       </div>
//     </>
//   );
// };

// export default WaitingScreen;
import { useState, useEffect, useRef } from "react";
import { X, CheckCircle, AlertCircle } from "lucide-react";
import { PiBirdFill } from "react-icons/pi";
import { FaRegCheckCircle } from "react-icons/fa";

const WaitingScreen = ({ isOpen, progress, status, onClose }) => {
  // Original message rotation
  const messages = [
    "Compiling your code...",
    "Analyzing patterns...",
    "Building components...",
    "Optimizing performance...",
    "Almost there...",
  ];

  const [currentMessage, setCurrentMessage] = useState(messages[0]);
  const [index, setIndex] = useState(0);

  // Game state
  const [gameStarted, setGameStarted] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [birdPosition, setBirdPosition] = useState(200);
  const [obstacles, setObstacles] = useState([]);
  const [velocity, setVelocity] = useState(0);

  const gameIntervalRef = useRef(null);
  const frameRef = useRef(0);
  const containerRef = useRef(null);

  // Responsive sizing
  const [gameSize, setGameSize] = useState({
    width: 500,
    height: 350,
  });

  // Constants for game configuration
  const GRAVITY = 0.5;
  const JUMP_STRENGTH = -8;
  const BIRD_SIZE = gameSize.height * 0.10; // Responsive bird size
  const PIPE_WIDTH = gameSize.width * 0.12; // Responsive pipe width
  const PIPE_GAP = gameSize.height * 0.5; // Responsive gap between pipes
  const FRAME_RATE = 20; 

  // Handle message rotation
  useEffect(() => {
    if (status === "loading") {
      const interval = setInterval(() => {
        setIndex((prevIndex) => {
          const newIndex = (prevIndex + 1) % messages.length;
          setCurrentMessage(messages[newIndex]);
          return newIndex;
        });
      }, 2000);

      return () => clearInterval(interval);
    }
  }, [status]);

  // Update game size based on container size
  useEffect(() => {
    if (!containerRef.current) return;

    const updateGameSize = () => {
      const containerWidth = containerRef.current.clientWidth;
      const newWidth = Math.min(500, containerWidth);
      const newHeight = Math.min(350, newWidth * 0.7);

      setGameSize({
        width: newWidth,
        height: newHeight,
      });
    };

    updateGameSize();
    window.addEventListener("resize", updateGameSize);

    return () => window.removeEventListener("resize", updateGameSize);
  }, []);

  // Clean up intervals when component unmounts
  useEffect(() => {
    return () => {
      if (gameIntervalRef.current) clearInterval(gameIntervalRef.current);
    };
  }, []);

  // Countdown effect
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
        if (countdown === 1) {
          // Start actual gameplay when countdown finishes
          startGameplay();
        }
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [countdown]);

  // Game loop effect
  useEffect(() => {
    if (!gameStarted || gameOver || countdown > 0) return;

    const gameLoop = () => {
      // Update bird position based on velocity
      setBirdPosition((prev) => {
        const newPosition = Math.max(
          0,
          Math.min(gameSize.height - BIRD_SIZE, prev + velocity)
        );

        // Check if bird hits the ground or ceiling
        if (newPosition <= 0 || newPosition >= gameSize.height - BIRD_SIZE) {
          endGame();
          return prev;
        }

        return newPosition;
      });

      // Increase velocity (gravity effect)
      setVelocity((prev) => prev + GRAVITY);

      // Generate and update obstacles
      setObstacles((prevObstacles) => {
        // Create new obstacles periodically
        let updatedObstacles = [...prevObstacles];

        // Add new obstacle when needed
        if (frameRef.current % 100 === 0 || updatedObstacles.length === 0) {
          const gapTop =
            Math.floor(Math.random() * (gameSize.height - PIPE_GAP - 100)) + 50;
          updatedObstacles.push({
            id: Date.now(),
            x: gameSize.width, // Start at right edge
            gapTop,
            gapHeight: PIPE_GAP,
            passed: false,
          });
        }

        // Update obstacle positions and check collisions
        return updatedObstacles
          .map((obstacle) => {
            const newX = obstacle.x - gameSize.width * 0.006; // Speed scaled to game width

            // Calculate bird position for collision detection
            const birdLeft = gameSize.width * 0.2;
            const birdRight = birdLeft + BIRD_SIZE;
            const birdTop = birdPosition;
            const birdBottom = birdPosition + BIRD_SIZE;

            if (
              newX < birdRight &&
              newX + PIPE_WIDTH > birdLeft &&
              (birdTop < obstacle.gapTop ||
                birdBottom > obstacle.gapTop + obstacle.gapHeight)
            ) {
              endGame();
            }

            // Update score when passing obstacle
            if (!obstacle.passed && newX + PIPE_WIDTH < birdLeft) {
              setScore((prev) => prev + 1);
              return { ...obstacle, x: newX, passed: true };
            }

            return { ...obstacle, x: newX };
          })
          .filter((obstacle) => obstacle.x > -PIPE_WIDTH); // Remove offscreen obstacles
      });

      frameRef.current++;
    };

    // Set up game interval
    gameIntervalRef.current = setInterval(gameLoop, FRAME_RATE);

    return () => {
      if (gameIntervalRef.current) clearInterval(gameIntervalRef.current);
    };
  }, [gameStarted, gameOver, birdPosition, velocity, countdown, gameSize]);

  // Start countdown
  const startGame = () => {
    setGameStarted(true);
    setGameOver(false);
    setScore(0);
    setBirdPosition(gameSize.height * 0.5);
    setVelocity(0);
    setObstacles([]);
    frameRef.current = 0;
    setCountdown(3); // Start countdown from 3

    // Clear any existing intervals
    if (gameIntervalRef.current) {
      clearInterval(gameIntervalRef.current);
    }
  };

  // Start actual gameplay after countdown
  const startGameplay = () => {
    setVelocity(JUMP_STRENGTH / 2); // Small initial jump
  };

  // End game
  const endGame = () => {
    setGameOver(true);
    if (gameIntervalRef.current) {
      clearInterval(gameIntervalRef.current);
    }
  };

  // Handle jump
  const handleJump = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!gameStarted || gameOver) {
      startGame();
      return;
    }

    if (countdown > 0) return; // Don't allow jumps during countdown

    // Jump mechanics
    setVelocity(JUMP_STRENGTH);
  };

  // Don't render if modal is closed
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop with blur effect for more modern feel */}
      <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"></div>

      {/* Modal Container with improved positioning and padding */}
      <div className="fixed inset-0 z-50 flex  justify-center items-center p-4">
        <div className="relative flex flex-col items-center gap-2 bg-black border border-white/20 p-6 sm:px-4 sm:py-8 rounded-xl shadow-2xl w-full max-w-lg text-center overflow-hidden">
          {/* Decorative gradient background */}

          {/* Close button with improved hover effects */}
          {status !== "loading" && (
            <button
              onClick={onClose}
              className="absolute top-3 right-3 text-gray-400 hover:text-white hover:bg-gray-800 p-1.5 rounded-full transition-all duration-200"
            >
              <X size={20} />
            </button>
          )}

          {/* Header Content with better spacing and animations */}
          <div
            className={`flex ${
              status === "success" || status === "error"
                ? "flex-col justify-center"
                : "flex-col sm:flex-row"
            } gap-4 items-center z-10`}
          >
            <div className="relative">
              {status === "loading" ? (
                <div className="relative">
                  <video
                    autoPlay
                    loop
                    muted
                    className="w-16 h-16 rounded-full border-2 border-indigo-500/50 shadow-lg shadow-indigo-500/20"
                  >
                    <source src="/assets/codevideo.mp4" type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                  {/* Spinning ring around the video */}
                  <div className="absolute inset-0 border-3 border-t-indigo-500 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
                </div>
              ) : status === "success" ? (
                <div className="relative">
                  <FaRegCheckCircle size={92} className="text-green-400 p-1" />

                  <div className="absolute inset-0 bg-green-500/30 rounded-full animate-ping"></div>
                </div>
              ) : (
                <div className="relative">
                  <AlertCircle size={92} className="text-red-400 p-1" />
                  {/* Error shake animation */}
                  <div className="absolute inset-0 bg-red-500/30 rounded-full animate-ping"></div>
                </div>
              )}
            </div>

            {/* Header Message with better typography */}
            <div
              className={`flex flex-col items-center ${
                status === "success" || status === "error"
                  ? "items-center"
                  : "sm:items-start"
              } `}
            >
              <h2 className="text-2xl font-bold text-white">
                {status === "loading"
                  ? "Processing"
                  : status === "success"
                  ? "Done!"
                  : "Something went wrong!"}
              </h2>

              {/* Subtitle with better styling */}
              <p className="text-gray-300 mt-1">
                {status === "loading"
                  ? "We're setting things up for you..."
                  : status === "success"
                  ? "Your project is ready to explore!"
                  : "Please try again later"}
              </p>
            </div>
          </div>

          {status === "loading" && (
            <div className="w-full  bg-gray-950 py-2 px-4 rounded-lg border border-gray-700/50">
              <h2 className="text-md font-medium text-gray-300">
                <span className="inline-block mr-2 w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></span>
                {currentMessage}
              </h2>
            </div>
          )}

          {/* Game Section with enhanced visuals */}
          {status === "loading" && (
            <div className="mt-2 w-full" ref={containerRef}>
              <div className="bg-gray-800/70 p-2 rounded-xl border border-gray-700/50 shadow-lg">
                <div className="flex justify-between items-center mb-3">
                  <div className="flex items-center">
                    {/* Game icon */}
                    <PiBirdFill className="text-yellow-400 mr-2" size={18} />
                    <p className="text-white font-medium">
                      {!gameStarted
                        ? "Flappy Bird Mini-Game"
                        : gameOver
                        ? "Game Over!"
                        : countdown > 0
                        ? "Get ready!"
                        : "Jump through the pipes!"}
                    </p>
                  </div>
                  {/* Score display with improved styling */}
                  <div className="flex items-center bg-indigo-900/70 px-3 py-1 rounded-full text-white">
                    <span className="text-xs uppercase font-semibold mr-1.5 text-indigo-300">
                      Score
                    </span>
                    <span className="font-bold">{score}</span>
                  </div>
                </div>

                {/* Game Area with enhanced visual effects */}
                <div
                  className="relative w-full overflow-hidden cursor-pointer border border-gray-700/70 rounded-lg shadow-inner"
                  style={{ height: `${gameSize.height}px` }}
                  onClick={handleJump}
                >
                  {/* Dynamic sky background based on score */}
                  <div
                    className={`absolute inset-0 transition-colors duration-1000 ${
                      score > 10
                        ? "bg-gradient-to-b from-purple-800 via-purple-600 to-indigo-900"
                        : score > 5
                        ? "bg-gradient-to-b from-orange-600 via-pink-500 to-purple-700"
                        : "bg-gradient-to-b from-blue-500 via-blue-400 to-blue-600"
                    }`}
                  ></div>

                  {/* Animated stars for night sky (visible when score is higher) */}
                  {score > 10 && (
                    <>
                      <div className="absolute top-5 left-10 w-1 h-1 bg-white rounded-full animate-pulse"></div>
                      <div className="absolute top-15 left-30 w-1 h-1 bg-white rounded-full animate-pulse delay-100"></div>
                      <div className="absolute top-8 left-40 w-2 h-2 bg-white rounded-full animate-pulse delay-150"></div>
                      <div className="absolute top-20 left-60 w-1 h-1 bg-white rounded-full animate-pulse delay-200"></div>
                      <div className="absolute top-12 left-80 w-1 h-1 bg-white rounded-full animate-pulse delay-300"></div>
                    </>
                  )}

                  {/* Sun/Moon based on score */}
                  <div
                    className={`absolute top-8 right-12 w-16 h-16 rounded-full ${
                      score > 10 ? "bg-gray-200" : "bg-yellow-300"
                    } opacity-80 shadow-lg`}
                  ></div>

                  {/* Dynamic clouds */}
                  <div className="absolute top-6 left-8 w-24 h-8 bg-white rounded-full opacity-70"></div>
                  <div className="absolute top-20 left-20 w-16 h-6 bg-white rounded-full opacity-80"></div>
                  <div className="absolute top-12 left-32 w-20 h-7 bg-white rounded-full opacity-60"></div>
                  <div className="absolute top-10 right-32 w-16 h-5 bg-white rounded-full opacity-60"></div>
                  <div className="absolute top-24 right-16 w-12 h-4 bg-white rounded-full opacity-80"></div>

                  {/* Bird with trail effect */}
                  <div
                    className="absolute"
                    style={{
                      left: `${gameSize.width * 0.2}px`,
                      top: `${birdPosition}px`,
                      width: `${BIRD_SIZE}px`,
                      height: `${BIRD_SIZE}px`,
                      transform: `rotate(${velocity * 2}deg)`,
                      transition: "transform 0.1s ease",
                    }}
                  >
                    {/* Bird shadow for depth */}
                    <div className="absolute -bottom-1 -right-1 opacity-30">
                      <PiBirdFill
                        size={BIRD_SIZE}
                        className="text-black filter blur-sm"
                      />
                    </div>

                    {/* Main bird with glow effect */}
                    <PiBirdFill
                      size={BIRD_SIZE}
                      className={`${
                        score > 15
                          ? "text-purple-400"
                          : score > 10
                          ? "text-pink-400"
                          : score > 5
                          ? "text-orange-400"
                          : "text-yellow-400"
                      } filter drop-shadow-lg`}
                    />

                    {/* Trail particles when jumping */}
                    {velocity < 0 && (
                      <div className="absolute top-1/2 -left-2 w-3 h-3 bg-white/20 rounded-full animate-ping"></div>
                    )}
                  </div>

                  {/* Enhanced obstacles (pipes) */}
                  {obstacles.map((obstacle) => (
                    <div key={obstacle.id}>
                      {/* Top pipe with gradient and highlights */}
                      <div
                        className="absolute bg-gradient-to-b from-green-700 to-green-600"
                        style={{
                          left: `${obstacle.x}px`,
                          top: 0,
                          width: `${PIPE_WIDTH}px`,
                          height: `${obstacle.gapTop}px`,
                          boxShadow: "2px 0 5px rgba(0,0,0,0.3)",
                        }}
                      >
                        {/* Pipe detail */}
                        <div className="absolute bottom-0 left-0 right-0 h-6 bg-green-800 border-b-2 border-green-900"></div>
                        {/* Pipe highlight */}
                        <div className="absolute top-0 bottom-0 left-1 w-1 bg-green-500/20 h-full"></div>
                      </div>

                      {/* Bottom pipe with gradient and highlights */}
                      <div
                        className="absolute bg-gradient-to-b from-green-600 to-green-700"
                        style={{
                          left: `${obstacle.x}px`,
                          top: `${obstacle.gapTop + obstacle.gapHeight}px`,
                          width: `${PIPE_WIDTH}px`,
                          bottom: 0,
                          boxShadow: "2px 0 5px rgba(0,0,0,0.3)",
                        }}
                      >
                        {/* Pipe detail */}
                        <div className="absolute top-0 left-0 right-0 h-6 bg-green-800 border-t-2 border-green-900"></div>
                        {/* Pipe highlight */}
                        <div className="absolute top-0 bottom-0 left-1 w-1 bg-green-500/20 h-full"></div>
                      </div>
                    </div>
                  ))}

                  {/* Enhanced ground with texture */}
                  <div className="absolute bottom-0 w-full h-12 bg-gradient-to-r from-green-900 via-green-800 to-green-900 border-t-4 border-green-950">
                    {/* Ground texture */}
                    <div className="flex w-full h-4 overflow-hidden">
                      {[...Array(20)].map((_, i) => (
                        <div
                          key={i}
                          className="w-4 h-4 border-t border-green-700/30"
                        ></div>
                      ))}
                    </div>
                  </div>

                  {/* Start game overlay with improved button */}
                  {!gameStarted && !gameOver && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm">
                      <button
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-bold text-lg shadow-lg transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-900"
                        onClick={handleJump}
                      >
                        Play Now
                      </button>
                    </div>
                  )}

                  {/* Countdown overlay with better animation */}
                  {gameStarted && countdown > 0 && !gameOver && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                      <div className="text-8xl font-bold text-white animate-bounce ">
                        {countdown}
                      </div>
                    </div>
                  )}

                  {/* Game over overlay with improved design */}
                  {gameOver && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm">
                      <div className="text-center bg-gray-900/90 p-6 rounded-xl border border-indigo-500/30 shadow-2xl">
                        <p className="text-red-400 font-bold text-2xl mb-2">
                          Game Over!
                        </p>
                        <p className="text-white text-xl mb-2">
                          Your Score:{" "}
                          <span className="font-bold text-indigo-400">
                            {score}
                          </span>
                        </p>
                        {/* High score display */}
                        <p className="text-gray-300 text-sm mb-4">
                          Best: {Math.max(score, 15)}
                        </p>
                        <button
                          className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-bold transition-all duration-200 hover:scale-105 group"
                          onClick={handleJump}
                        >
                          <span className="flex items-center justify-center">
                            <svg
                              className="w-4 h-4 mr-2 group-hover:animate-spin"
                              viewBox="0 0 24 24"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M2 12C2 6.47715 6.47715 2 12 2V5C8.13401 5 5 8.13401 5 12H2Z"
                                fill="currentColor"
                              />
                              <path
                                opacity="0.5"
                                d="M12 5V2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12H5C5 15.866 8.13401 19 12 19C15.866 19 19 15.866 19 12C19 8.13401 15.866 5 12 5Z"
                                fill="currentColor"
                              />
                            </svg>
                            Play Again
                          </span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Achievement notification */}
                  {gameStarted && !gameOver && score > 0 && score % 5 === 0 && (
                    <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-indigo-900/80 px-3 py-1.5 rounded-full text-white text-sm animate-bounce">
                      +5 points! Keep going!
                    </div>
                  )}
                </div>

                {/* Game controls help */}
                <div className="flex justify-center mt-3">
                  <div className="flex items-center px-3 py-1.5 bg-gray-700/50 rounded-full">
                    <span className="text-gray-300 text-xs">
                      <span className="inline-block w-5 h-5 bg-gray-600 rounded border border-gray-500 text-center mr-1.5">
                        ↑
                      </span>
                      Click or tap to fly
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Progress bar for loading state */}
          {status === "loading" && (
            <div className="w-full mt-4 bg-gray-800 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full rounded-full animate-pulse"
                style={{ width: "75%" }}
              ></div>
            </div>
          )}

          {/* Status Message with better positioning and style */}
          <div className="flex items-center justify-center text-gray-300 text-sm mt-4 z-10">
            {status === "loading" ? (
              <>
                <span className="inline-block w-2 h-2 bg-indigo-500 rounded-full animate-pulse mr-2"></span>
                Developing your project...
              </>
            ) : status === "success" ? (
              <></>
            ) : (
              <></>
            )}
          </div>

          {/* Action buttons */}
          {status === "success" && (
            <div className="  w-full ">
              <button className="flex-1 mx-auto  bg-indigo-600 hover:bg-indigo-700 text-white py-2 px-6 rounded-lg transition-colors duration-200">
                View Project
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default WaitingScreen;