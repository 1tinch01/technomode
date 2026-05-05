/**
 * TechnoMode Solutions - Script Principal
 * Funcionalidad: Menú Responsive, Scroll Reveal, Carrusel y FAQ Acordeón
 */
document.addEventListener('DOMContentLoaded', () => {


    /* =======================================================
       0. SISTEMA DE BURBUJAS (UNDERWATER EFFECT)
    ======================================================= */
    const canvas = document.getElementById('water-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');

        function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        let bubbles = [];
        const isMobile = window.innerWidth < 768;
        const bubbleCount = isMobile ? 30 : 70; // Cantidad ajustada para sutileza

        class Bubble {
            constructor() {
                this.reset(true);
            }

            reset(randomY = false) {
                this.x = Math.random() * canvas.width;
                // Si es la carga inicial, se distribuyen por toda la pantalla. Si no, nacen abajo.
                this.y = randomY ? Math.random() * canvas.height : canvas.height + Math.random() * 100;
                this.size = Math.random() * 2.5 + 0.5; // Burbujas diminutas y corporativas
                this.speedY = Math.random() * 0.8 + 0.2; // Velocidad de subida lenta y relajante
                this.sway = Math.random() * Math.PI * 2;
                this.swaySpeed = Math.random() * 0.015 + 0.005; // Oscilación horizontal suave
                this.opacity = Math.random() * 0.3 + 0.1;
            }

            update() {
                this.y -= this.speedY; // Sube
                this.x += Math.sin(this.sway) * 0.4; // Se balancea como en el agua
                this.sway += this.swaySpeed;

                // Cuando la burbuja sale de la pantalla por arriba, renace abajo
                if (this.y < -10) {
                    this.reset();
                }
            }

            draw() {
                // Cuerpo de la burbuja
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(99, 102, 241, ${this.opacity})`; // Color índigo
                ctx.fill();

                // Brillo de luz superior izquierdo (le da volumen 3D)
                ctx.beginPath();
                ctx.arc(this.x - this.size * 0.3, this.y - this.size * 0.3, this.size * 0.25, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity + 0.2})`;
                ctx.fill();
            }
        }

        function initBubbles() {
            bubbles = [];
            for (let i = 0; i < bubbleCount; i++) {
                bubbles.push(new Bubble());
            }
        }

        function animateBubbles() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            for (let i = 0; i < bubbles.length; i++) {
                bubbles[i].update();
                bubbles[i].draw();
            }
            requestAnimationFrame(animateBubbles);
        }

        initBubbles();
        animateBubbles();
    }

    /* =======================================================
       1. MENÚ NAVEGACIÓN MOBILE Y SCROLL
    ======================================================= */
    const navbar = document.getElementById('navbar');
    
    // Cambia el estilo del navbar al hacer scroll
    window.addEventListener('scroll', () => {
        if (window.scrollY > 20) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.getElementById('nav-links');
    
    // Abrir/Cerrar menú móvil
    menuToggle.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        const icon = menuToggle.querySelector('i');
        if(navLinks.classList.contains('active')) {
            icon.classList.replace('fa-bars', 'fa-times');
        } else {
            icon.classList.replace('fa-times', 'fa-bars');
        }
    });

    // Cierra el menú al clickear un enlace en móvil
    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            if(window.innerWidth < 768) {
                navLinks.classList.remove('active');
                menuToggle.querySelector('i').classList.replace('fa-times', 'fa-bars');
            }
        });
    });

    /* =======================================================
       2. ANIMACIONES SCROLL REVEAL (INTERSECTION OBSERVER)
    ======================================================= */
    const revealElements = document.querySelectorAll('.reveal-up, .reveal-scale-in');

    const revealOptions = {
        root: null,
        rootMargin: '0px 0px -5% 0px', // Dispara ligeramente antes de aparecer en pantalla completa
        threshold: 0.1 // Requiere 10% de visibilidad
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target); // Solo se anima la primera vez que se scrollea
            }
        });
    }, revealOptions);

    revealElements.forEach(el => {
        revealObserver.observe(el);
    });

    /* =======================================================
       3. LÓGICA DEL CARRUSEL (METODOLOGÍA)
    ======================================================= */
    const track = document.getElementById('methodology-track');
    if (track) {
        const slides = Array.from(track.children);
        const nextButton = document.querySelector('.next-btn');
        const prevButton = document.querySelector('.prev-btn');
        const dotsContainer = document.getElementById('carousel-dots');
        
        let currentIndex = 0;
        let autoplayInterval;

        // Inicializar Puntos Indicadores (Dots)
        slides.forEach((_, index) => {
            const dot = document.createElement('div');
            dot.classList.add('dot');
            if (index === 0) dot.classList.add('active');
            
            // Permite clickear los puntos para ir a esa diapositiva
            dot.addEventListener('click', () => {
                goToSlide(index);
                resetAutoplay();
            });
            dotsContainer.appendChild(dot);
        });

        const dots = Array.from(dotsContainer.children);

        function updateCarousel() {
            // Desplaza el track horizontalmente
            track.style.transform = `translateX(-${currentIndex * 100}%)`;
            
            // Actualiza el estado visual de los puntos
            dots.forEach(dot => dot.classList.remove('active'));
            dots[currentIndex].classList.add('active');
        }

        function goToSlide(index) {
            currentIndex = index;
            updateCarousel();
        }

        function nextSlide() {
            currentIndex = (currentIndex + 1) % slides.length;
            updateCarousel();
        }

        function prevSlide() {
            currentIndex = (currentIndex - 1 + slides.length) % slides.length;
            updateCarousel();
        }

        // Event Listeners para los botones Anterior/Siguiente
        nextButton.addEventListener('click', () => {
            nextSlide();
            resetAutoplay(); // Reinicia el timer al hacer click manual
        });

        prevButton.addEventListener('click', () => {
            prevSlide();
            resetAutoplay();
        });

        // Función de Autoplay (Tiempo holgado para leer el texto, 7 seg)
        function startAutoplay() {
            autoplayInterval = setInterval(nextSlide, 7000); 
        }

        function resetAutoplay() {
            clearInterval(autoplayInterval);
            startAutoplay();
        }

        startAutoplay();
    }

    /* =======================================================
       4. LÓGICA DEL ACORDEÓN (FAQ)
    ======================================================= */
    const accordionHeaders = document.querySelectorAll('.accordion-header');

    accordionHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const currentItem = header.parentElement;
            const isActive = currentItem.classList.contains('active');

            // Funcionalidad "Classic Accordion" (Cierra los demás al abrir uno)
            document.querySelectorAll('.accordion-item').forEach(item => {
                item.classList.remove('active');
                item.querySelector('.accordion-header').setAttribute('aria-expanded', 'false');
            });

            // Si el item no estaba activo, ábrelo
            if (!isActive) {
                currentItem.classList.add('active');
                header.setAttribute('aria-expanded', 'true');
            }
        });
    });

});