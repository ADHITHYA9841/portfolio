// GSAP Initialization
gsap.registerPlugin(ScrollTrigger);

// 0. Preloader Logic
const preloader = document.getElementById('preloader');
const loaderBar = document.querySelector('.loader-bar');
const statusPercent = document.querySelector('.status-percent');
const statusText = document.querySelector('.status-text');
const loaderLogo = document.querySelector('.loader-logo');

const statusMessages = [
    "INITIALIZING SYSTEM...",
    "LOADING 3D ASSETS...",
    "CONFIGURING INTERFACE...",
    "ESTABLISHING SECURE CONNECTION...",
    "FINALIZING..."
];

// Entrance Animation for Logo
gsap.to(loaderLogo, {
    opacity: 1,
    filter: 'blur(0px)',
    duration: 1.5,
    delay: 0.5,
    ease: 'power2.out'
});

// Fixed 5-second loading progress
const loadingDuration = 5000; // 5 seconds
const loadingStart = Date.now();

const updateLoader = () => {
    const elapsed = Date.now() - loadingStart;
    const progress = Math.min((elapsed / loadingDuration) * 100, 100);
    
    loaderBar.style.width = progress + '%';
    statusPercent.textContent = Math.floor(progress) + '%';
    
    const msgIndex = Math.floor((progress / 100) * (statusMessages.length - 1));
    statusText.textContent = statusMessages[msgIndex];

    if (progress < 100) {
        requestAnimationFrame(updateLoader);
    } else {
        revealSite();
    }
};

const revealSite = () => {
    const tl = gsap.timeline();
    
    tl.to('.loader-content', {
        opacity: 0,
        y: -20,
        duration: 0.8,
        ease: 'power2.in'
    })
    .to(preloader, {
        opacity: 0,
        duration: 1,
        ease: 'power2.inOut',
        onComplete: () => {
            preloader.style.display = 'none';
            type(); // Start typewriter
        }
    })
    .from('.navbar', { 
        y: -100, 
        opacity: 0, 
        duration: 1, 
        ease: 'power4.out' 
    }, "-=0.5")
    .from('.hero-content > *', {
        y: 50,
        opacity: 0,
        duration: 1,
        stagger: 0.2,
        ease: 'power3.out'
    }, "-=0.5");
};

// Start the loader
updateLoader();

window.addEventListener('load', () => {
    // We could speed it up here if needed, but the user wants 5 seconds fixed.
    // So we just let the animation finish on its own.
});

// 1. Typing Animation Logic
const typewriterElement = document.getElementById('typewriter');
const roles = ["Cyber Security Student", "Web Developer", "Security Analyst", "Ethical Hacker"];
let roleIndex = 0;
let charIndex = 0;
let isDeleting = false;
let typeSpeed = 100;

function type() {
    const currentRole = roles[roleIndex];
    
    if (isDeleting) {
        typewriterElement.textContent = currentRole.substring(0, charIndex - 1);
        charIndex--;
        typeSpeed = 50;
    } else {
        typewriterElement.textContent = currentRole.substring(0, charIndex + 1);
        charIndex++;
        typeSpeed = 100;
    }

    if (!isDeleting && charIndex === currentRole.length) {
        isDeleting = true;
        typeSpeed = 2000; // Pause at the end
    } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        typeSpeed = 500;
    }

    setTimeout(type, typeSpeed);
}

// document.addEventListener('DOMContentLoaded', type); // Now triggered after preloader

// 2. UI Animations (GSAP)
// gsap.from('.navbar', { y: -100, opacity: 0, duration: 1, ease: 'power4.out' }); // Moved to reveal logic

gsap.utils.toArray('.glass-card').forEach((card) => {
    gsap.from(card, {
        y: 60,
        opacity: 0,
        duration: 1.2,
        ease: 'power3.out',
        scrollTrigger: {
            trigger: card,
            start: 'top 85%',
        }
    });
});

// 3. Progress Bar Animation
gsap.utils.toArray('.progress-fill').forEach((bar) => {
    gsap.to(bar, {
        width: bar.getAttribute('data-percent'),
        duration: 1.5,
        ease: 'power2.out',
        scrollTrigger: {
            trigger: bar,
            start: 'top 90%',
        }
    });
});

