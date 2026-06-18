/**
 * auth.js
 * Simple password protection for static sites.
 * Note: This is client-side security. It's enough to keep casual users out,
 * but determined users can see the logic.
 */
(function() {
  'use strict';

  // The SHA256 hash of the password "beatles1964"
  // You can change this to any password you like.
  // To generate a new hash, use: CryptoJS.SHA256("yourpassword").toString()
  const CORRECT_HASH = "805646f8821949175249596545228562309141f2216892305537552594411132";

  const gate = document.getElementById('password-gate');
  const mainContent = document.getElementById('main-content');
  const input = document.getElementById('password-input');
  const btn = document.getElementById('unlock-btn');
  const error = document.getElementById('error-msg');

  function checkPassword() {
    const password = input.value;
    const hash = CryptoJS.SHA256(password).toString();

    if (hash === CORRECT_HASH) {
      // Success!
      gate.classList.add('hidden');
      mainContent.classList.remove('hidden');
      mainContent.classList.add('fade-in-up');
      
      // Store in session so they don't have to re-enter during the same session
      sessionStorage.setItem('site_unlocked', 'true');
    } else {
      // Fail
      error.classList.remove('hidden');
      input.value = '';
      input.focus();
      
      // Shake animation effect
      gate.animate([
        { transform: 'translateX(0)' },
        { transform: 'translateX(-10px)' },
        { transform: 'translateX(10px)' },
        { transform: 'translateX(-10px)' },
        { transform: 'translateX(10px)' },
        { transform: 'translateX(0)' }
      ], { duration: 400 });
    }
  }

  // Check session storage on load
  if (sessionStorage.getItem('site_unlocked') === 'true') {
    gate.classList.add('hidden');
    mainContent.classList.remove('hidden');
  }

  // Event listeners
  btn.addEventListener('click', checkPassword);
  input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') checkPassword();
  });
})();
