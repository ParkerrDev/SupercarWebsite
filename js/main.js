document.addEventListener('alpine:init', () => {
    Alpine.directive('include', (el, { expression }) => {
        const templatePath = expression.replace(/['"]/g, ''); // Remove quotes if present
        fetch(templatePath)
            .then(response => {
                if (!response.ok) {
                    throw new Error(`Failed to load template: ${response.statusText}`);
                }
                return response.text();
            })
            .then(html => {
                el.outerHTML = html;
            })
            .catch(error => {
                console.error('Template loading error:', error);
                el.outerHTML = `<div class="error">Failed to load template</div>`;
            });
    });
}); 

// Audio Functionality
let hasPlayed = false;
function playAudioOnce() {
    if (!hasPlayed) {
        const audio = document.getElementById("audio");
        if (audio) {
            audio.currentTime = 30;
            audio.play();
            hasPlayed = true;
        }
    }
}

// Button Animation Function
function initializeButtonAnimations() {
    const handleMouseMove = (ev) => {
        // Query for buttons on each move to ensure we catch all of them
        const all = document.querySelectorAll(".button-red");
        if (all.length > 0) {
            all.forEach((e) => {
                // Check if button is in viewport
                const rect = e.getBoundingClientRect();
                if (rect.top < window.innerHeight && rect.bottom > 0) {
                    const blob = e.querySelector(".blob");
                    const fblob = e.querySelector(".fakeblob");
                    if (blob && fblob) {
                        const rec = fblob.getBoundingClientRect();
                        blob.style.opacity = "1";

                        blob.animate(
                            [{
                                transform: `translate(${(ev.clientX - rec.left) - (rec.width / 2)}px,${(ev.clientY - rec.top) - (rec.height / 2)}px)`
                            }],
                            {
                                duration: 300,
                                fill: "forwards"
                            }
                        );
                    }
                }
            });
        }
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("resize", () => {
        handleMouseMove({ clientX: 0, clientY: 0 }); // Reset positions
    });
}

// Listen for Alpine navigation events
document.addEventListener('alpine:navigated', () => {
    initializeButtonAnimations();
});

document.addEventListener('DOMContentLoaded', () => {
    initializeButtonAnimations();
});

// Car sliding animation
document.addEventListener('DOMContentLoaded', function() {
    const carSections = document.querySelectorAll('.car-section');
    
    function handleScroll() {
        carSections.forEach(section => {
            const rect = section.getBoundingClientRect();
            const carImage = section.querySelector('.car-image');
            const isReverse = section.classList.contains('reverse');
            
            // Calculate scroll progress
            const viewportHeight = window.innerHeight;
            const scrollPercentage = 1 - (rect.top / viewportHeight);
            
            if (scrollPercentage >= 0 && scrollPercentage <= 1) {
                // Calculate slide position
                let translateX;
                if (isReverse) {
                    // Black Widow: slides right
                    translateX = -100 + (scrollPercentage * 100);
                } else {
                    // Nemesis: slides left
                    translateX = 100 - (scrollPercentage * 100);
                }
                
                carImage.style.transform = `translateX(${translateX}%)`;
                carImage.style.opacity = Math.min(1, scrollPercentage * 2);
                carImage.style.transition = 'transform 0.1s ease-out, opacity 0.1s ease-out';
            }
        });
    }

    // Add scroll event listener with throttling
    let ticking = false;
    window.addEventListener('scroll', function() {
        if (!ticking) {
            window.requestAnimationFrame(function() {
                handleScroll();
                ticking = false;
            });
            ticking = true;
        }
    });

    // Initial check
    handleScroll();
});

// Wait for Alpine to initialize
document.addEventListener('alpine:init', () => {
    // Initialize cart store globally
    Alpine.store('cart', {
        cartOpen: false,
        cartItems: JSON.parse(localStorage.getItem('cartItems')) || {
            men: [],
            women: [],
            children: []
        },

        addToCart(name, price, image, type) {
            const existingItem = this.cartItems[type].find(item => item.name === name);
            if (existingItem) {
                existingItem.quantity++;
            } else {
                this.cartItems[type].push({
                    name: name,
                    price: price,
                    image: image,
                    quantity: 1
                });
            }
            this.cartOpen = true;
            this.saveToLocalStorage();
        },

        removeFromCart(type, index) {
            this.cartItems[type].splice(index, 1);
            this.saveToLocalStorage();
        },

        updateQuantity(type, index, change) {
            this.cartItems[type][index].quantity = Math.max(1, this.cartItems[type][index].quantity + change);
            this.saveToLocalStorage();
        },

        clearCart() {
            this.cartItems = {
                men: [],
                women: [],
                children: []
            };
            this.saveToLocalStorage();
        },

        getTotal() {
            return Object.values(this.cartItems).reduce((total, typeItems) => {
                return total + typeItems.reduce((typeTotal, item) => typeTotal + (item.price * item.quantity), 0);
            }, 0).toFixed(2);
        },

        getCategoryTotal(type) {
            return this.cartItems[type].reduce((total, item) => total + (item.price * item.quantity), 0).toFixed(2);
        },

        hasItems() {
            return Object.values(this.cartItems).some(typeItems => typeItems.length > 0);
        },

        saveToLocalStorage() {
            localStorage.setItem('cartItems', JSON.stringify(this.cartItems));
        }
    });

    // Initialize configurator data
    Alpine.data('configurator', () => ({
        models: [
            {
                id: 'nemesis',
                name: 'The Nemesis',
                categories: [
                    {
                        id: 'interior',
                        name: 'Interior',
                        options: [
                            {
                                id: 'upholstery',
                                name: 'Upholstery',
                                type: 'color',
                                values: ['white', 'brown', 'black']
                            },
                            {
                                id: 'steering',
                                name: 'Steering Wheel',
                                type: 'material',
                                values: ['leather', 'wood']
                            }
                        ]
                    },
                    {
                        id: 'exterior',
                        name: 'Exterior',
                        options: [
                            {
                                id: 'paint',
                                name: 'Paint',
                                type: 'color',
                                values: ['red', 'blue', 'black']
                            },
                            {
                                id: 'wheels',
                                name: 'Wheels',
                                type: 'material',
                                values: ['sport', 'luxury']
                            }
                        ]
                    }
                ]
            },
            {
                id: 'black-widow',
                name: 'Black Widow',
                categories: [
                    {
                        id: 'interior',
                        name: 'Interior',
                        options: [
                            {
                                id: 'upholstery',
                                name: 'Upholstery',
                                type: 'color',
                                values: ['black', 'red', 'grey']
                            },
                            {
                                id: 'steering',
                                name: 'Steering Wheel',
                                type: 'material',
                                values: ['leather', 'carbon-fiber']
                            }
                        ]
                    },
                    {
                        id: 'exterior',
                        name: 'Exterior',
                        options: [
                            {
                                id: 'paint',
                                name: 'Paint',
                                type: 'color',
                                values: ['black', 'red', 'silver']
                            },
                            {
                                id: 'wheels',
                                name: 'Wheels',
                                type: 'material',
                                values: ['sport', 'track']
                            }
                        ]
                    }
                ]
            }
        ],
        selectedModel: null,
        selectedCategory: null,
        selectedOption: null,
        showInterior: true,
        showSuccessOverlay: false,
        configurations: {},
        hasChanges: false,
        categorySelections: {},
        selectedConfiguration: {},

        init() {
            // Initialize configurations with default values
            this.configurations = {};
            this.models.forEach(model => {
                this.configurations[model.id] = {};
                // Pre-initialize option values
                model.categories.forEach(category => {
                    category.options.forEach(option => {
                        this.configurations[model.id][option.id] = option.values[0];
                    });
                });
            });

            // Then load saved configurations
            const saved = localStorage.getItem('carConfigurations');
            if (saved) {
                const savedConfig = JSON.parse(saved);
                // Merge saved config with defaults
                Object.keys(savedConfig).forEach(modelId => {
                    if (this.configurations[modelId]) {
                        this.configurations[modelId] = {
                            ...this.configurations[modelId],
                            ...savedConfig[modelId]
                        };
                    }
                });
            }

            // Add watcher for view changes
            this.$watch('showInterior', (value) => {
                console.log('View changed to:', value ? 'interior' : 'exterior');
            });

            this.$watch('configurations', () => {
                localStorage.setItem('carConfigurations', JSON.stringify(this.configurations));
            }, { deep: true });

            this.loadUIState();
        },

        loadUIState() {
            const stored = localStorage.getItem('uiState');
            if (!stored) return;
            const parsed = JSON.parse(stored);
            const foundModel = this.models.find(m => m.id === parsed.selectedModel);
            if (foundModel) {
                this.selectedModel = foundModel;
                const foundCategory = foundModel.categories?.find(c => c.id === parsed.selectedCategory);
                if (foundCategory) {
                    this.selectedCategory = foundCategory;
                    const foundOption = foundCategory.options?.find(o => o.id === parsed.selectedOption);
                    if (foundOption) this.selectedOption = foundOption;
                }
            }
            if (parsed?.categorySelections) {
                this.categorySelections = parsed.categorySelections;
            }
            if (parsed?.selectedConfiguration) {
                this.selectedConfiguration = parsed.selectedConfiguration;
            }
        },

        persistUIState() {
            localStorage.setItem('uiState', JSON.stringify({
                selectedModel: this.selectedModel?.id,
                selectedCategory: this.selectedCategory?.id,
                selectedOption: this.selectedOption?.id,
                categorySelections: this.categorySelections,
                selectedConfiguration: this.selectedConfiguration
            }));
        },

        initConfigurator() {
            // Initialize configurations with an empty object for each model
            this.configurations = {};
            this.models.forEach(model => {
                this.configurations[model.id] = {};
                // Pre-initialize all possible options with default values
                model.categories.forEach(category => {
                    category.options.forEach(option => {
                        this.configurations[model.id][option.id] = option.values[0];
                    });
                });
            });

            // Load saved configurations if they exist
            const saved = localStorage.getItem('carConfigurations');
            if (saved) {
                const savedConfig = JSON.parse(saved);
                // Merge saved configurations with defaults
                Object.keys(savedConfig).forEach(modelId => {
                    if (this.configurations[modelId]) {
                        Object.assign(this.configurations[modelId], savedConfig[modelId]);
                    }
                });
            }
        },

        selectModel(model) {
            console.log('Selecting model:', model.name);
            if (this.selectedModel?.id === model.id) {
                this.selectedModel = null;
            } else {
                this.selectedModel = model;
                // Reset view to exterior when switching models
                this.showInterior = false;
            }
            this.selectedCategory = null;
            this.selectedOption = null;
            this.hasChanges = false;

            // Force Alpine to recognize the change
            this.$nextTick(() => {
                console.log('Model selected:', this.selectedModel?.name);
                console.log('View:', this.showInterior ? 'interior' : 'exterior');
            });

            this.persistUIState();
        },

        toggleCategory(category) {
            console.log('Toggling category:', category.name);
            this.selectedCategory = this.selectedCategory?.id === category.id ? null : category;
            this.selectedOption = null;

            const savedOptId = this.categorySelections[category.id];
            if (savedOptId) {
                const existingOpt = category.options.find(o => o.id === savedOptId);
                if (existingOpt) this.selectedOption = existingOpt;
            }

            this.persistUIState();
        },

        selectOption(option) {
            if (!this.selectedModel || !option) return;
            
            this.selectedOption = option;
            
            // Ensure the configuration object exists
            if (!this.configurations[this.selectedModel.id]) {
                this.configurations[this.selectedModel.id] = {};
            }
            
            // Set hasChanges to true whenever an option is selected
            this.hasChanges = true;

            if (this.selectedCategory) {
                this.categorySelections[this.selectedCategory.id] = option.id;
            }

            this.persistUIState();
        },

        handleOptionChange(value, optionId) {
            if (!this.selectedModel || !optionId) return;
            this.configurations[this.selectedModel.id][optionId] = value;
            this.hasChanges = true;
            this.selectedConfiguration[optionId] = value;
            this.persistUIState();
        },

        getPreviewImage() {
            if (!this.selectedModel) return '';
            const view = this.showInterior ? 'interior' : 'exterior';
            console.log('Current view:', view); // Debug log
            return `imgs/${this.selectedModel.id}-${view}.webp`;
        },

        saveConfiguration() {
            localStorage.setItem('carConfigurations', JSON.stringify(this.configurations));
            this.showSuccessOverlay = true;
            this.hasChanges = false;
            // Auto-hide overlay after 3 seconds
            setTimeout(() => {
                this.showSuccessOverlay = false;
            }, 3000);
        }
    }));

    // Initialize Alpine data and stores
    Alpine.data('mainData', () => ({
        init() {
            // Dropdown Menu Handling
            let dropdowns = document.querySelectorAll("a:has(~ ul.dropdown)");
            if (dropdowns.length > 0) {
                dropdowns.forEach(function (elem) {
                    elem.addEventListener("mouseleave", unfocus);
                });
            }

            // Expandable List Handling
            const itemHeaders = document.querySelectorAll('.item-header');
            if (itemHeaders.length > 0) {
                itemHeaders.forEach(header => {
                    header.addEventListener('click', (e) => {
                        e.stopPropagation();
                        const listItem = header.closest('.list-item');
                        if (!listItem) return;

                        const isTopLevel = listItem.parentElement?.classList.contains('expandable-list');

                        if (isTopLevel) {
                            // Close other top-level items
                            document.querySelectorAll('.expandable-list > .list-item').forEach(item => {
                                if (item !== listItem) {
                                    item.classList.remove('active');
                                    const itemHeader = item.querySelector('.item-header');
                                    if (itemHeader) itemHeader.classList.remove('expanded');
                                    const subList = item.querySelector('.sub-list');
                                    if (subList) {
                                        subList.classList.remove('expanded');
                                        subList.style.display = 'none';
                                    }
                                }
                            });

                            // Toggle current item
                            listItem.classList.toggle('active');
                            if (listItem.classList.contains('active')) {
                                header.classList.remove('expanded');
                            } else {
                                header.classList.add('expanded');
                            }
                        }

                        // Handle sub-items
                        const subList = header.nextElementSibling;
                        if (subList) {
                            header.classList.toggle('expanded');
                            subList.classList.toggle('expanded');
                            subList.style.display = subList.classList.contains('expanded') ? 'block' : 'none';
                        }
                    });
                });
            }
        },
        scrollCarousel(direction) {
            const carousel = document.querySelector('.carousel');
            const scrollAmount = 300; // Width of one product card
            
            if (direction === 'left') {
                carousel.scrollBy({
                    left: -scrollAmount,
                    behavior: 'smooth'
                });
            } else {
                carousel.scrollBy({
                    left: scrollAmount,
                    behavior: 'smooth'
                });
            }
        }
    }));
});

function unfocus(event) {
    event.target.blur();
}

document.addEventListener('alpine:init', () => {
    Alpine.store('nav', {
        isOpen: false,
        toggle() {
            this.isOpen = !this.isOpen;
            const sideMenu = document.getElementById('side-menu');
            const blurOverlay = document.getElementById('blur-overlay');
            const body = document.body;

            if (sideMenu && blurOverlay) {
                if (this.isOpen) {
                    sideMenu.classList.add('open');
                    blurOverlay.classList.add('active');
                    body.classList.add('no-scroll');
                    
                    // Add click event listener when menu opens
                    document.addEventListener('click', this.handleOutsideClick);
                } else {
                    sideMenu.classList.remove('open');
                    blurOverlay.classList.remove('active');
                    body.classList.remove('no-scroll');
                    
                    // Remove click event listener when menu closes
                    document.removeEventListener('click', this.handleOutsideClick);
                }
            }
        },
        handleOutsideClick(event) {
            const sideMenu = document.getElementById('side-menu');
            // Check if click is outside the side menu
            if (sideMenu && !sideMenu.contains(event.target) && 
                !event.target.matches('#menu-button, #menu-button *')) {
                Alpine.store('nav').toggle();
            }
        }
    });
});

function navData() {
    return {
        isOpaque: false,
        get currentPage() {
            const path = window.location.pathname;
            return path.split('/').pop().replace('.html', '');
        },
        get isModelPage() {
            const modelPages = ['nemesis', 'black-widow', 'configurator'];
            return modelPages.includes(this.currentPage);
        },
        init() {
            // Initial check
            this.isOpaque = window.scrollY > 2;

            // Handle scroll opacity
            window.addEventListener('scroll', () => {
                this.isOpaque = window.scrollY > 2;
                const navbar = document.getElementById('navbar');
                if (navbar) {
                    if (this.isOpaque) {
                        navbar.classList.add('opaque');
                    } else {
                        navbar.classList.remove('opaque');
                    }
                }
            });

            // Handle dropdown padding
            const nav = document.querySelector('header nav');
            if (nav) {
                nav.querySelectorAll('ul li').forEach(li => {
                    const subList = li.querySelector('ul');
                    if (subList) {
                        li.addEventListener('mouseenter', () => {
                            if (this.isOpaque) {
                                const itemCount = subList.querySelectorAll('li').length;
                                document.querySelectorAll('.opaque').forEach(element => {
                                    element.style.paddingBottom = `${itemCount * 1.5}rem`;
                                });
                            }
                        });

                        li.addEventListener('mouseleave', () => {
                            if (this.isOpaque) {
                                document.querySelectorAll('.opaque').forEach(element => {
                                    element.style.paddingBottom = '';
                                });
                            }
                        });
                    }
                });
            }

            // Setup blur overlay click handler
            const blurOverlay = document.getElementById('blur-overlay');
            if (blurOverlay) {
                blurOverlay.addEventListener('click', () => Alpine.store('nav').toggle());
            }
        }
    }
}