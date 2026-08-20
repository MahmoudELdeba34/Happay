document.addEventListener('DOMContentLoaded', () => {

    // --- Cinematic Typewriter ---
    const textElement = document.getElementById('cinematic-text');
    const orbContainer = document.getElementById('orb-container');
    const textToType = "Close your eyes... and make a wish.";
    let i = 0;
    
    // Add blinking cursor
    textElement.innerHTML = '<span class="cursor"></span>';
    
    // Delay before starting typing
    setTimeout(typeWriter, 1500);

    function typeWriter() {
        if (i < textToType.length) {
            textElement.innerHTML = textToType.substring(0, i + 1) + '<span class="cursor"></span>';
            i++;
            // Randomize typing speed for realism (human-like typing)
            setTimeout(typeWriter, Math.random() * 80 + 40);
        } else {
            // Finished typing, fade out cursor and show orb
            setTimeout(() => {
                textElement.innerHTML = textToType; 
                orbContainer.classList.remove('hidden');
            }, 1000);
        }
    }

    // --- Orb Interaction (Hold to Charge) ---
    const orb = document.querySelector('.orb');
    const ringCircle = document.querySelector('.progress-ring__circle');
    const circumference = 2 * Math.PI * 58; // r=58
    
    let isCharging = false;
    let chargeProgress = 0;
    let chargeAnimation;
    let screenShakeInterval;

    function startCharging(e) {
        if (e.type === 'touchstart') e.preventDefault(); // prevent scrolling/zoom
        
        isCharging = true;
        orb.classList.add('charging');
        orbContainer.classList.add('charging-active');
        
        // Shake screen dynamically based on charge progress
        screenShakeInterval = setInterval(() => {
            const intensity = (chargeProgress / 100) * 8; // Max shake 8px
            const rx = (Math.random() - 0.5) * intensity;
            const ry = (Math.random() - 0.5) * intensity;
            document.body.style.transform = `translate(${rx}px, ${ry}px)`;
        }, 40);

        function chargeUp() {
            if (!isCharging) return;
            
            // Speed of charging (1.5 = takes about 1.5 seconds)
            chargeProgress += 1.5; 
            
            // Update SVG Ring offset
            const offset = circumference - (chargeProgress / 100) * circumference;
            ringCircle.style.strokeDashoffset = offset;

            if (chargeProgress >= 100) {
                triggerBigBang();
            } else {
                chargeAnimation = requestAnimationFrame(chargeUp);
            }
        }
        chargeAnimation = requestAnimationFrame(chargeUp);
    }

    function stopCharging() {
        if (chargeProgress >= 100) return; // already triggered
        
        isCharging = false;
        orb.classList.remove('charging');
        orbContainer.classList.remove('charging-active');
        
        cancelAnimationFrame(chargeAnimation);
        clearInterval(screenShakeInterval);
        document.body.style.transform = 'translate(0, 0)'; // Reset shake
        
        // Rapidly drain charge
        function drain() {
            if (isCharging || chargeProgress <= 0) return;
            chargeProgress -= 6;
            if(chargeProgress < 0) chargeProgress = 0;
            const offset = circumference - (chargeProgress / 100) * circumference;
            ringCircle.style.strokeDashoffset = offset;
            
            if(chargeProgress > 0) requestAnimationFrame(drain);
        }
        requestAnimationFrame(drain);
    }

    orb.addEventListener('mousedown', startCharging);
    orb.addEventListener('touchstart', startCharging, {passive: false});
    
    window.addEventListener('mouseup', stopCharging);
    window.addEventListener('touchend', stopCharging);
    // In case mouse leaves the window while holding
    window.addEventListener('mouseleave', stopCharging);


    // --- The Big Bang Reveal ---
    function triggerBigBang() {
        isCharging = false;
        clearInterval(screenShakeInterval);
        document.body.style.transform = 'translate(0, 0)';

        const flash = document.getElementById('flash-overlay');
        const intro = document.getElementById('intro-sequence');
        const vantaBg = document.getElementById('vanta-bg');
        const gallery = document.getElementById('crystal-gallery');
        const cards = document.querySelectorAll('.crystal-card');

        // 1. Flash white (Explosion)
        flash.style.opacity = '1';

        // 2. While screen is white, change the DOM seamlessly
        setTimeout(() => {
            intro.classList.add('hidden');
            
            // Initialize the jaw-dropping Vanta Waves (Three.js WebGL)
            VANTA.WAVES({
                el: "#vanta-bg",
                mouseControls: true,
                touchControls: true,
                gyroControls: false,
                minHeight: 200.00,
                minWidth: 200.00,
                scale: 1.00,
                scaleMobile: 1.00,
                color: 0x9d4edd,    // Magical Purple
                shininess: 70.00,   // High reflection
                waveHeight: 25.00,
                waveSpeed: 0.70,
                zoom: 0.8
            });

            vantaBg.style.opacity = '1';
            gallery.classList.remove('hidden');

            // 3. Fade out the white flash
            setTimeout(() => {
                flash.style.opacity = '0';
                
                // 4. Animate Crystal Cards sliding up
                cards.forEach(card => card.classList.add('show'));

                // 5. Grand Confetti Explosion to celebrate
                fireGrandConfetti();
                
            }, 800); // Wait inside flash before fading out

        }, 1000); // Duration of the flash staying fully white
    }

    // Confetti effect for extra celebration
    function fireGrandConfetti() {
        const duration = 7000;
        const end = Date.now() + duration;

        (function frame() {
            // Left side
            confetti({
                particleCount: 5,
                angle: 60,
                spread: 55,
                origin: { x: 0, y: 0.8 },
                colors: ['#ffffff', '#e0b0ff', '#ff9a9e']
            });
            // Right side
            confetti({
                particleCount: 5,
                angle: 120,
                spread: 55,
                origin: { x: 1, y: 0.8 },
                colors: ['#ffffff', '#e0b0ff', '#ff9a9e']
            });

            if (Date.now() < end) {
                requestAnimationFrame(frame);
            }
        }());
    }
});
