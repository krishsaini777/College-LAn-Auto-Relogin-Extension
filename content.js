// This script runs on the login page
console.log('College LAN Auto-Login script loaded');

// Helper function to properly set input values (bypasses React/Vue setters)
function setNativeValue(element, value) {
  const valueSetter = Object.getOwnPropertyDescriptor(element, 'value')?.set 
    || Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  valueSetter.call(element, value);
}

(async function() {
  // Get saved credentials
  const data = await chrome.storage.local.get(['username', 'password', 'autoLogin']);
  
  console.log('Auto-login enabled:', data.autoLogin);
  console.log('Credentials saved:', !!data.username && !!data.password);
  
  // Only proceed if auto-login is enabled and credentials exist
  if (!data.autoLogin || !data.username || !data.password) {
    console.log('Auto-login not configured or disabled');
    return;
  }
  
  // Wait a bit for page to fully load
  setTimeout(() => {
    console.log('Attempting auto-login...');
    fillAndSubmitLogin(data.username, data.password);
  }, 1000);
  
  // Set up periodic check (every 30 seconds) to detect logout
  setInterval(async () => {
    const currentData = await chrome.storage.local.get(['username', 'password', 'autoLogin']);
    
    if (currentData.autoLogin && isLoginPageVisible()) {
      console.log('Logout detected, attempting auto-login...');
      fillAndSubmitLogin(currentData.username, currentData.password);
    }
  }, 30000); // Check every 30 seconds
})();

function isLoginPageVisible() {
  // Check if username and password fields are visible (means we're logged out)
  const usernameField = findUsernameField();
  const passwordField = findPasswordField();
  
  return usernameField && passwordField && 
         usernameField.value === '' && 
         passwordField.value === '';
}

function findUsernameField() {
  // Try multiple selectors for username field
  const selectors = [
    'input[placeholder="Username"]',
    'input[type="text"]',
    'input[name="username"]',
    'input[name="user"]',
    '#username'
  ];
  
  for (const selector of selectors) {
    const field = document.querySelector(selector);
    if (field) return field;
  }
  return null;
}

function findPasswordField() {
  // Try multiple selectors for password field
  const selectors = [
    'input[placeholder="Password"]',
    'input[type="password"]',
    'input[name="password"]',
    '#password'
  ];
  
  for (const selector of selectors) {
    const field = document.querySelector(selector);
    if (field) return field;
  }
  return null;
}

function findSubmitButton() {
  // Try multiple selectors for submit button
  const buttons = document.querySelectorAll('button');
  for (const btn of buttons) {
    if (btn.textContent.includes('Sign in') || btn.textContent.includes('Login')) {
      return btn;
    }
  }
  
  return document.querySelector('input[type="submit"]') ||
         document.querySelector('button[type="submit"]') ||
         document.querySelector('button');
}

function fillAndSubmitLogin(username, password) {
  const usernameField = findUsernameField();
  const passwordField = findPasswordField();
  const submitButton = findSubmitButton();
  
  console.log('Username field found:', !!usernameField);
  console.log('Password field found:', !!passwordField);
  console.log('Submit button found:', !!submitButton);
  
  if (!usernameField || !passwordField) {
    console.error('Could not find login fields');
    return;
  }
  
  // Set autocomplete attributes if missing
  if (!usernameField.hasAttribute('autocomplete')) {
    usernameField.setAttribute('autocomplete', 'username');
  }
  if (!passwordField.hasAttribute('autocomplete')) {
    passwordField.setAttribute('autocomplete', 'current-password');
  }
  
  // Focus on username field first
  usernameField.focus();
  
  // Fill in credentials using proper input simulation
  setNativeValue(usernameField, username);
  setNativeValue(passwordField, password);
  
  console.log('Credentials filled');
  
  // Trigger all necessary events
  ['input', 'change', 'blur', 'keyup'].forEach(eventType => {
    usernameField.dispatchEvent(new Event(eventType, { bubbles: true }));
  });
  
  ['input', 'change', 'blur', 'keyup'].forEach(eventType => {
    passwordField.dispatchEvent(new Event(eventType, { bubbles: true }));
  });
  
  // Submit with focus on password field
  setTimeout(() => {
    passwordField.focus();
    
    if (submitButton) {
      console.log('Clicking submit button...');
      
      // Remove any disabled attribute
      submitButton.removeAttribute('disabled');
      
      // Try direct click
      submitButton.click();
      
      // Try MouseEvent
      submitButton.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      submitButton.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
      submitButton.dispatchEvent(new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        view: window
      }));
      
      console.log('Button clicked with multiple methods');
    }
    
    // Try form submit
    const form = usernameField.closest('form');
    if (form) {
      setTimeout(() => {
        console.log('Submitting form directly...');
        
        // Trigger form submit event
        form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
        
        // Then actually submit
        form.submit();
        console.log('Form submitted');
      }, 200);
    }
    
    // Try Enter key on password field
    setTimeout(() => {
      const enterEvent = new KeyboardEvent('keydown', {
        key: 'Enter',
        code: 'Enter',
        keyCode: 13,
        which: 13,
        bubbles: true,
        cancelable: true
      });
      
      passwordField.dispatchEvent(enterEvent);
      console.log('Enter key dispatched');
    }, 400);
  }, 1000);
}