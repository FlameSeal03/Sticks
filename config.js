/* ==========================================================
   STICKS: settings
   Edit this file to change how the game plays. Questions live
   in questions.js. Save, refresh the page, and the changes apply.
   ========================================================== */

window.STICKS_CONFIG = {

  /* How many wrong guesses a player can make before losing. */
  lives: 6,

  /* How many sticks the player can spend on one guess.
     The game never goes below the number of sticks needed to
     build the correct answer, so every question stays solvable
     (for example, 1969 needs 20 sticks even if this is set to 18). */
  stickBudget: 18,

  /* Show the questions in random order (true) or in the order
     listed in questions.js (false). */
  shuffleQuestions: true,

  /* How many digits to guess when questions.js has no questions.
     With questions, the digit count comes from each answer
     (206 is 3 digits, 1912 is 4 digits). */
  randomDigits: 3
};