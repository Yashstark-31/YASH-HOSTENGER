// ============================================
// PRELOADER
// ============================================
window.addEventListener('load', () => {
    const preloader = document.getElementById('preloader');
    setTimeout(() => {
        preloader.style.opacity = '0';
        setTimeout(() => {
            preloader.style.display = 'none';
        }, 500);
    }, 2000);
});

// ============================================
// THEME TOGGLE
// ============================================
function initTheme() {
    const themeToggle = document.getElementById('themeToggle');
    const savedTheme = localStorage.getItem('theme');
    
    if (savedTheme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        themeToggle.querySelector('i').classList.replace('fa-moon', 'fa-sun');
    }
    
    themeToggle.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        if (currentTheme === 'dark') {
            document.documentElement.removeAttribute('data-theme');
            localStorage.setItem('theme', 'light');
            themeToggle.querySelector('i').classList.replace('fa-sun', 'fa-moon');
        } else {
            document.documentElement.setAttribute('data-theme', 'dark');
            localStorage.setItem('theme', 'dark');
            themeToggle.querySelector('i').classList.replace('fa-moon', 'fa-sun');
        }
    });
}

// ============================================
// CUSTOM CURSOR
// ============================================
function initCursor() {
    if (window.innerWidth > 768) {
        const cursor = document.querySelector('.cursor');
        const cursorTrail = document.querySelector('.cursor-trail');
        
        document.addEventListener('mousemove', (e) => {
            cursor.style.transform = `translate(${e.clientX - 4}px, ${e.clientY - 4}px)`;
            cursorTrail.style.transform = `translate(${e.clientX - 20}px, ${e.clientY - 20}px)`;
        });
        
        document.querySelectorAll('a, button, .upload-zone, .resource-card, .pricing-card').forEach(el => {
            el.addEventListener('mouseenter', () => {
                cursorTrail.style.width = '60px';
                cursorTrail.style.height = '60px';
                cursorTrail.style.opacity = '0.5';
            });
            el.addEventListener('mouseleave', () => {
                cursorTrail.style.width = '40px';
                cursorTrail.style.height = '40px';
                cursorTrail.style.opacity = '1';
            });
        });
    }
}

// ============================================
// SCROLL REVEAL
// ============================================
function initScrollReveal() {
    const elements = document.querySelectorAll('.feature-card, .pricing-card, .testimonial-card, .stat-card');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.1 });
    
    elements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'all 0.6s ease';
        observer.observe(el);
    });
}

// ============================================
// NAVBAR SCROLL EFFECT
// ============================================
function initNavbarScroll() {
    window.addEventListener('scroll', () => {
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

// ============================================
// DEPLOYMENT FLOW
// ============================================
let selectedFile = null;
let currentStep = 1;
let selectedRam = 1024;

function initDeployment() {
    // File upload
    const uploadZone = document.getElementById('uploadZone');
    const fileInput = document.getElementById('fileInput');
    const browseBtn = document.getElementById('browseBtn');
    const removeFileBtn = document.getElementById('removeFile');
    
    uploadZone.addEventListener('click', () => fileInput.click());
    browseBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        fileInput.click();
    });
    
    uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadZone.classList.add('drag-over');
    });
    
    uploadZone.addEventListener('dragleave', () => {
        uploadZone.classList.remove('drag-over');
    });
    
    uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadZone.classList.remove('drag-over');
        const file = e.dataTransfer.files[0];
        if (file && file.name.endsWith('.zip')) {
            handleFileSelect(file);
        } else {
            showToast('Please upload a valid ZIP file', 'error');
        }
    });
    
    fileInput.addEventListener('change', (e) => {
        if (e.target.files[0]) {
            handleFileSelect(e.target.files[0]);
        }
    });
    
    if (removeFileBtn) {
        removeFileBtn.addEventListener('click', () => {
            selectedFile = null;
            document.getElementById('filePreview').classList.add('hidden');
            uploadZone.style.display = 'block';
            fileInput.value = '';
            updateNextButtonState();
        });
    }
    
    // Resource selector
    const resourceCards = document.querySelectorAll('.resource-card');
    resourceCards.forEach(card => {
        card.addEventListener('click', () => {
            resourceCards.forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            selectedRam = parseInt(card.dataset.ram);
        });
    });
    
    // Step navigation
    const prevBtn = document.getElementById('prevStep');
    const nextBtn = document.getElementById('nextStep');
    
    prevBtn.addEventListener('click', () => navigateSteps(-1));
    nextBtn.addEventListener('click', () => navigateSteps(1));
    
    // Deploy button
    const deployBtn = document.getElementById('deployBtn');
    deployBtn.addEventListener('click', deploy);
}

