import { getCategories , addCategoryClickEvents,initProductSearch , initBarcodeLookup , initNutriScoreFilter , showEmptyState } from './ui/Product.js';
import { initFoodLog } from './ui/FoodLog.js';
document.addEventListener('DOMContentLoaded', function() {
    initFoodLog();
    getCategories();
    addCategoryClickEvents(); 
    initProductSearch();
    initBarcodeLookup();
    initNutriScoreFilter();
    showEmptyState();
    initFoodLog();
    loadTotalsFromStorage();
});
/* ============ Initializer ============ */
let key = "nwqj8sVdQb2gFvEqGDBkNd0DH895IIShV5mXM4xU";
async function init() {
  let areas = await getData("https://nutriplan-api.vercel.app/api/meals/areas");
  displayMealsAreas(areas);

  let categories = await getData("https://nutriplan-api.vercel.app/api/meals/categories");
  displayCategories(categories);

  getRecipes("Chicken", true);

}
init();
/* ============ MR DOM ============ */
let mealsAreasContainer = document.getElementById("MealsAreas");
let categoriesGrid = document.getElementById("categories-grid");
let categoryStyles = {
  Beef: {
    icon: "drumstick-bite",
    cardBg: "#2b0606",
    cardBorder: "#7a1c1c",
    iconBg: "#b91c1c"
  },
  Chicken: {
    icon: "drumstick-bite",
    cardBg: "#2b1d06",
    cardBorder: "#b45309",
    iconBg: "#f59e0b"
  },
  Dessert: {
    icon: "cake-candles",
    cardBg: "#2a061f",
    cardBorder: "#a21caf",
    iconBg: "#d946ef"
  },
  Lamb: {
    icon: "drumstick-bite",
    cardBg: "#2b1d06",
    cardBorder: "#b45309",
    iconBg: "#f59e0b"
  },
  Pork: {
    icon: "bacon",
    cardBg: "#2b0606",
    cardBorder: "#7a1c1c",
    iconBg: "#b91c1c"
  },
  Seafood: {
    icon: "fish",
    cardBg: "#06212b",
    cardBorder: "#0369a1",
    iconBg: "#0ea5e9"
  },
  Side: {
    icon: "plate-wheat",
    cardBg: "#062b18",
    cardBorder: "#047857",
    iconBg: "#10b981"
  },
  Starter: {
    icon: "utensils",
    cardBg: "#06212b",
    cardBorder: "#0369a1",
    iconBg: "#0ea5e9"
  },
  Vegan: {
    icon: "leaf",
    cardBg: "#062b18",
    cardBorder: "#047857",
    iconBg: "#10b981"
  },
  Vegetarian: {
    icon: "seedling",
    cardBg: "#062b18",
    cardBorder: "#047857",
    iconBg: "#10b981"
  },
  Pasta: {
    icon: "bowl-food",
    cardBg: "#2b1d06",
    cardBorder: "#b45309",
    iconBg: "#f59e0b"
  },
  Miscellaneous: {
    icon: "bowl-rice",
    cardBg: "#1f2933",
    cardBorder: "#181A1B",
    iconBg: "#6b7280"
  }
};
let recipesGrid = document.getElementById("recipes-grid");
let recipesCount = document.getElementById("recipes-count");
let gridViewBtn = document.getElementById("grid-view-btn");
let listViewBtn = document.getElementById("list-view-btn");
let mealId;
const nav = document.querySelector("nav");
let searchFiltersSection = document.getElementById("search-filters-section");
let mealCategoriesSection = document.getElementById("meal-categories-section");
let allRecipesSection = document.getElementById("all-recipes-section");
let mealDetails = document.getElementById("meal-details");
let productsSection = document.getElementById("products-section");
let foodlogSection = document.getElementById("foodlog-section");

let searchInput = document.getElementById("search-input");

let currentMeal = null;

