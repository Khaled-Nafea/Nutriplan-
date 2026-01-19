/* ============ Products DOM ============ */
let productCategoriesContainer = document.getElementById('product-categories');
let productsGrid = document.getElementById('products-grid');
let productsCount = document.getElementById('products-count');
let searchInput = document.getElementById('product-search-input');
let searchBtn = document.getElementById('search-product-btn');   
let barcodeInput = document.getElementById('barcode-input');
let lookupBtn = document.getElementById('lookup-barcode-btn');
let allProducts = [];
let currentProducts = [];

/* ============ Products API ============ */
async function getCategories() {
    try {
        let res = await fetch(`https://nutriplan-api.vercel.app/api/products/categories`);
        let data = await res.json();
        
        displayCategories(data.results);
    } catch (error) {
        console.log(error);
    }
}

async function getProducts(productName) {
    try {
        let categoryName = productName.replace('en:', '').trim();
        categoryName = categoryName.toLowerCase().replace(/\s+/g, '-');
        
        let res = await fetch(`https://nutriplan-api.vercel.app/api/products/category/${categoryName}`);
        let data = await res.json();
        
        displayProducts(data.results);
        allProducts = data.results;
        } catch (error) {
        console.log('Error fetching products:', error);
    }
}

async function searchProducts(searchValue, page = 1, limit = 24) {
    try {
        let res = await fetch(`https://nutriplan-api.vercel.app/api/products/search?q=${encodeURIComponent(searchValue)}&page=${page}&limit=${limit}`);
        let data = await res.json();
        
        displayProducts(data.results);
        allProducts = data.results;
    } catch (error) {
        console.log('Error searching products:', error);

         productsGrid.innerHTML = `
            <div class="col-span-full text-center py-12">
                <i class="fa-solid fa-circle-xmark text-6xl text-red-400 mb-4"></i>
                <p class="text-gray-500 text-lg">No product found with this name</p>
            </div>
        `;
    }
}

async function getProductByBarcode(barcode) {
    try {
        let res = await fetch(`https://nutriplan-api.vercel.app/api/products/barcode/${barcode}`);
        let data = await res.json();

        displayProducts([data.result]);
        allProducts = data.result;
    } catch (error) {
        productsGrid.innerHTML = `
            <div class="col-span-full text-center py-12">
                <i class="fa-solid fa-circle-xmark text-6xl text-red-400 mb-4"></i>
                <p class="text-gray-500 text-lg">No product found with this barcode</p>
            </div>
        `;
    }
}

/* ============ Products Functions ============ */
function displayCategories(categories) {
  let colors = [
    { bg: "#d1fae5", text: "#047857" },
    { bg: "#dbeafe", text: "#1d4ed8" },
    { bg: "#fef3c7", text: "#b45309" },
    { bg: "#f3e8ff", text: "#7e22ce" },
    { bg: "#ffe4e6", text: "#be123c" },
    { bg: "#cffafe", text: "#0e7490" },
    { bg: "#fce7f3", text: "#be185d" },
    { bg: "#e0e7ff", text: "#4f46e5" },
  ];
  let icons = [
    "fa-cookie",
    "fa-glass-water",
    "fa-bread-slice",
    "fa-ice-cream",
    "fa-cheese",
    "fa-apple-whole",
    "fa-burger",
    "fa-mug-hot",
  ];

  let box = "";

  for (let i = 0; i < 8 && i < categories.length; i++) {
    let category = categories[i];
    let color = colors[i];
    let icon = icons[i];

    box += `
        <button
            class="product-category-btn"
            style="padding: 0.5rem 1rem;
                background-color: ${color.bg};
                color: ${color.text};
                border-radius: 0.5rem;
                font-size: 0.875rem;
                font-weight: 500;
                white-space: nowrap;
                border: none;
                cursor: pointer;
                transition: all 0.2s;
            "
            data-category-id="${category.id}"
            onmouseover="this.style.opacity='0.8'"
            onmouseout="this.style.opacity='1'">
            <i class="fa-solid ${icon}" style="margin-right: 0.375rem;"></i>${category.name}
        </button>
    `;
}

  productCategoriesContainer.innerHTML = box;

  addCategoryClickEvents();
}