function handleFileSelect(file) {
    if (file.size > 100 * 1024 * 1024) {
        showToast('File too large! Max 100MB', 'error');
        return;
    }
    
    selectedFile = file;
    
    document.getElementById('fileName').textContent = file.name;
    document.getElementById('fileSize').textContent = formatBytes(file.size);
    document.getElementById('filePreview').classList.remove('hidden');
    document.getElementById('uploadZone').style.display = 'none';
    
    document.getElementById('summaryFile').textContent = file.name;
    
    updateNextButtonState();
    showToast('File selected successfully!', 'success');
}

function formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function navigateSteps(direction) {
    const newStep = currentStep + direction;
    if (newStep < 1 || newStep > 3) return;
    if (direction === 1 && !validateStep(currentStep)) return;
    
    // Update step indicators
    document.querySelectorAll('.step-item').forEach((item, index) => {
        if (index + 1 === newStep) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });
    
    // Update panels
    document.querySelectorAll('.step-panel').forEach((panel, index) => {
        if (index + 1 === newStep) {
            panel.classList.add('active');
        } else {
            panel.classList.remove('active');
        }
    });
    
    // Update summary
    if (newStep === 3) {
        const projectName = document.getElementById('projectName').value || selectedFile?.name.replace('.zip', '') || 'my-project';
        document.getElementById('summaryName').textContent = projectName;
        document.getElementById('summaryRam').textContent = selectedRam + 'MB';
    }
    
    currentStep = newStep;
    
    // Update buttons
    document.getElementById('prevStep').disabled = currentStep === 1;
    if (currentStep === 3) {
        document.getElementById('nextStep').style.display = 'none';
        document.getElementById('deployBtn').style.display = 'flex';
    } else {
        document.getElementById('nextStep').style.display = 'flex';
        document.getElementById('deployBtn').style.display = 'none';
    }
}

function validateStep(step) {
    if (step === 1) {
        if (!selectedFile) {
            showToast('Please select a ZIP file first', 'error');
            return false;
        }
    }
    return true;
}

function updateNextButtonState() {
    const nextBtn = document.getElementById('nextStep');
    if (nextBtn) {
        nextBtn.disabled = !selectedFile && currentStep === 1;
    }
}