/* ============ MR API ============ */
async function getData(url) {
  try {
    let res = await fetch(url);
    let data = await res.json();
    return data.results; 
  } catch (error) {
    console.log(error);
  }
}
async function getRecipes(categoryName, random = false) {
  try {
    let res = await fetch(`https://nutriplan-api.vercel.app/api/meals/filter?category=${categoryName}&page=1&limit=25`);
    let data = await res.json();
    recipesCount.textContent = `Showing 20 ${categoryName} recipes`;
    let recipes = data.results;
    
    if (random) {
      recipes = randomMeals(recipes);
    }
    displayRecipes(recipes);

  } catch (error) {
    console.log(error);
  }
}
async function getRecipesByArea(areaName) {
  try {
    let res = await fetch(`https://nutriplan-api.vercel.app/api/meals/filter?area=${areaName}&page=1&limit=25`);
    let data = await res.json();

    recipesCount.textContent = `Showing ${data.results.length>20?20:data.results.length} recipes from ${areaName}`;
    displayRecipes(data.results);
  } catch (error) {
    console.log(error);
  }
}
async function getRecipeDetails(id) {
  try {
    let res = await fetch(`https://nutriplan-api.vercel.app/api/meals/${id}`);
    let data = await res.json();
    
    let meal = data.result;

    currentMeal = {
      name: meal.name,
      image: meal.thumbnail,
      ingredients: meal.ingredients,
      category: meal.category,
      area: meal.area,
      id: meal.id
    };
    
    document.querySelector("#meal-details img").src = meal.thumbnail;
    document.querySelector("#meal-details img").alt = meal.name;
    document.querySelector("#meal-details h1").textContent = meal.name;

    let badgesContainer = document.querySelector("#meal-details .flex.items-center.gap-3");

    badgesContainer.innerHTML = `
      <span class="px-3 py-1 bg-emerald-500 text-white text-sm font-semibold rounded-full">
        ${meal.category}
      </span>
      <span class="px-3 py-1 bg-blue-500 text-white text-sm font-semibold rounded-full">
        ${meal.area}
      </span>
    `;

    Ingredients(meal);
    Instructions(meal.instructions);
    Video(meal);
  
    document.getElementById("log-meal-btn").setAttribute("data-meal-id", meal.id);
    
    analyzeNutrition(meal)

  } catch (error) {
    console.error("Error loading meal details:", error);
  }
}

/* ============ MR Functions ============ */
function displayMealsAreas(mealsAreas){
    let box="";
    box+=` <button
            class="px-4 py-2 bg-emerald-600 text-white rounded-full font-medium text-sm whitespace-nowrap hover:bg-emerald-700 transition-all">
            All Cuisines
          </button>`

          for (let i = 0; i < 10; i++) {
            box+=` <button
            class="px-4 py-2 bg-gray-100 text-gray-700 rounded-full font-medium text-sm whitespace-nowrap hover:bg-gray-200 transition-all">
            ${mealsAreas[i].name}
          </button>`
          }
    mealsAreasContainer.innerHTML=box
}

function displayCategories(categories) {
  let box = "";

  for (let i = 0; i < 12; i++) {
    let style = categoryStyles[categories[i].name];

    box += `
    <div
      class="category-card rounded-xl p-3 border cursor-pointer
      transition-all hover:shadow-lg group"
      style="
        background-color: ${style.cardBg};
        border-color: ${style.cardBorder};
      ">

      <div class="flex items-center gap-2.5">
        <div
          class="text-white w-9 h-9 rounded-lg
          flex items-center justify-center
          group-hover:scale-110 transition-transform shadow-md"
          style="background-color: ${style.iconBg};">

          <i class="fa-solid fa-${style.icon}"></i>
        </div>

        <h3 class="text-sm font-bold text-white">
          ${categories[i].name}
        </h3>
      </div>
    </div>`;
  }

  categoriesGrid.innerHTML = box;
}