function displayProducts(products) {
    productsCount.textContent = `Found ${products.length} products`;
    currentProducts = products;

    let box = '';
    
    let productsToShow = products.slice(0, 20);
    
    productsToShow.forEach(product => {
        let nutriScoreColor = 'bg-gray-500';

        if (product.nutritionGrade === 'a') nutriScoreColor = 'bg-green-500';
        else if (product.nutritionGrade === 'b') nutriScoreColor = 'bg-lime-500';
        else if (product.nutritionGrade === 'c') nutriScoreColor = 'bg-yellow-500';
        else if (product.nutritionGrade === 'd') nutriScoreColor = 'bg-orange-500';
        else if (product.nutritionGrade === 'e') nutriScoreColor = 'bg-red-500';

       
        let novaColor = 'bg-gray-500';

        if (product.novaGroup === 1) novaColor = 'bg-green-500';
        else if (product.novaGroup === 2) novaColor = 'bg-lime-500';
        else if (product.novaGroup === 3) novaColor = 'bg-orange-500';
        else if (product.novaGroup === 4) novaColor = 'bg-red-500';
        
        box += `
            <div class="product-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group"
                data-barcode="${product.barcode || ''}">
                <div class="relative h-40 bg-gray-100 flex items-center justify-center overflow-hidden">
                    <img 
                        class="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300"
                        src="${product.image || 'https://placehold.co/300x200/e5e7eb/6b7280?text=No+Image'}" 
                        alt="${product.name || 'Product'}"
                        loading="lazy"
                        onerror="this.src='https://placehold.co/300x200/e5e7eb/6b7280?text=No+Image'"
                    >
                    
                 ${product.nutritionGrade ? `<div class="absolute top-2 left-2 ${nutriScoreColor} text-white text-xs font-bold px-2 py-1 rounded uppercase">
                 Nutri-Score ${product.nutritionGrade === 'unknown' ? 'UNKNOWN' : product.nutritionGrade.toUpperCase()}
                 </div>` : ''}
                    
                 ${product.novaGroup ? `<div class="absolute top-2 right-2 ${novaColor} text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center" title="NOVA ${product.novaGroup}">${product.novaGroup}</div>` : ''}
                </div>
                
                <div class="p-4">
                    ${product.brand ? `
                        <p class="text-xs text-emerald-600 font-semibold mb-1 truncate">
                            ${product.brand}
                        </p>
                    ` : ''}
                    
                    <h3 class="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-emerald-600 transition-colors">
                        ${product.name || 'Unknown Product'}
                    </h3>

                    <div class="flex items-center gap-3 text-xs text-gray-500 mb-3">
                        ${product.nutrients?.calories ? `<span><i class="fa-solid fa-fire mr-1"></i>${product.nutrients.calories} kcal/100g</span>` : ''}
                    </div>

                    <div class="grid grid-cols-4 gap-1 text-center">
                        <div class="bg-emerald-50 rounded p-1.5">
                            <p class="text-xs font-bold text-emerald-700">${product.nutrients?.protein || '0'}g</p>
                            <p class="text-[10px] text-gray-500">Protein</p>
                        </div>
                        <div class="bg-blue-50 rounded p-1.5">
                            <p class="text-xs font-bold text-blue-700">${product.nutrients?.carbs || '0'}g</p>
                            <p class="text-[10px] text-gray-500">Carbs</p>
                        </div>
                        <div class="bg-purple-50 rounded p-1.5">
                            <p class="text-xs font-bold text-purple-700">${product.nutrients?.fat || '0'}g</p>
                            <p class="text-[10px] text-gray-500">Fat</p>
                        </div>
                        <div class="bg-orange-50 rounded p-1.5">
                            <p class="text-xs font-bold text-orange-700">${product.nutrients?.sugar || '0'}g</p>
                            <p class="text-[10px] text-gray-500">Sugar</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });

    if (productsToShow.length === 0) {
        box = `
            <div class="col-span-full text-center py-12">
                <i class="fa-solid fa-box-open text-6xl text-gray-300 mb-4"></i>
                <p class="text-gray-500 text-lg">No products found in this category</p>
            </div>
        `;
    }

    productsGrid.innerHTML = box;
    
}

function addCategoryClickEvents() {
    let categoryButtons = document.querySelectorAll('.product-category-btn');
    
    categoryButtons.forEach(btn => {
        btn.addEventListener('click', function() {

            productsGrid.innerHTML = `
                <div class="col-span-full text-center py-12">
                    <i class="fa-solid fa-spinner fa-spin text-6xl text-emerald-500 mb-4"></i>
                    <p class="text-gray-500 text-lg">Loading products...</p>
                </div>
            `;
            
            let categoryId = this.getAttribute('data-category-id');
            getProducts(categoryId);
        });
    });
}

function initProductSearch() {

    searchBtn.addEventListener('click', () => {
        let serchValue = searchInput.value.trim();

        if (!serchValue) return;

        productsGrid.innerHTML = `
            <div class="col-span-full text-center py-12">
                <i class="fa-solid fa-spinner fa-spin text-6xl text-emerald-500 mb-4"></i>
                <p class="text-gray-500 text-lg">Searching products...</p>
            </div>
        `;

        searchProducts(serchValue, 1, 24);
    });
}

function initBarcodeLookup() {

    if (!barcodeInput || !lookupBtn) return;

    lookupBtn.addEventListener('click', () => {
        let barcode = barcodeInput.value.trim();

        if (!barcode) return;

        productsGrid.innerHTML = `
            <div class="col-span-full text-center py-12">
                <i class="fa-solid fa-spinner fa-spin text-6xl text-amber-500 mb-4"></i>
                <p class="text-gray-500 text-lg">Looking up barcode...</p>
            </div>
        `;

        getProductByBarcode(barcode);
    });

    barcodeInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            lookupBtn.click();
        }
    });
}

function filterByNutriScore(grade) {
    let filteredProducts;

    if (grade === '') {
        filteredProducts = allProducts;
    } else {
        filteredProducts = allProducts.filter(product => {
            return product.nutritionGrade === grade;
        });
    }

    displayProducts(filteredProducts);
}

function initNutriScoreFilter() {
    let buttons = document.querySelectorAll('.nutri-score-filter');

    buttons.forEach(btn => {
        btn.addEventListener('click', function () {
            let grade = this.getAttribute('data-grade');
            filterByNutriScore(grade);
        });
    });
}

function showEmptyState() {
    productsCount.textContent = 'Found 0 products';

    productsGrid.innerHTML = `
        <div class="col-span-full flex flex-col items-center justify-center py-24 text-center">
            <div class="w-16 h-16 mb-6 flex items-center justify-center rounded-full bg-gray-800">
                <i class="fa-solid fa-box-open text-2xl text-gray-400"></i>
            </div>
            <h3 class="text-xl font-semibold text-gray-200 mb-2">
                No products to display
            </h3>
            <p class="text-gray-400">
                Search for a product or browse by category
            </p>
        </div>
    `;
}


export { getCategories, addCategoryClickEvents, initProductSearch, initBarcodeLookup, initNutriScoreFilter, showEmptyState };