async function deploy() {
    if (!selectedFile) {
        showToast('No file selected', 'error');
        return;
    }
    
    const deployBtn = document.getElementById('deployBtn');
    const statusDiv = document.getElementById('deployStatus');
    const projectName = document.getElementById('projectName').value || selectedFile.name.replace('.zip', '');
    const entryFile = document.getElementById('entryFile').value;
    const autoRestart = document.getElementById('autoRestart').checked;
    
    deployBtn.disabled = true;
    deployBtn.innerHTML = '<span class="loading-spinner"></span> Deploying...';
    statusDiv.classList.remove('hidden');
    statusDiv.className = 'deploy-status loading';
    statusDiv.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Deploying your project to YASH HOSTENGER...';
    
    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('projectName', projectName);
    formData.append('entryFile', entryFile);
    formData.append('ram', selectedRam);
    formData.append('autoRestart', autoRestart);
    
    try {
        // Replace with your VPS endpoint
        const response = await fetch('https://your-vps-ip:3001/deploy', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (response.ok) {
            statusDiv.className = 'deploy-status success';
            statusDiv.innerHTML = `
                <i class="fas fa-check-circle"></i>
                <strong>Deployment Successful!</strong><br>
                Project ID: ${data.project_id}<br>
                <a href="/dashboard.html" style="color: var(--success);">View Dashboard →</a>
            `;
            
            // Save to localStorage
            const projects = JSON.parse(localStorage.getItem('projects') || '[]');
            projects.unshift({
                id: data.project_id,
                name: projectName,
                status: 'running',
                ram: selectedRam,
                deployedAt: new Date().toISOString()
            });
            localStorage.setItem('projects', JSON.stringify(projects));
            updateProjectsCount();
            
            showToast('Deployed successfully!', 'success');
            
            setTimeout(() => {
                resetForm();
            }, 3000);
        } else {
            throw new Error(data.error || 'Deployment failed');
        }
    } catch (error) {
        statusDiv.className = 'deploy-status error';
        statusDiv.innerHTML = `<i class="fas fa-exclamation-triangle"></i> ${error.message}`;
        showToast(error.message, 'error');
    } finally {
        deployBtn.disabled = false;
        deployBtn.innerHTML = '<i class="fas fa-rocket"></i> Deploy to YASH HOSTENGER';
    }
}

function resetForm() {
    selectedFile = null;
    currentStep = 1;
    document.getElementById('fileInput').value = '';
    document.getElementById('projectName').value = '';
    document.getElementById('filePreview').classList.add('hidden');
    document.getElementById('uploadZone').style.display = 'block';
    document.getElementById('deployStatus').classList.add('hidden');
    
    document.querySelectorAll('.step-item').forEach((item, index) => {
        if (index === 0) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });
    
    document.querySelectorAll('.step-panel').forEach((panel, index) => {
        if (index === 0) {
            panel.classList.add('active');
        } else {
            panel.classList.remove('active');
        }
    });
    
    currentStep = 1;
    document.getElementById('prevStep').disabled = true;
    document.getElementById('nextStep').style.display = 'flex';
    document.getElementById('deployBtn').style.display = 'none';
    document.getElementById('nextStep').disabled = false;
}

function updateProjectsCount() {
    const projects = JSON.parse(localStorage.getItem('projects') || '[]');
    const projectsCountEl = document.getElementById('projectsCount');
    if (projectsCountEl) {
        projectsCountEl.textContent = projects.length;
    }
}

// ============================================
// FEATURES SLIDER
// ============================================
function initSlider() {
    new Swiper('.features-slider', {
        slidesPerView: 1,
        spaceBetween: 30,
        loop: true,
        autoplay: {
            delay: 3000,
            disableOnInteraction: false,
        },
        pagination: {
            el: '.swiper-pagination',
            clickable: true,
        },
        breakpoints: {
            640: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
        },
    });
}

// ============================================
// TOAST NOTIFICATION
// ============================================
function showToast(message, type = 'info') {
    let toast = document.querySelector('.toast-notification');
    if (!toast) {
        toast = document.createElement('div');
        toast.className = 'toast-notification';
        toast.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            padding: 12px 24px;
            background: var(--glass-bg);
            backdrop-filter: blur(12px);
            border: 1px solid var(--glass-border);
            border-radius: 12px;
            color: white;
            z-index: 10000;
            animation: slideUp 0.3s ease;
        `;
        document.body.appendChild(toast);
    }
    
    toast.textContent = message;
    toast.style.display = 'block';
    
    setTimeout(() => {
        toast.style.display = 'none';
    }, 3000);
}

// ============================================
// SCROLL TO DEPLOY
// ============================================
function initScrollToDeploy() {
    const btn = document.getElementById('scrollToUpload');
    const ctaBtn = document.getElementById('ctaDeployBtn');
    
    const scrollToDeploy = () => {
        document.getElementById('deploySection').scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    };
    
    if (btn) btn.addEventListener('click', scrollToDeploy);
    if (ctaBtn) ctaBtn.addEventListener('click', scrollToDeploy);
}

// ============================================
// MOBILE MENU
// ============================================
function initMobileMenu() {
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    
    if (hamburger) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navLinks.classList.toggle('active');
        });
    }
}

// ============================================
// INITIALIZE EVERYTHING
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initCursor();
    initDeployment();
    initSlider();
    initScrollReveal();
    initNavbarScroll();
    initScrollToDeploy();
    initMobileMenu();
    updateProjectsCount();
});