function displayRecipes(recipes) {
    let box="";
    const count = Math.min(recipes.length, 20);
    for (let i = 0; i < count; i++) {
        box+=`
        <div
            class="recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group"
            data-meal-id="${recipes[i].id}">
            <div class="relative h-48 overflow-hidden">
              <img class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                src="${recipes[i].thumbnail}" alt="${recipes[i].name}"
                loading="lazy" />
              <div class="absolute bottom-3 left-3 flex gap-2">
                <span class="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold rounded-full text-gray-700">
                  ${recipes[i].category}
                </span>
                <span class="px-2 py-1 bg-emerald-500 text-xs font-semibold rounded-full text-white">
                  ${recipes[i].area}
                </span>
              </div>
            </div>
            <div class="p-4">
              <h3
                class="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1">
                ${recipes[i].name}
              </h3>
              <p class="text-xs text-gray-600 mb-3 line-clamp-2">
                ${recipes[i].instructions}
              </p>
              <div class="flex items-center justify-between text-xs">
                <span class="font-semibold text-gray-900">
                  <i class="fa-solid fa-utensils text-emerald-600 mr-1"></i>
                  ${recipes[i].category}
                </span>
                <span class="font-semibold text-gray-500">
                  <i class="fa-solid fa-globe text-blue-500 mr-1"></i>
                  ${recipes[i].area}
                </span>
              </div>
            </div>
          </div>
        `
    }
    recipesGrid.innerHTML=box
}

function randomMeals(array) {
  return [...array].sort(() => Math.random() - 0.5);
}

function setActiveView(view) {
  if (view === "grid") {
    recipesGrid.classList.remove("grid-cols-2");
    recipesGrid.classList.add("grid-cols-4");

    gridViewBtn.classList.add("bg-white", "shadow-sm");
    listViewBtn.classList.remove("bg-white", "shadow-sm");

    gridViewBtn.querySelector("i").classList.replace("text-gray-500", "text-gray-700");
    listViewBtn.querySelector("i").classList.replace("text-gray-700", "text-gray-500");
  }

  if (view === "list") {
    recipesGrid.classList.remove("grid-cols-4");
    recipesGrid.classList.add("grid-cols-2");

    listViewBtn.classList.add("bg-white", "shadow-sm");
    gridViewBtn.classList.remove("bg-white", "shadow-sm");

    listViewBtn.querySelector("i").classList.replace("text-gray-500", "text-gray-700");
    gridViewBtn.querySelector("i").classList.replace("text-gray-700", "text-gray-500");
  }
}

function Ingredients(meal) {
  let container = document.querySelector("#meal-details .grid.grid-cols-1.md\\:grid-cols-2");
  let box = "";

  meal.ingredients.forEach(item => {
    if (item.ingredient && item.ingredient.trim() !== "") {
      box += `
        <div class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
          <input type="checkbox" class="ingredient-checkbox w-5 h-5 text-emerald-600 rounded border-gray-300" />
          <span class="text-gray-700">
            <span class="font-medium text-gray-900">${item.measure}</span>
            ${item.ingredient}
          </span>
        </div>
      `;
    }
  });

  container.innerHTML = box;
}

function Instructions(instructions) {
  let container = document.querySelector("#meal-details .space-y-4");
  let box = "";

  instructions.forEach((step, index) => {
    box += `
      <div class="flex gap-4 p-4 rounded-xl hover:bg-gray-50">
        <div class="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold">
          ${index + 1}
        </div>
        <p class="text-gray-700 leading-relaxed pt-2">
          ${step}
        </p>
      </div>
    `;
  });

  container.innerHTML = box;
}

function Video(meal) {
  let iframe = document.querySelector("#meal-details iframe");

  let youtubeUrl = meal.youtube;

  if (!youtubeUrl) return;

  let videoId = youtubeUrl.split("v=")[1];
  iframe.src = `https://www.youtube.com/embed/${videoId}`;
}
/* ============ MR Events ============ */

categoriesGrid.addEventListener("click", function (e) {
  let card = e.target.closest(".category-card");

  let categoryName = card.querySelector("h3").textContent.trim();

  getRecipes(categoryName);

});

mealsAreasContainer.addEventListener("click", function (e) {
  let button = e.target.closest("button");
  if (!button) return;

  let allButtons = mealsAreasContainer.querySelectorAll("button");
  allButtons.forEach(btn => {
    btn.classList.remove("bg-emerald-600", "text-white");
    btn.classList.add("bg-gray-100", "text-gray-700");
  });

  button.classList.add("bg-emerald-600", "text-white");
  button.classList.remove("bg-gray-100", "text-gray-700");

  let areaName = button.textContent.trim();


   if (areaName === "All Cuisines") {
    getRecipes("Chicken", true);
  } else {
    getRecipesByArea(areaName);
  }

});

