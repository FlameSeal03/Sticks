/* ==========================================================
   STICKS: settings
   Edit this file to change how the game plays. Questions live
   in data/questions.js. Save, refresh the page, and the changes apply.
   ========================================================== */

window.STICKS_CONFIG = {

  /* How many wrong guesses a player can make before losing. */
  lives: 6,

  /* How many sticks the player can spend on one guess.
     "exact"  gives exactly the sticks needed to build the answer
              (an answer of 18 gives 9 sticks: 2 for the 1, 7 for the 8).
     A number (like 18) gives that many sticks to every question.
              The game never goes below what the answer needs, so
              every question stays solvable. */
  stickBudget: "exact",

  /* Show the Hint button (true) or hide it (false). The hint tells the
     player how many horizontal and vertical sticks the answer uses. */
  hintsEnabled: true,

  /* How many lives using the hint costs. 0 makes the hint free.
     The cost is paid once per round, and the hint is unavailable
     if it would use the player's last life. */
  hintCost: 1,

  /* Show the questions in random order (true) or in the order
     listed in questions.js (false). */
  shuffleQuestions: true,

  /* How many digits to guess when questions.js has no questions.
     With questions, the digit count comes from each answer
     (206 is 3 digits, 1912 is 4 digits). */
  randomDigits: 3,

  /* How many digits the hidden number has in hard mode. */
  hardModeDigits: 3,

  /* The time zone whose midnight starts a new daily puzzle. Everyone gets
     the same puzzle no matter where they are. Use a name like
     "America/Chicago" (Central) or "America/New_York" (Eastern). */
  dailyTimeZone: "America/Chicago"
};