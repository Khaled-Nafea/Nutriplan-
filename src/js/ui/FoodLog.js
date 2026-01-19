/* ============ Food Log DOM ============ */
let foodlogDateEl = document.getElementById('foodlog-date');

/* ============ Food Log Functions ============ */
function displayTodayDate() {
  let today = new Date();
  
  let options = { 
    weekday: 'long', 
    month: 'short', 
    day: 'numeric' 
  };
  
  let formattedDate = today.toLocaleDateString('en-US', options);
  
  if (foodlogDateEl) {
    foodlogDateEl.textContent = formattedDate;
  }
}

function initFoodLog() {
  displayTodayDate();
}

/* ============ Exports ============ */
export { initFoodLog, displayTodayDate };