gridViewBtn.addEventListener("click", () => setActiveView("grid"));
listViewBtn.addEventListener("click", () => setActiveView("list"));

recipesGrid.addEventListener("click", function (e) {
  let card = e.target.closest(".recipe-card");

 mealId = card.getAttribute("data-meal-id");

  searchFiltersSection.classList.add("hidden");
  mealCategoriesSection.classList.add("hidden");
  allRecipesSection.classList.add("hidden");
  mealDetails.classList.remove("hidden");
  getRecipeDetails(mealId);

});

let backBtn = document.getElementById("back-to-meals-btn");
backBtn.addEventListener("click", function () {
  searchFiltersSection.classList.remove("hidden");
  allRecipesSection.classList.remove("hidden");
  mealCategoriesSection.classList.remove("hidden");
  mealDetails.classList.add("hidden");
});

/* ====================================================== */

/* ============ Nutrition DOM ============ */
let currentNutritionData = {
  calories: 0,
  protein: 0,
  carbs: 0,
  fat: 0,
  fiber: 0,
  sugar: 0
};
/* ============ Nutrition API ============ */
async function analyzeNutrition(meal) {
  try {
    let ingredients = meal.ingredients
      .filter(item =>
        item.ingredient &&
        item.measure &&
        !item.measure.toLowerCase().includes("taste") &&
        !item.measure.toLowerCase().includes("needed") &&
        !item.measure.toLowerCase().includes("pinch")
      )
      .map(item => `${item.measure} ${item.ingredient}`);

    if (ingredients.length === 0) {
      displayEmptyNutrition();
      return;
    }

    let res = await fetch(
      "https://nutriplan-api.vercel.app/api/nutrition/analyze",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": key,
        },
        body: JSON.stringify({
          recipeName: meal.name,
          ingredients: ingredients,
        }),
      }
    );

    let data = await res.json();
    displayNutritionPerServing(data);

  } catch (error) {
    displayEmptyNutrition();
  }
}
/* ============ Nutrition Functions ============ */
function displayNutritionPerServing(Nutrition) {
  if (!Nutrition || !Nutrition.data) {
    displayEmptyNutrition();
    return;
  }

  let data = Nutrition.data;
  let per = data.perServing;
  let total = data.totals;

  currentNutritionData = {
    calories: per.calories,
    protein: per.protein,
    carbs: per.carbs,
    fat: per.fat,
    fiber: per.fiber,
    sugar: per.sugar
  };

  document.getElementById("calories").textContent = `${per.calories} cal`;
  document.getElementById("hero-calories").textContent = `${per.calories} cal`;
  document.getElementById("serving-info").textContent = `Total: ${total.calories} cal • ${data.servings} servings`;

  document.getElementById("protein").textContent = `${per.protein}g`;
  document.getElementById("carbs").textContent = `${per.carbs}g`;
  document.getElementById("fat").textContent = `${per.fat}g`;
  document.getElementById("fiber").textContent = `${per.fiber}g`;
  document.getElementById("sugar").textContent = `${per.sugar}g`;

  document.getElementById("protein-bar").style.width = Math.min((per.protein / 50) * 100, 100) + "%";
  document.getElementById("carbs-bar").style.width = Math.min((per.carbs / 275) * 100, 100) + "%";
  document.getElementById("fat-bar").style.width = Math.min((per.fat / 78) * 100, 100) + "%";
  document.getElementById("fiber-bar").style.width = Math.min((per.fiber / 28) * 100, 100) + "%";
  document.getElementById("sugar-bar").style.width = Math.min((per.sugar / 50) * 100, 100) + "%";

  enableLogMealButton();
}

function displayEmptyNutrition() {
  currentNutritionData = {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    fiber: 0,
    sugar: 0
  };

  document.getElementById("calories").textContent = "--";
  document.getElementById("serving-info").textContent = "--";

  ["protein", "carbs", "fat", "fiber", "sugar"].forEach(id => {
    document.getElementById(id).textContent = "--";
    document.getElementById(id + "-bar").style.width = "0%";
  });

  document.getElementById("vitamin-a").textContent = "--";
  document.getElementById("vitamin-c").textContent = "--";
  document.getElementById("calcium").textContent = "--";
  document.getElementById("iron").textContent = "--";

  disableLogMealButton();
}

