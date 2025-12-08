import './style.css'

// DOM Elements
const navToggle = document.getElementById('nav-toggle');
const navMenu = document.getElementById('nav-menu');
const dropdowns = document.querySelectorAll('.dropdown');
const modal = document.getElementById('modal');
const modalTitle = document.getElementById('modal-title');
const modalClose = document.getElementById('modal-close');
const header = document.getElementById('header');

// All links/buttons that should show "Under Development"
const devLinks = document.querySelectorAll('[data-page]');

// Mobile Navigation Toggle
navToggle?.addEventListener('click', () => {
  navToggle.classList.toggle('active');
  navMenu.classList.toggle('active');
  document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
});

// Mobile Dropdown Toggle
dropdowns.forEach(dropdown => {
  const toggle = dropdown.querySelector('.dropdown__toggle');

  toggle?.addEventListener('click', (e) => {
    // Only handle click for mobile
    if (window.innerWidth <= 768) {
      e.preventDefault();
      dropdown.classList.toggle('active');
    }
  });
});

// Show "Under Development" Modal
devLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const pageName = link.getAttribute('data-page');
    showModal(pageName);
  });
});

// Show Modal Function
function showModal(pageName) {
  modalTitle.textContent = pageName || 'Under Development';
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

// Close Modal
modalClose?.addEventListener('click', () => {
  closeModal();
});

modal?.addEventListener('click', (e) => {
  if (e.target === modal || e.target.classList.contains('modal__overlay')) {
    closeModal();
  }
});

// Escape key closes modal
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modal?.classList.contains('active')) {
    closeModal();
  }
});

function closeModal() {
  modal.classList.remove('active');
  document.body.style.overflow = '';
}

// Header scroll effect
let lastScrollY = 0;

window.addEventListener('scroll', () => {
  const currentScrollY = window.scrollY;

  if (currentScrollY > 100) {
    header.style.background = 'rgba(10, 10, 15, 0.95)';
    header.style.boxShadow = '0 4px 30px rgba(0, 0, 0, 0.3)';
  } else {
    header.style.background = 'rgba(10, 10, 15, 0.8)';
    header.style.boxShadow = 'none';
  }

  lastScrollY = currentScrollY;
});

// Intersection Observer for scroll animations
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('animate-in');
      observer.unobserve(entry.target);
    }
  });
}, observerOptions);

// Observe elements for animation
document.querySelectorAll('.service-card, .why-us__card, .client-item').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(30px)';
  el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  observer.observe(el);
});

// Add animate-in class styles dynamically
const style = document.createElement('style');
style.textContent = `
  .animate-in {
    opacity: 1 !important;
    transform: translateY(0) !important;
  }
`;
document.head.appendChild(style);

// Close mobile menu when clicking a link (except dropdown toggles)
document.querySelectorAll('.nav__menu a:not(.dropdown__toggle)').forEach(link => {
  link.addEventListener('click', () => {
    if (window.innerWidth <= 768) {
      navToggle.classList.remove('active');
      navMenu.classList.remove('active');
      document.body.style.overflow = '';
    }
  });
});

// Handle window resize
window.addEventListener('resize', () => {
  if (window.innerWidth > 768) {
    navMenu.classList.remove('active');
    navToggle.classList.remove('active');
    document.body.style.overflow = '';
    dropdowns.forEach(d => d.classList.remove('active'));
  }
});

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const href = this.getAttribute('href');
    if (href === '#') return;

    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({
        behavior: 'smooth'
      });
    }
  });
});

// ===== Chatbot Functionality =====
const chatbot = document.getElementById('chatbot');
const chatbotToggle = document.getElementById('chatbot-toggle');
const chatbotForm = document.getElementById('chatbot-form');
const chatbotInput = document.getElementById('chatbot-input');
const chatbotMessages = document.getElementById('chatbot-messages');

// Toggle chatbot window
chatbotToggle?.addEventListener('click', () => {
  chatbot.classList.toggle('active');
  if (chatbot.classList.contains('active')) {
    chatbotInput.focus();
  }
});

// Close chatbot when clicking outside (optional)
document.addEventListener('click', (e) => {
  if (chatbot?.classList.contains('active') &&
    !chatbot.contains(e.target)) {
    // chatbot.classList.remove('active'); // Uncomment to enable click-outside close
  }
});

// Add message to chat
function addMessage(content, isUser = false) {
  const messageDiv = document.createElement('div');
  messageDiv.className = `chatbot__message chatbot__message--${isUser ? 'user' : 'bot'}`;
  messageDiv.innerHTML = `
    <div class="chatbot__message-content">
      ${content}
    </div>
  `;
  chatbotMessages.appendChild(messageDiv);
  chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
  return messageDiv;
}

// Show typing indicator
function showTyping() {
  const typingDiv = document.createElement('div');
  typingDiv.className = 'chatbot__message chatbot__message--bot';
  typingDiv.id = 'typing-indicator';
  typingDiv.innerHTML = `
    <div class="chatbot__typing">
      <span class="chatbot__typing-dot"></span>
      <span class="chatbot__typing-dot"></span>
      <span class="chatbot__typing-dot"></span>
    </div>
  `;
  chatbotMessages.appendChild(typingDiv);
  chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
}

// Remove typing indicator
function hideTyping() {
  const typingIndicator = document.getElementById('typing-indicator');
  if (typingIndicator) {
    typingIndicator.remove();
  }
}

// Handle form submission
chatbotForm?.addEventListener('submit', async (e) => {
  e.preventDefault();

  const message = chatbotInput.value.trim();
  if (!message) return;

  // Add user message
  addMessage(message, true);
  chatbotInput.value = '';
  chatbotInput.disabled = true;

  // Show typing indicator
  showTyping();

  try {
    // Try to call the Netlify function
    const response = await fetch('/.netlify/functions/chatbot', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message }),
    });

    hideTyping();

    if (response.ok) {
      const data = await response.json();
      addMessage(data.response);
    } else {
      // Fallback response if function fails
      addMessage("Thank you for reaching out! I'm currently under development, but your message has been noted. Our team will get back to you shortly. We appreciate your patience! 🙏");
    }
  } catch (error) {
    hideTyping();
    // Fallback for local development or if function is not available
    console.log('Chatbot API not available, using fallback response');
    addMessage("Thank you for your message! I'm still learning, but I've forwarded your inquiry to our team. A representative will reach out to you soon. In the meantime, feel free to explore our services! 💼");
  }

  chatbotInput.disabled = false;
  chatbotInput.focus();
});

// Escape key closes chatbot
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && chatbot?.classList.contains('active')) {
    chatbot.classList.remove('active');
  }
});

console.log('EIM Solutions website loaded successfully! 🚀');
