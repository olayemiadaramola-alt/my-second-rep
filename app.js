/* Premium Smoothie Maker - Advanced JavaScript with Glass Morphism UI - FIXED */

// Application Configuration
const APP_CONFIG = {
    api: {
        key: '5a9058e8-da5d-41e3-9272-14010d763c41',
        baseUrl: 'https://api.chefgpt.ai/v1',
        timeout: 30000
    },
    smoothieTypes: {
        quick: { name: 'Quick & Easy', icon: '⚡', description: 'Simple 3-4 ingredient smoothies ready in 2 minutes' },
        protein: { name: 'Protein Power', icon: '💪', description: 'High-protein smoothies for fitness and recovery' },
        detox: { name: 'Detox Green', icon: '🌱', description: 'Nutrient-dense green smoothies for cleansing' }
    },
    calorieRange: { min: 100, max: 800, default: 350 },
    dietaryFilters: ['vegan', 'keto', 'dairy-free', 'gluten-free', 'nut-free']
};

// Application State
class SmoothieApp {
    constructor() {
        this.state = {
            selectedType: 'quick',
            calorieTarget: 350,
            dietaryFilters: [],
            currentRecipe: null,
            isFlipped: false,
            favorites: this.loadFavorites()
        };
        
        this.elements = {};
        this.isGenerating = false;
        this.init();
    }

    // Initialize the application
    init() {
        this.cacheElements();
        this.setupEventListeners();
        this.initializeSlider();
        this.setupAnimations();
        console.log('🚀 Premium Smoothie Maker initialized');
    }

    // Cache DOM elements for performance
    cacheElements() {
        this.elements = {
            // Smoothie type cards
            smoothieCards: document.querySelectorAll('.smoothie-type-card'),
            
            // Calorie slider
            calorieSlider: document.getElementById('calorieSlider'),
            calorieValue: document.getElementById('calorieValue'),
            
            // Dietary filters
            filterPills: document.querySelectorAll('.filter-pill'),
            
            // Generate button and loading
            generateBtn: document.getElementById('generateBtn'),
            loadingAnimation: document.getElementById('loadingAnimation'),
            btnContent: document.querySelector('.btn-content'),
            
            // Recipe sections
            recipeSection: document.getElementById('recipeSection'),
            recipeContainer: document.getElementById('recipeContainer'),
            recipeCard: document.getElementById('recipeCard'),
            
            // Recipe content
            recipeName: document.getElementById('recipeName'),
            recipeCalories: document.getElementById('recipeCalories'),
            recipeTime: document.getElementById('recipeTime'),
            ingredientsList: document.getElementById('ingredientsList'),
            instructionsText: document.getElementById('instructionsText'),
            
            // Card actions
            flipBtn: document.getElementById('flipBtn'),
            favoriteBtn: document.getElementById('favoriteBtn'),
            backBtn: document.getElementById('backBtn'),
            
            // Nutrition (back of card)
            nutritionCalories: document.getElementById('nutritionCalories'),
            nutritionProtein: document.getElementById('nutritionProtein'),
            nutritionCarbs: document.getElementById('nutritionCarbs'),
            nutritionFat: document.getElementById('nutritionFat'),
            benefitsList: document.getElementById('benefitsList'),
            
            // Bottom actions
            generateAnotherBtn: document.getElementById('generateAnotherBtn'),
            shareBtn: document.getElementById('shareBtn'),
            
            // Error handling
            errorContainer: document.getElementById('errorContainer'),
            errorMessage: document.getElementById('errorMessage'),
            retryBtn: document.getElementById('retryBtn'),
            
            // Success overlay
            successOverlay: document.getElementById('successOverlay')
        };
    }