/* ====================================================== */
/* ============ Search Functions ============ */

async function searchRecipes(searchValue) {
  try {
    let res = await fetch(`https://nutriplan-api.vercel.app/api/meals/search?q=${searchValue}&page=1&limit=25`);
    let data = await res.json();
    
    recipesCount.textContent = `Found ${data.results.length} recipes for "${searchValue}"`;
    displayRecipes(data.results);
    
  } catch (error) {
    recipesCount.textContent = `No recipes found for "${searchValue}"`;
    recipesGrid.innerHTML = '<p class="col-span-4 text-center text-gray-500">No results found</p>';
  }
}

searchInput.addEventListener("input", function(e) {
  let searchValue = e.target.value.trim();
  
  if (searchValue.length > 2) {
    searchRecipes(searchValue);
  } else if (searchValue.length === 0) {
    getRecipes("Chicken", true);
  }
});

/* ====================================================== */
/* ============ SideBar Functions ============ */
let pageHeaders = {
  meals: {
    title: "Meals & Recipes",
    subtitle: "Discover delicious and nutritious recipes tailored for you"
  },
  products: {
    title: "Product Scanner",
    subtitle: "Search packaged foods by name or barcode"
  },
  foodlog: {
    title: "Food Log",
    subtitle: "Track your daily nutrition and food intake"
  }
};

function updateHeader(page) {
  let titleEl = document.getElementById("page-title");
  let subtitleEl = document.getElementById("page-subtitle");

  titleEl.textContent = pageHeaders[page].title;
  subtitleEl.textContent = pageHeaders[page].subtitle;
}

function hideAllSections() {
  [
    searchFiltersSection,
    mealCategoriesSection,
    allRecipesSection,
    mealDetails,
    productsSection,
    foodlogSection,
  ].forEach(section => section?.classList.add("hidden"));
}

function showMealsPage() {
  hideAllSections();
  searchFiltersSection.classList.remove("hidden");
  mealCategoriesSection.classList.remove("hidden");
  allRecipesSection.classList.remove("hidden");
}

nav.addEventListener("click", function (e) {
  let link = e.target.closest(".nav-link");

  let page = link.dataset.page;

  document.querySelectorAll(".nav-link").forEach(link => {
    link.classList.remove("bg-emerald-50", "text-emerald-700");
    link.classList.add("text-gray-600");
  });

  link.classList.add("bg-emerald-50", "text-emerald-700");
  updateHeader(page);

  if (page === "meals") showMealsPage();
  if (page === "products") {
    hideAllSections();
    productsSection.classList.remove("hidden");
  }
  if (page === "foodlog") {
    hideAllSections();
    foodlogSection.classList.remove("hidden");
  }
});

document.querySelectorAll('.quick-log-btn').forEach(btn => {
  btn.addEventListener('click', function () {
    let page = this.dataset.page;

    document.querySelectorAll(".nav-link").forEach(link => {
      link.classList.remove("bg-emerald-50", "text-emerald-700");
      link.classList.add("text-gray-600");
    });

    let activeLink = document.querySelector(`.nav-link[data-page="${page}"]`);
    if (activeLink) {
      activeLink.classList.add("bg-emerald-50", "text-emerald-700");
    }

    if (page === "meals") showMealsPage();

    if (page === "products") {
      hideAllSections();
      productsSection.classList.remove("hidden");
    }
  });
});

/* ====================================================== */
/* ============ Overlay Functions ============ */
let overlay = document.getElementById('overlay');
let logMealBtn = document.getElementById('log-meal-btn');
let cancelBtn = document.getElementById('cancel-btn');
let logBtn = document.getElementById('log-btn');
let decreaseBtn = document.getElementById('decrease-btn');
let increaseBtn = document.getElementById('increase-btn');
let servingsValue = document.getElementById('servings-value');
let modalCaloriesEl = document.getElementById('modal-calories');
let modalProteinEl = document.getElementById('modal-protein');
let modalCarbsEl = document.getElementById('modal-carbs');
let modalFatEl = document.getElementById('modal-fat');

let servings = 1;

