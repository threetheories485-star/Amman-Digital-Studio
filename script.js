document.addEventListener('DOMContentLoaded', () => {
    
    /* =========================================
       1. Glassmorphism Scroll Effect (Logo Blur)
    ========================================= */
    const heroLogo = document.getElementById('heroCenterLogo');
    const header = document.getElementById('header');

    window.addEventListener('scroll', () => {
        // When user scrolls down more than 50px, apply the blur effect
        if (window.scrollY > 50) {
            if(heroLogo) heroLogo.classList.add('glass-blur');
            if(header) header.style.background = 'rgba(243, 239, 230, 0.95)';
        } else {
            // Remove blur when back at the top
            if(heroLogo) heroLogo.classList.remove('glass-blur');
            if(header) header.style.background = 'rgba(243, 239, 230, 0.85)';
        }
    });

    /* =========================================
       2. Mobile Menu Toggle Logic
    ========================================= */
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileNav = document.getElementById('mobileNav');
    const mobileLinks = document.querySelectorAll('.mobile-link');

    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileNav.classList.toggle('active');
        });
    }

    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileNav.classList.remove('active');
        });
    });

    /* =========================================
       3. 3D Carousel Core & Filtering
    ========================================= */
    const allItems = Array.from(document.querySelectorAll('.carousel-item'));
    const filterPills = document.querySelectorAll('.pill[data-filter]');
    
    let visibleItems = [...allItems]; 
    let currentIndex = 0; 

    function updateCarousel() {
        // Hide all items safely
        allItems.forEach(item => {
            item.classList.remove('active', 'prev', 'next');
            item.style.display = 'none'; 
        });

        if (visibleItems.length === 0) return;

        const total = visibleItems.length;

        visibleItems.forEach((item, index) => {
            item.style.display = 'block'; 
            
            // Apply 3D positioning
            if (index === currentIndex) {
                item.classList.add('active'); // Center
            } else if (index === (currentIndex - 1 + total) % total) {
                item.classList.add('prev');   // Left
            } else if (index === (currentIndex + 1) % total) {
                item.classList.add('next');   // Right
            }
        });
    }

    function moveNext() {
        if (visibleItems.length > 0) {
            currentIndex = (currentIndex + 1) % visibleItems.length;
            updateCarousel();
        }
    }

    function movePrev() {
        if (visibleItems.length > 0) {
            currentIndex = (currentIndex - 1 + visibleItems.length) % visibleItems.length;
            updateCarousel();
        }
    }

    // Filter Logic
    filterPills.forEach(pill => {
        pill.addEventListener('click', (e) => {
            filterPills.forEach(p => p.classList.remove('active'));
            e.target.classList.add('active');

            const filter = e.target.getAttribute('data-filter');
            
            if (filter === 'all') {
                visibleItems = [...allItems];
            } else {
                visibleItems = allItems.filter(item => item.getAttribute('data-category') === filter);
            }
            
            currentIndex = 0; 
            updateCarousel();
        });
    });

    /* =========================================
       4. Unified Swipe & Drag Engine (Mobile + PC)
    ========================================= */
    const carouselContainer = document.getElementById('carouselContainer');
    let startX = 0;
    let endX = 0;
    let isDragging = false;
    const swipeThreshold = 50; // Minimum pixel movement to trigger swipe

    if (carouselContainer) {
        // --- MOBILE TOUCH EVENTS ---
        carouselContainer.addEventListener('touchstart', (e) => {
            startX = e.changedTouches[0].screenX;
        }, { passive: true });

        carouselContainer.addEventListener('touchend', (e) => {
            endX = e.changedTouches[0].screenX;
            handleGesture();
        });

        // --- PC MOUSE DRAG EVENTS ---
        carouselContainer.addEventListener('mousedown', (e) => {
            isDragging = true;
            startX = e.pageX;
        });

        carouselContainer.addEventListener('mouseup', (e) => {
            if (!isDragging) return;
            isDragging = false;
            endX = e.pageX;
            handleGesture();
        });

        carouselContainer.addEventListener('mouseleave', () => {
            // Cancel drag if mouse leaves the container
            if (isDragging) {
                isDragging = false;
            }
        });
    }

    // Process the swipe/drag direction
    function handleGesture() {
        const distance = endX - startX;
        
        if (distance < -swipeThreshold) {
            // Swiped Left -> Move Next
            moveNext();
        } else if (distance > swipeThreshold) {
            // Swiped Right -> Move Prev
            movePrev();
        }
    }

    // Initialize layout on load
    updateCarousel();

    /* =========================================
       5. Secure Admin Gateway Logic
    ========================================= */
    const adminModal = document.getElementById('adminAuthModal');
    const openAdminBtns = [document.getElementById('openAdminBtn'), document.getElementById('openAdminMobileBtn')];
    const closeModalBtn = document.getElementById('closeModalBtn');
    
    const adminPasswordField = document.getElementById('masterPassword');
    const adminSubmitBtn = document.getElementById('adminSubmitBtn');
    const adminErrorText = document.getElementById('adminErrorText') || document.getElementById('adminError');

    // Open Modal
    openAdminBtns.forEach(btn => {
        if(btn) {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                adminModal.classList.add('active');
                if(adminPasswordField) adminPasswordField.value = '';
                if(adminErrorText) adminErrorText.innerText = '';
            });
        }
    });

    // Close Modal
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', () => {
            adminModal.classList.remove('active');
        });
    }

    // Authenticate Admin
    if (adminSubmitBtn) {
        adminSubmitBtn.addEventListener('click', () => {
            const enteredPassword = adminPasswordField.value;
            
            // EXACT master key check
            if (enteredPassword === 'Gowtham@2006') {
                if(adminErrorText) adminErrorText.innerText = '';
                
                // Set Session Token for Admin Page
                sessionStorage.setItem('studioAdminAuth', 'verified');
                
                // Redirect physically to Admin page
                window.location.href = 'admin.html';
            } else {
                if(adminErrorText) adminErrorText.innerText = 'Incorrect password. Access denied.';
            }
        });
    }

    // Enter key support for password
    if (adminPasswordField) {
        adminPasswordField.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                adminSubmitBtn.click();
            }
        });
    }

    // Close modal on outside click
    window.addEventListener('click', (event) => {
        if (event.target === adminModal) {
            adminModal.classList.remove('active');
        }
    });
});
