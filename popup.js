// Load saved credentials when popup opens
document.addEventListener('DOMContentLoaded', async () => {
  const data = await chrome.storage.local.get(['username', 'password', 'autoLogin']);
  
  if (data.username) {
    document.getElementById('username').value = data.username;
  }
  if (data.password) {
    document.getElementById('password').value = data.password;
  }
  document.getElementById('autoLogin').checked = data.autoLogin || false;
});

// Save credentials
document.getElementById('saveBtn').addEventListener('click', async () => {
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;
  const autoLogin = document.getElementById('autoLogin').checked;
  
  if (!username || !password) {
    showStatus('Please enter both username and password', 'error');
    return;
  }
  
  await chrome.storage.local.set({
    username: username,
    password: password,
    autoLogin: autoLogin
  });
  
  showStatus('Credentials saved successfully!', 'success');
});

// Clear credentials
document.getElementById('clearBtn').addEventListener('click', async () => {
  await chrome.storage.local.clear();
  document.getElementById('username').value = '';
  document.getElementById('password').value = '';
  document.getElementById('autoLogin').checked = false;
  showStatus('Credentials cleared', 'success');
});

// Show status message
function showStatus(message, type) {
  const statusDiv = document.getElementById('status');
  statusDiv.textContent = message;
  statusDiv.className = 'status ' + type;
  
  setTimeout(() => {
    statusDiv.textContent = '';
    statusDiv.className = '';
  }, 3000);
}