function updateModalNutrition() {
  modalCaloriesEl.textContent = Math.round(currentNutritionData.calories * servings);
  modalProteinEl.textContent = Math.round(currentNutritionData.protein * servings) + 'g';
  modalCarbsEl.textContent = Math.round(currentNutritionData.carbs * servings) + 'g';
  modalFatEl.textContent = Math.round(currentNutritionData.fat * servings) + 'g';
}

function openModal() {
  servings = 1;
  servingsValue.textContent = servings;
  updateModalNutrition();
  overlay.classList.add('active');
}

function closeModal() {
  overlay.classList.remove('active');
}

logMealBtn.addEventListener('click', openModal);
cancelBtn.addEventListener('click', closeModal);

overlay.addEventListener('click', (e) => {
  if (e.target === overlay) {
    closeModal();
  }
});

decreaseBtn.addEventListener('click', () => {
  if (servings > 0.5) {
    servings -= 0.5;
    servingsValue.textContent = servings;
    updateModalNutrition();
  }
});

increaseBtn.addEventListener('click', () => {
  servings += 0.5;
  servingsValue.textContent = servings;
  updateModalNutrition();
});

logBtn.addEventListener('click', () => {
  
  let mealData = {
    name: currentMeal.name,
    image: currentMeal.image,
    calories: Math.round(currentNutritionData.calories * servings),
    protein: Math.round(currentNutritionData.protein * servings),
    carbs: Math.round(currentNutritionData.carbs * servings),
    fat: Math.round(currentNutritionData.fat * servings)
  };

  addMealToLog(mealData);

  Swal.fire({
    title: "Meal Logged!",
    text: "Your meal has been successfully logged.",
    icon: "success",
    showConfirmButton: false,
    timer: 1500
  });
  
  closeModal();
});

function disableLogMealButton() {
  let btn = document.getElementById('log-meal-btn');
  btn.disabled = true;
  btn.innerHTML = `
    <i class="fa-solid fa-spinner fa-spin"></i>
    <span>Loading...</span>
  `;
}

function enableLogMealButton() {
  let btn = document.getElementById('log-meal-btn');
  btn.disabled = false;
  btn.innerHTML = `
    <i class="fa-solid fa-clipboard-list"></i>
    <span>Log This Meal</span>
  `;
}

/* ====================================================== */
/* ============ Food Log DOM and localStorage ============ */
let currentTotals = {
  calories: 0,
  protein: 0,
  carbs: 0,
  fat: 0
};

let loggedMeals = [];

function saveTotalsToStorage() {
  localStorage.setItem('nutritionTotals', JSON.stringify(currentTotals));
  localStorage.setItem('loggedMeals', JSON.stringify(loggedMeals));
}

function loadTotalsFromStorage() {
  let savedTotals = localStorage.getItem('nutritionTotals');
  let savedMeals = localStorage.getItem('loggedMeals');
  
  if (savedTotals) {
    currentTotals = JSON.parse(savedTotals);
    DisplayLoggedMeals();
  }
  
  if (savedMeals) {
    loggedMeals = JSON.parse(savedMeals);
    DisplayLoggedMeals();
  }
}

/* ============ Food Log Functions ============ */
function updateProgressBars() {
  let caloriesText = document.querySelector('.bg-emerald-50 .text-gray-500');
  let caloriesBar = document.querySelector('.bg-emerald-50 .bg-emerald-500');
  
  let proteinText = document.querySelector('.bg-blue-50 .text-gray-500');
  let proteinBar = document.querySelector('.bg-blue-50 .bg-blue-500');
  
  let carbsText = document.querySelector('.bg-amber-50 .text-gray-500');
  let carbsBar = document.querySelector('.bg-amber-50 .bg-amber-500');
  
  let fatText = document.querySelector('.bg-purple-50 .text-gray-500');
  let fatBar = document.querySelector('.bg-purple-50 .bg-purple-500');

  if (caloriesText && caloriesBar) {
    caloriesText.textContent = `${currentTotals.calories} / 2000 kcal`;
    let caloriesPercent = Math.min((currentTotals.calories / 2000) * 100, 100);
    caloriesBar.style.width = `${caloriesPercent}%`;
  }

  if (proteinText && proteinBar) {
    proteinText.textContent = `${currentTotals.protein} / 50 g`;
    let proteinPercent = Math.min((currentTotals.protein / 50) * 100, 100);
    proteinBar.style.width = `${proteinPercent}%`;
  }

  if (carbsText && carbsBar) {
    carbsText.textContent = `${currentTotals.carbs} / 250 g`;
    let carbsPercent = Math.min((currentTotals.carbs / 250) * 100, 100);
    carbsBar.style.width = `${carbsPercent}%`;
  }

  if (fatText && fatBar) {
    fatText.textContent = `${currentTotals.fat} / 65 g`;
    let fatPercent = Math.min((currentTotals.fat / 65) * 100, 100);
    fatBar.style.width = `${fatPercent}%`;
  }
}

