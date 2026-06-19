document.addEventListener('DOMContentLoaded', () => {
  const saveBtn = document.getElementById('save-btn');
  const aiGroupBtn = document.getElementById('ai-group-btn');
  const workspaceNameInput = document.getElementById('workspace-name');
  const container = document.getElementById('workspace-container');

  // Load and display saved workspaces
  function displayWorkspaces() {
    chrome.storage.local.get({ workspaces: {} }, (data) => {
      container.innerHTML = '';
      const list = data.workspaces;
      
      if (Object.keys(list).length === 0) {
        container.innerHTML = '<div style="color:#666; text-align:center; font-size:12px;">No saved workspaces yet.</div>';
        return;
      }

      for (let key in list) {
        const item = document.createElement('div');
        item.className = 'workspace-item';
        
        item.innerHTML = `
          <span class="workspace-name">${key} (${list[key].length} tabs)</span>
          <div class="action-links">
            <span class="launch-lnk" data-id="${key}">Launch</span>
            <span class="delete-lnk" data-id="${key}" style="color:#666;">X</span>
          </div>
        `;
        container.appendChild(item);
      }

      // Add event listeners to dynamic elements
      document.querySelectorAll('.launch-lnk').forEach(btn => {
        btn.addEventListener('click', (e) => launchWorkspace(e.target.dataset.id));
      });
      document.querySelectorAll('.delete-lnk').forEach(btn => {
        btn.addEventListener('click', (e) => deleteWorkspace(e.target.dataset.id));
      });
    });
  }

  // Save current window tabs
  saveBtn.addEventListener('click', () => {
    const name = workspaceNameInput.value.trim();
    if (!name) return;

    chrome.tabs.query({ currentWindow: true }, (tabs) => {
      const urls = tabs.map(tab => tab.url).filter(url => !url.startsWith('chrome://'));
      
      chrome.storage.local.get({ workspaces: {} }, (data) => {
        const currentWorkspaces = data.workspaces;
        currentWorkspaces[name] = urls;
        
        chrome.storage.local.set({ workspaces: currentWorkspaces }, () => {
          workspaceNameInput.value = '';
          displayWorkspaces();
        });
      });
    });
  });

  // Launch a saved workspace
  function launchWorkspace(name) {
    chrome.storage.local.get({ workspaces: {} }, (data) => {
      const urls = data.workspaces[name];
      if (urls && urls.length > 0) {
        urls.forEach((url, index) => {
          if (index === 0) {
            chrome.tabs.create({ url: url });
          } else {
            chrome.tabs.create({ url: url, active: false });
          }
        });
      }
    });
  }

  // Delete a workspace
  function deleteWorkspace(name) {
    chrome.storage.local.get({ workspaces: {} }, (data) => {
      const currentWorkspaces = data.workspaces;
      delete currentWorkspaces[name];
      chrome.storage.local.set({ workspaces: currentWorkspaces }, () => {
        displayWorkspaces();
      });
    });
  }

  // AI Smart Grouping Feature
  aiGroupBtn.addEventListener('click', () => {
    chrome.tabs.query({ currentWindow: true }, async (tabs) => {
      // Filter out internal system pages
      const validTabs = tabs.filter(tab => !tab.url.startsWith('chrome://'));
      
      for (let tab of validTabs) {
        let title = tab.title.toLowerCase();
        let url = tab.url.toLowerCase();
        let color = 'grey';
        let titleGroup = 'General';

        // Direct AI-driven logic classification rule simulation
        if (title.includes('github') || title.includes('stack') || title.includes('docs') || url.includes('localhost')) {
          titleGroup = 'Development';
          color = 'red';
        } else if (title.includes('youtube') || title.includes('netflix') || title.includes('spotify')) {
          titleGroup = 'Media';
          color = 'orange';
        } else if (title.includes('google') || title.includes('drive') || title.includes('notion') || title.includes('meet')) {
          titleGroup = 'Productivity';
          color = 'blue';
        }

        // Create or add to native browser tab groups
        chrome.tabs.group({ tabIds: tab.id }, (groupId) => {
          chrome.tabGroups.update(groupId, { title: titleGroup, color: color });
        });
      }
    });
  });

  // Initial render
  displayWorkspaces();
});