    // Setup all event listeners
    setupEventListeners() {
        // Smoothie type selection
        this.elements.smoothieCards.forEach(card => {
            card.addEventListener('click', () => this.selectSmoothieType(card));
        });

        // Calorie slider
        this.elements.calorieSlider.addEventListener('input', (e) => {
            this.updateCalorieDisplay(e.target.value);
        });

        // Dietary filters
        this.elements.filterPills.forEach(pill => {
            pill.addEventListener('click', () => this.toggleDietaryFilter(pill));
        });

        // Main generate button
        this.elements.generateBtn.addEventListener('click', () => this.generateSmoothie());

        // Recipe card interactions - FIXED
        if (this.elements.flipBtn) {
            this.elements.flipBtn.addEventListener('click', () => this.flipCard());
        }
        if (this.elements.backBtn) {
            this.elements.backBtn.addEventListener('click', () => this.flipCard());
        }
        if (this.elements.favoriteBtn) {
            this.elements.favoriteBtn.addEventListener('click', () => this.toggleFavorite());
        }

        // Bottom actions
        if (this.elements.generateAnotherBtn) {
            this.elements.generateAnotherBtn.addEventListener('click', () => this.generateSmoothie());
        }
        if (this.elements.shareBtn) {
            this.elements.shareBtn.addEventListener('click', () => this.shareRecipe());
        }
        if (this.elements.retryBtn) {
            this.elements.retryBtn.addEventListener('click', () => this.generateSmoothie());
        }

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));

        // Success overlay click to close
        if (this.elements.successOverlay) {
            this.elements.successOverlay.addEventListener('click', () => {
                this.elements.successOverlay.classList.add('hidden');
            });
        }
    }

    // Initialize calorie slider
    initializeSlider() {
        this.updateCalorieDisplay(this.state.calorieTarget);
        this.elements.calorieSlider.value = this.state.calorieTarget;
    }

    // Setup advanced animations and effects
    setupAnimations() {
        // Add hover effects to glass cards
        const glassCards = document.querySelectorAll('.glass-card');
        glassCards.forEach(card => {
            card.addEventListener('mouseenter', () => {
                card.style.transform = 'translateY(-4px) rotateX(5deg)';
            });
            card.addEventListener('mouseleave', () => {
                card.style.transform = 'translateY(0) rotateX(0)';
            });
        });

        // Parallax effect on scroll
        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            const backgroundOverlay = document.querySelector('.background-overlay');
            if (backgroundOverlay) {
                backgroundOverlay.style.transform = `translateY(${scrolled * 0.1}px)`;
            }
        });
    }

    // Select smoothie type
    selectSmoothieType(selectedCard) {
        // Remove active class from all cards
        this.elements.smoothieCards.forEach(card => {
            card.classList.remove('active');
        });
        
        // Add active class to selected card
        selectedCard.classList.add('active');
        
        // Update state
        this.state.selectedType = selectedCard.dataset.type;
        
        // Add selection animation
        selectedCard.style.transform = 'scale(1.05)';
        setTimeout(() => {
            selectedCard.style.transform = '';
        }, 200);

        console.log(`Selected smoothie type: ${this.state.selectedType}`);
    }

    // Update calorie display with animation
    updateCalorieDisplay(value) {
        this.state.calorieTarget = parseInt(value);
        
        // Animate the number change
        this.animateNumber(this.elements.calorieValue, parseInt(value), 300);
        
        // Update slider glow intensity based on value
        const percentage = (value - APP_CONFIG.calorieRange.min) / 
                          (APP_CONFIG.calorieRange.max - APP_CONFIG.calorieRange.min);
        
        const glowIntensity = 0.2 + (percentage * 0.6);
        this.elements.calorieSlider.style.boxShadow = 
            `0 0 ${20 + (percentage * 20)}px rgba(0, 255, 136, ${glowIntensity})`;
    }

    // Animate number transitions
    animateNumber(element, target, duration) {
        const start = parseInt(element.textContent) || 0;
        const change = target - start;
        const startTime = performance.now();

        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing function
            const easeOut = 1 - Math.pow(1 - progress, 3);
            
            const current = Math.round(start + (change * easeOut));
            element.textContent = current;

            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };

        requestAnimationFrame(animate);
    }

    // Toggle dietary filter
    toggleDietaryFilter(pill) {
        const filter = pill.dataset.filter;
        
        pill.classList.toggle('active');
        
        if (this.state.dietaryFilters.includes(filter)) {
            this.state.dietaryFilters = this.state.dietaryFilters.filter(f => f !== filter);
        } else {
            this.state.dietaryFilters.push(filter);
        }

        // Add pulse animation
        pill.style.transform = 'scale(0.95)';
        setTimeout(() => {
            pill.style.transform = '';
        }, 150);

        console.log('Dietary filters:', this.state.dietaryFilters);
    }

    // Main smoothie generation function
    async generateSmoothie() {
        if (this.isGenerating) return;
        
        this.isGenerating = true;
        
        try {
            this.showLoadingState();
            this.hideResults();
            
            // Generate recipe using AI or fallback
            const recipe = await this.callSmoothieAPI();
            
            if (recipe) {
                await this.displayRecipe(recipe);
                this.showSuccessAnimation();
            } else {
                throw new Error('No recipe received');
            }
            
        } catch (error) {
            console.error('Generation error:', error);
            this.showError(this.getErrorMessage(error));
        } finally {
            this.hideLoadingState();
            this.isGenerating = false;
        }
    }

    // Call AI API for recipe generation
    async callSmoothieAPI() {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), APP_CONFIG.api.timeout);

        try {
            const prompt = this.buildPrompt();
            
            const response = await fetch(`${APP_CONFIG.api.baseUrl}/generate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${APP_CONFIG.api.key}`,
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    prompt: prompt,
                    max_tokens: 800,
                    temperature: 0.7,
                    format: 'json'
                }),
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                throw new Error(`API Error: ${response.status}`);
            }

            const data = await response.json();
            return this.parseAPIResponse(data);

        } catch (error) {
            clearTimeout(timeoutId);
            
            if (error.name === 'AbortError') {
                throw new Error('Request timeout');
            }
            
            // Fallback to generated recipes
            console.warn('API failed, using fallback:', error.message);
            await this.delay(1500); // Show loading animation
            return this.generateFallbackRecipe();
        }
    }

    // Build AI prompt based on user preferences
    buildPrompt() {
        const typeInfo = APP_CONFIG.smoothieTypes[this.state.selectedType];
        const filters = this.state.dietaryFilters.join(', ');
        
        return `Create a ${typeInfo.name.toLowerCase()} smoothie recipe with these requirements:
        - Exactly ${this.state.calorieTarget} calories or less
        - ${typeInfo.description}
        ${filters ? `- Must be: ${filters}` : ''}
        
        Provide response as JSON with:
        {
            "name": "Recipe name",
            "calories": ${this.state.calorieTarget},
            "prepTime": "2-5 min",
            "ingredients": [{"item": "ingredient", "amount": "measurement"}],
            "instructions": "Step by step instructions",
            "nutrition": {"protein": "Xg", "carbs": "Xg", "fat": "Xg"},
            "benefits": ["benefit1", "benefit2", "benefit3"]
        }`;
    }

    // Parse API response
    parseAPIResponse(data) {
        try {
            let recipeData = data.choices?.[0]?.message?.content || data.recipe || data;
            
            if (typeof recipeData === 'string') {
                recipeData = JSON.parse(recipeData);
            }
            
            return recipeData;
        } catch (error) {
            console.error('Parse error:', error);
            return this.generateFallbackRecipe();
        }
    }

    // Generate high-quality fallback recipes
    generateFallbackRecipe() {
        const recipeTemplates = {
            quick: [
                {
                    name: "Lightning Banana Berry",
                    ingredients: [
                        { item: "Banana", amount: "1 medium" },
                        { item: "Frozen mixed berries", amount: "1/2 cup" },
                        { item: "Greek yogurt", amount: "1/3 cup" },
                        { item: "Honey", amount: "1 tsp" }
                    ],
                    benefits: ["Quick energy boost", "High in antioxidants", "Supports digestion"]
                },
                {
                    name: "Tropical Flash",
                    ingredients: [
                        { item: "Pineapple chunks", amount: "1/2 cup" },
                        { item: "Mango chunks", amount: "1/3 cup" },
                        { item: "Coconut milk", amount: "1/2 cup" },
                        { item: "Lime juice", amount: "1 tbsp" }
                    ],
                    benefits: ["Vitamin C powerhouse", "Natural electrolytes", "Immune system support"]
                }
            ],
            protein: [
                {
                    name: "Muscle Builder Supreme",
                    ingredients: [
                        { item: "Vanilla protein powder", amount: "1 scoop" },
                        { item: "Banana", amount: "1 medium" },
                        { item: "Peanut butter", amount: "1 tbsp" },
                        { item: "Almond milk", amount: "1 cup" },
                        { item: "Oats", amount: "1/4 cup" }
                    ],
                    benefits: ["25g+ protein", "Post-workout recovery", "Sustained energy release"]
                },
                {
                    name: "Chocolate Power Punch",
                    ingredients: [
                        { item: "Chocolate protein powder", amount: "1 scoop" },
                        { item: "Banana", amount: "1/2 medium" },
                        { item: "Cocoa powder", amount: "1 tbsp" },
                        { item: "Oat milk", amount: "3/4 cup" },
                        { item: "Chia seeds", amount: "1 tbsp" }
                    ],
                    benefits: ["High protein content", "Rich in fiber", "Antioxidant boost"]
                }
            ],
            detox: [
                {
                    name: "Green Goddess Cleanse",
                    ingredients: [
                        { item: "Fresh spinach", amount: "2 cups" },
                        { item: "Cucumber", amount: "1/2 medium" },
                        { item: "Green apple", amount: "1/2 medium" },
                        { item: "Lemon juice", amount: "2 tbsp" },
                        { item: "Ginger", amount: "1 inch piece" }
                    ],
                    benefits: ["Liver detoxification", "Anti-inflammatory", "Alkalizing properties"]
                },
                {
                    name: "Emerald Energy Elixir",
                    ingredients: [
                        { item: "Kale leaves", amount: "1 cup" },
                        { item: "Pineapple", amount: "1/2 cup" },
                        { item: "Celery stalks", amount: "2 medium" },
                        { item: "Coconut water", amount: "1 cup" },
                        { item: "Mint leaves", amount: "8-10" }
                    ],
                    benefits: ["Natural detoxification", "Hydrating properties", "Digestive support"]
                }
            ]
        };

        const typeRecipes = recipeTemplates[this.state.selectedType];
        const selectedRecipe = typeRecipes[Math.floor(Math.random() * typeRecipes.length)];
        
        // Apply dietary filters
        const filteredIngredients = this.applyDietaryFilters(selectedRecipe.ingredients);
        
        return {
            ...selectedRecipe,
            ingredients: filteredIngredients,
            calories: Math.min(this.state.calorieTarget, this.calculateCalories(filteredIngredients)),
            prepTime: this.state.selectedType === 'quick' ? '2 min' : '3-4 min',
            instructions: `Add all ingredients to a high-speed blender. Blend on high for 60-90 seconds until smooth and creamy. Add ice cubes if desired for thickness. Pour into a glass and enjoy immediately for maximum nutrition and flavor.`,
            nutrition: this.calculateNutrition(filteredIngredients),
            difficulty: this.state.selectedType === 'quick' ? 'Beginner' : 'Intermediate'
        };
    }

    // Apply dietary filters to ingredients
    applyDietaryFilters(ingredients) {
        return ingredients.map(ingredient => {
            let modifiedIngredient = { ...ingredient };
            
            // Apply substitutions based on dietary filters
            this.state.dietaryFilters.forEach(filter => {
                switch (filter) {
                    case 'vegan':
                        if (ingredient.item.toLowerCase().includes('yogurt')) {
                            modifiedIngredient.item = 'Coconut yogurt';
                        }
                        if (ingredient.item.toLowerCase().includes('honey')) {
                            modifiedIngredient.item = 'Maple syrup';
                        }
                        break;
                    case 'dairy-free':
                        if (ingredient.item.toLowerCase().includes('milk') && !ingredient.item.toLowerCase().includes('coconut') && !ingredient.item.toLowerCase().includes('almond')) {
                            modifiedIngredient.item = 'Oat milk';
                        }
                        break;
                    case 'nut-free':
                        if (ingredient.item.toLowerCase().includes('almond')) {
                            modifiedIngredient.item = 'Oat milk';
                        }
                        if (ingredient.item.toLowerCase().includes('peanut')) {
                            modifiedIngredient.item = 'Sunflower seed butter';
                        }
                        break;
                }
            });
            
            return modifiedIngredient;
        });
    }

    // Calculate estimated calories
    calculateCalories(ingredients) {
        const calorieEstimates = {
            'banana': 105, 'berries': 40, 'yogurt': 100, 'milk': 80,
            'protein powder': 120, 'peanut butter': 90, 'oats': 60,
            'spinach': 7, 'apple': 52, 'pineapple': 40
        };
        
        return ingredients.reduce((total, ingredient) => {
            const key = Object.keys(calorieEstimates).find(k => 
                ingredient.item.toLowerCase().includes(k)
            );
            return total + (calorieEstimates[key] || 30);
        }, 0);
    }

    // Calculate estimated nutrition - ENHANCED
    calculateNutrition(ingredients) {
        const baseCalories = this.state.calorieTarget;
        
        // Calculate nutrition based on smoothie type and calories
        let nutrition;
        if (this.state.selectedType === 'protein') {
            nutrition = {
                protein: Math.round(baseCalories * 0.25 / 4) + 'g', // 25% of calories from protein
                carbs: Math.round(baseCalories * 0.45 / 4) + 'g',   // 45% from carbs
                fat: Math.round(baseCalories * 0.30 / 9) + 'g'      // 30% from fat
            };
        } else if (this.state.selectedType === 'detox') {
            nutrition = {
                protein: Math.round(baseCalories * 0.15 / 4) + 'g', // Lower protein
                carbs: Math.round(baseCalories * 0.70 / 4) + 'g',   // Higher carbs from fruits/veggies
                fat: Math.round(baseCalories * 0.15 / 9) + 'g'      // Lower fat
            };
        } else { // quick
            nutrition = {
                protein: Math.round(baseCalories * 0.20 / 4) + 'g',
                carbs: Math.round(baseCalories * 0.60 / 4) + 'g',
                fat: Math.round(baseCalories * 0.20 / 9) + 'g'
            };
        }
        
        return nutrition;
    }

    // Display recipe with animations - ENHANCED
    async displayRecipe(recipe) {
        this.state.currentRecipe = recipe;
        
        // Reset card state to front
        this.elements.recipeCard.classList.remove('flipped');
        this.state.isFlipped = false;
        
        // Populate recipe data
        this.elements.recipeName.textContent = recipe.name;
        this.elements.recipeCalories.textContent = `${recipe.calories} cal`;
        this.elements.recipeTime.textContent = recipe.prepTime || '3 min';
        this.elements.instructionsText.textContent = recipe.instructions;
        
        // Populate ingredients with animation
        this.elements.ingredientsList.innerHTML = '';
        recipe.ingredients.forEach((ingredient, index) => {
            setTimeout(() => {
                const li = this.createIngredientElement(ingredient);
                this.elements.ingredientsList.appendChild(li);
                
                // Animate ingredient appearance
                li.style.opacity = '0';
                li.style.transform = 'translateX(-20px)';
                
                setTimeout(() => {
                    li.style.opacity = '1';
                    li.style.transform = 'translateX(0)';
                    li.style.transition = 'all 0.3s ease';
                }, 50);
            }, index * 100);
        });
        
        // Populate nutrition data - FIXED
        if (recipe.nutrition) {
            this.elements.nutritionCalories.textContent = recipe.calories;
            this.elements.nutritionProtein.textContent = recipe.nutrition.protein;
            this.elements.nutritionCarbs.textContent = recipe.nutrition.carbs;
            this.elements.nutritionFat.textContent = recipe.nutrition.fat;
        }
        
        // Populate benefits - FIXED
        if (recipe.benefits && this.elements.benefitsList) {
            this.elements.benefitsList.innerHTML = '';
            recipe.benefits.forEach(benefit => {
                const li = document.createElement('li');
                li.textContent = benefit;
                this.elements.benefitsList.appendChild(li);
            });
        }
        
        // Reset favorite state
        this.updateFavoriteButton();
        
        // Show recipe container with animation
        this.showRecipeCard();
    }

    // Create ingredient element
    createIngredientElement(ingredient) {
        const li = document.createElement('li');
        li.className = 'ingredient-item';
        li.innerHTML = `
            <span class="ingredient-name">${ingredient.item}</span>
            <span class="ingredient-amount">${ingredient.amount}</span>
        `;
        return li;
    }

    // Flip recipe card - FIXED
    flipCard() {
        if (!this.elements.recipeCard) return;
        
        this.elements.recipeCard.classList.toggle('flipped');
        this.state.isFlipped = !this.state.isFlipped;
        
        // Visual feedback
        const currentScale = this.elements.recipeCard.style.transform.includes('scale') ? 1 : 1;
        this.elements.recipeCard.style.transform = `${this.elements.recipeCard.style.transform} scale(0.98)`;
        
        setTimeout(() => {
            this.elements.recipeCard.style.transform = this.elements.recipeCard.style.transform.replace(' scale(0.98)', '');
        }, 150);
        
        console.log('Card flipped:', this.state.isFlipped ? 'to back' : 'to front');
    }

    // Update favorite button state
    updateFavoriteButton() {
        if (!this.state.currentRecipe || !this.elements.favoriteBtn) return;
        
        const isFavorite = this.state.favorites.some(fav => fav.name === this.state.currentRecipe.name);
        const heartIcon = this.elements.favoriteBtn.querySelector('.heart-icon');
        
        if (isFavorite) {
            this.elements.favoriteBtn.classList.add('active');
            if (heartIcon) heartIcon.textContent = '❤️';
        } else {
            this.elements.favoriteBtn.classList.remove('active');
            if (heartIcon) heartIcon.textContent = '🤍';
        }
    }

    // Toggle favorite status
    toggleFavorite() {
        if (!this.state.currentRecipe) return;
        
        const heartIcon = this.elements.favoriteBtn.querySelector('.heart-icon');
        const isCurrentlyFavorite = this.elements.favoriteBtn.classList.contains('active');
        
        if (isCurrentlyFavorite) {
            // Remove from favorites
            this.elements.favoriteBtn.classList.remove('active');
            if (heartIcon) heartIcon.textContent = '🤍';
            this.state.favorites = this.state.favorites.filter(fav => fav.name !== this.state.currentRecipe.name);
        } else {
            // Add to favorites
            this.elements.favoriteBtn.classList.add('active');
            if (heartIcon) heartIcon.textContent = '❤️';
            this.state.favorites.push({...this.state.currentRecipe, savedAt: Date.now()});
        }
        
        // Animate heart
        if (heartIcon) {
            heartIcon.style.transform = 'scale(1.5)';
            setTimeout(() => {
                heartIcon.style.transform = 'scale(1)';
            }, 200);
        }
        
        // Save to localStorage
        this.saveFavorites();
        
        console.log('Favorites updated:', this.state.favorites.length);
    }

    // Share recipe functionality
    async shareRecipe() {
        if (!this.state.currentRecipe) return;
        
        const shareData = {
            title: `${this.state.currentRecipe.name} - Smoothie Recipe`,
            text: `Check out this amazing ${this.state.currentRecipe.calories}-calorie smoothie recipe!`,
            url: window.location.href
        };
        
        try {
            if (navigator.share) {
                await navigator.share(shareData);
            } else {
                // Fallback to clipboard
                await navigator.clipboard.writeText(
                    `${shareData.title}\n${shareData.text}\n${shareData.url}`
                );
                this.showToast('Recipe copied to clipboard!');
            }
        } catch (error) {
            console.log('Share failed:', error);
            this.showToast('Recipe details copied!');
        }
    }

    // Show success animation
    showSuccessAnimation() {
        this.elements.successOverlay.classList.remove('hidden');
        
        // Auto-hide after 3 seconds
        setTimeout(() => {
            this.elements.successOverlay.classList.add('hidden');
        }, 3000);
    }

    // Show loading state
    showLoadingState() {
        this.elements.generateBtn.style.pointerEvents = 'none';
        this.elements.btnContent.style.opacity = '0';
        this.elements.loadingAnimation.classList.remove('hidden');
        
        // Add pulsing effect to button
        this.elements.generateBtn.style.animation = 'pulse 2s infinite';
    }

    // Hide loading state
    hideLoadingState() {
        this.elements.generateBtn.style.pointerEvents = '';
        this.elements.btnContent.style.opacity = '1';
        this.elements.loadingAnimation.classList.add('hidden');
        this.elements.generateBtn.style.animation = '';
    }

    // Show recipe card
    showRecipeCard() {
        this.elements.errorContainer.classList.add('hidden');
        this.elements.recipeContainer.classList.remove('hidden');
        
        // Smooth scroll to recipe
        setTimeout(() => {
            this.elements.recipeSection.scrollIntoView({ 
                behavior: 'smooth', 
                block: 'center' 
            });
        }, 300);
    }

    // Show error message
    showError(message) {
        this.elements.errorMessage.textContent = message;
        this.elements.recipeContainer.classList.add('hidden');
        this.elements.errorContainer.classList.remove('hidden');
        
        setTimeout(() => {
            this.elements.recipeSection.scrollIntoView({ 
                behavior: 'smooth', 
                block: 'center' 
            });
        }, 100);
    }

    // Hide all results
    hideResults() {
        this.elements.recipeContainer.classList.add('hidden');
        this.elements.errorContainer.classList.add('hidden');
    }

    // Handle keyboard shortcuts
    handleKeyboard(e) {
        switch (e.key) {
            case 'Enter':
                if (e.ctrlKey || e.metaKey) {
                    this.generateSmoothie();
                }
                break;
            case ' ':
                if (this.state.currentRecipe && e.target === document.body) {
                    e.preventDefault();
                    this.flipCard();
                }
                break;
            case 'f':
                if (e.ctrlKey && this.state.currentRecipe) {
                    e.preventDefault();
                    this.toggleFavorite();
                }
                break;
        }
    }

    // Get user-friendly error message
    getErrorMessage(error) {
        const errorMap = {
            'Request timeout': 'Request took too long. Please check your connection and try again.',
            'API Error: 401': 'Authentication failed. Please try again later.',
            'API Error: 429': 'Too many requests. Please wait a moment and try again.',
            'API Error: 500': 'Server error. Please try again later.',
            'Failed to fetch': 'Network error. Please check your internet connection.'
        };
        
        const message = error.message || 'Unknown error';
        return errorMap[message] || 'Unable to generate recipe. Please try again.';
    }

    // Show toast notification
    showToast(message) {
        const toast = document.createElement('div');
        toast.className = 'toast-notification';
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--glass-bg);
            color: var(--text-light);
            padding: 12px 20px;
            border-radius: 8px;
            backdrop-filter: var(--backdrop-blur);
            border: 1px solid var(--glass-border);
            z-index: 1000;
            animation: slideInRight 0.3s ease;
        `;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.remove();
        }, 3000);
    }

    // Load favorites from localStorage
    loadFavorites() {
        try {
            const saved = localStorage.getItem('smoothie-favorites');
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.warn('Could not load favorites:', error);
            return [];
        }
    }

    // Save favorites to localStorage
    saveFavorites() {
        try {
            localStorage.setItem('smoothie-favorites', JSON.stringify(this.state.favorites));
        } catch (error) {
            console.warn('Could not save favorites:', error);
        }
    }

    // Utility: Delay function
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Additional CSS animations via JavaScript
const additionalStyles = `
    @keyframes pulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.02); }
    }
    
    @keyframes slideInRight {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    .ingredient-item {
        transition: all 0.3s ease;
    }
`;

// Inject additional styles
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.smoothieApp = new SmoothieApp();
});

// Export for testing (if needed)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SmoothieApp;
}