function addMealToLog(mealData) {
  let mealEntry = {
    name: mealData.name,
    image: mealData.image,
    servings: servings + " serving",
    time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    calories: mealData.calories,
    protein: mealData.protein,
    carbs: mealData.carbs,
    fat: mealData.fat
  };
  
  loggedMeals.push(mealEntry);

  currentTotals.calories += mealData.calories;
  currentTotals.protein += mealData.protein;
  currentTotals.carbs += mealData.carbs;
  currentTotals.fat += mealData.fat;

  saveTotalsToStorage();
  updateProgressBars();
  DisplayLoggedMeals();
}

function DisplayLoggedMeals() {
  let container = document.getElementById('logged-items-list');
  let countElement = document.querySelector('.flex.items-center.justify-between.mb-3 h4');
  
  if (countElement) {
    countElement.textContent = `Logged Items (${loggedMeals.length})`;
  }
  
  if (loggedMeals.length === 0) {
    container.innerHTML = `
      <div class="text-center py-8 text-gray-500">
        <i class="fa-solid fa-utensils text-4xl mb-3 text-gray-300"></i>
        <p class="font-medium">No meals logged today</p>
        <p class="text-sm">Add meals from the Meals page or scan products</p>
      </div>
    `;
    return;
  }
  
    let box = "";
  
  for (let i = 0; i < loggedMeals.length; i++) {
    let meal = loggedMeals[i];
    
   box += `
  <div class="bg-gray-800 rounded-lg p-3 flex items-center gap-3">

    <img src="${meal.image}" 
         alt="${meal.name}" 
         class="w-16 h-16 rounded-lg object-cover">

    <div class="flex-1">
      <h5 class="font-semibold text-white text-sm mb-1">${meal.name}</h5>
      <div class="flex items-center gap-2 text-xs text-gray-400">
        <span>${meal.servings}</span>
        <span>•</span>
        <span class="text-emerald-400">Recipe</span>
      </div>
      <div class="text-xs text-gray-500 mt-1">${meal.time}</div>
    </div>

    <div class="text-right">
      <div class="text-2xl font-bold text-emerald-400 mb-1">${meal.calories}</div>
      <div class="text-xs text-gray-500">kcal</div>
    </div>

    <div class="flex gap-3 text-xs">
      <div class="text-center">
        <div class="font-semibold text-blue-400">${meal.protein}g</div>
        <div class="text-gray-500">P</div>
      </div>
      <div class="text-center">
        <div class="font-semibold text-amber-400">${meal.carbs}g</div>
        <div class="text-gray-500">C</div>
      </div>
      <div class="text-center">
        <div class="font-semibold text-purple-400">${meal.fat}g</div>
        <div class="text-gray-500">F</div>
      </div>
    </div>

    <button 
      onclick="deleteMeal(${i})"
      class="ml-2 text-gray-400 hover:text-red-500 transition">
      <i class="fa-solid fa-trash"></i>
    </button>

  </div>
`;
  }
  
  container.innerHTML = box;
}

window.deleteMeal = function (index) {
  let meal = loggedMeals[index];

  currentTotals.calories -= meal.calories;
  currentTotals.protein -= meal.protein;
  currentTotals.carbs -= meal.carbs;
  currentTotals.fat -= meal.fat;

  loggedMeals.splice(index, 1);

  saveTotalsToStorage();
  updateProgressBars();
  DisplayLoggedMeals();
}