// ==========================================
// 4. 3D Background (Cyan/Purple Particle Theme)
// ==========================================

const canvas = document.getElementById('webgl-canvas');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 2000);
camera.position.z = 0;

const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    alpha: true,
    antialias: true
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const particlesCount = 5000;
const posArray = new Float32Array(particlesCount * 3);
const colorArray = new Float32Array(particlesCount * 3);

const colorOrange = new THREE.Color(0xf97316);
const colorDark = new THREE.Color(0xea580c);

for (let i = 0; i < particlesCount * 3; i+=3) {
    posArray[i] = (Math.random() - 0.5) * 60;
    posArray[i+1] = (Math.random() - 0.5) * 60;
    posArray[i+2] = (Math.random() - 1.0) * 1000;

    const mixedColor = colorOrange.clone().lerp(colorDark, Math.random());
    colorArray[i] = mixedColor.r;
    colorArray[i+1] = mixedColor.g;
    colorArray[i+2] = mixedColor.b;
}

const particlesGeometry = new THREE.BufferGeometry();
particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colorArray, 3));

const particlesMaterial = new THREE.PointsMaterial({
    size: 0.12,
    vertexColors: true,
    transparent: true,
    opacity: 0.6,
    blending: THREE.AdditiveBlending
});

const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
scene.add(particlesMesh);

// Mouse & Scroll Parallax
let scrollPercent = 0;
let mouseX = 0, mouseY = 0;

window.addEventListener('scroll', () => {
    scrollPercent = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight);
});

window.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX - window.innerWidth / 2) * 0.0002;
    mouseY = (e.clientY - window.innerHeight / 2) * 0.0002;
});

function animate() {
    requestAnimationFrame(animate);
    
    // Smooth scroll fly-through
    const targetZ = scrollPercent * -800;
    camera.position.z += (targetZ - camera.position.z) * 0.05;

    // Mouse Parallax
    camera.position.x += (mouseX * 5 - camera.position.x) * 0.05;
    camera.position.y += (-mouseY * 5 - camera.position.y) * 0.05;

    // Subtle particle rotation
    particlesMesh.rotation.y += 0.001;
    
    renderer.render(scene, camera);
}

animate();

// 5. Lightbox Modal Logic
const modal = document.getElementById("imageModal");
const modalImg = document.getElementById("modalImg");
const closeModal = document.querySelector(".close-modal");

document.querySelectorAll('.project-card img').forEach(img => {
    img.onclick = function() {
        modal.style.display = "block";
        modalImg.src = this.src;
    }
});

closeModal.onclick = function() {
    modal.style.display = "none";
}

window.onclick = function(event) {
    if (event.target == modal) {
        modal.style.display = "none";
    }
}

// 6. Dark/Light Mode Toggle Logic
const themeToggle = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');
const body = document.body;

// Check for saved theme
const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'light') {
    body.classList.add('light-mode');
    themeIcon.classList.replace('fa-moon', 'fa-sun');
}

themeToggle.addEventListener('click', () => {
    body.classList.toggle('light-mode');
    
    if (body.classList.contains('light-mode')) {
        themeIcon.classList.replace('fa-moon', 'fa-sun');
        localStorage.setItem('theme', 'light');
    } else {
        themeIcon.classList.replace('fa-sun', 'fa-moon');
        localStorage.setItem('theme', 'dark');
    }
});

// 7. Background Music Logic
const musicToggle = document.getElementById('music-toggle');
const musicIcon = document.getElementById('music-icon');
const bgMusic = document.getElementById('bg-music');
let isPlaying = false;

musicToggle.addEventListener('click', () => {
    if (isPlaying) {
        bgMusic.pause();
        musicIcon.classList.replace('fa-volume-up', 'fa-volume-mute');
    } else {
        bgMusic.play().catch(error => {
            console.log("Audio playback blocked by browser. Please interact with the page first.");
        });
        musicIcon.classList.replace('fa-volume-mute', 'fa-volume-up');
    }
    isPlaying = !isPlaying;
});

// Resize Handler
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
