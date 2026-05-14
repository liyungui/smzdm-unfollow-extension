const BUTTON_ID = 'smzdm-unfollow-button';
const TOOLBAR_ID = 'smzdm-unfollow-toolbar';
let isRunning = false;

function showToast(message, timeout = 3000) {
  let toast = document.getElementById('smzdm-unfollow-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'smzdm-unfollow-toast';
    toast.className = 'smzdm-unfollow-toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.style.display = 'block';
  window.clearTimeout(toast.hideTimer);
  toast.hideTimer = window.setTimeout(() => {
    toast.style.display = 'none';
  }, timeout);
}

function updateButtonLabel(label) {
  const button = document.getElementById(BUTTON_ID);
  if (button) {
    button.textContent = label;
  }
}

function disableButton(disabled) {
  const button = document.getElementById(BUTTON_ID);
  if (button) {
    button.disabled = disabled;
  }
}

function createToolbar() {
  if (document.getElementById(TOOLBAR_ID)) {
    return;
  }

  const toolbar = document.createElement('div');
  toolbar.id = TOOLBAR_ID;
  toolbar.className = 'smzdm-unfollow-toolbar';

  const button = document.createElement('button');
  button.id = BUTTON_ID;
  button.textContent = '一键取消';
  button.addEventListener('click', handleButtonClick);

  toolbar.appendChild(button);

  const insertTarget = findInsertTarget();
  if (insertTarget) {
    insertTarget.insertAdjacentElement('afterbegin', toolbar);
  } else {
    document.body.insertAdjacentElement('afterbegin', toolbar);
  }
}

function findInsertTarget() {
  const selectors = [
    '.manage-darenn-list',
    '.manage-daren',
    '.smzdm-main',
    '.main',
    '#content',
    'body'
  ];
  for (const selector of selectors) {
    const element = document.querySelector(selector);
    if (element) {
      return element;
    }
  }
  return null;
}

async function fetchAllFollows() {
  const fullFollowList = [];
  const url = 'https://zhiyou.smzdm.com/guanzhu/daren/';

  try {
    const response = await fetch(url);
    if (!response.ok) {
      showToast(`关注列表加载失败 (状态: ${response.status})`);
      return fullFollowList;
    }
    const htmlText = await response.text();
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlText, 'text/html');
    const items = doc.querySelectorAll('.manage-darenn-item');
    if (items.length === 0) {
      showToast('没有找到关注项目，获取结束。');
      return fullFollowList;
    }
    items.forEach(item => {
      const unfollowButton = item.querySelector('.J_user_focus');
      if (unfollowButton) {
        fullFollowList.push({
          type: unfollowButton.dataset.type,
          id: unfollowButton.dataset.cate,
          name: item.querySelector('a.focus-name')?.textContent.trim() || '未知名称'
        });
      }
    });
  } catch (error) {
    showToast('获取时发生错误: ' + error);
  }
  showToast(`列表获取完成，找到 ${fullFollowList.length} 个关注。`);
  return fullFollowList;
}

async function unfollowAllItems(itemList) {
  if (!itemList || itemList.length === 0) {
    showToast('列表为空，无需取消关注。');
    return;
  }
  let successCount = 0;
  let failCount = 0;

  for (const item of itemList) {
    const body = new URLSearchParams();
    body.append('follow', '0');
    body.append('type', item.type);
    body.append('keyword', item.id);
    body.append('source', '无');
    body.append('client_type', 'PC');
    body.append('sourcePage', window.location.href);
    body.append('is_detail', '0');

    try {
      const response = await fetch('https://zhiyou.smzdm.com/guanzhu/ajax_follow', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
          'X-Requested-With': 'XMLHttpRequest'
        },
        body: body.toString()
      });
      const result = await response.json();
      if (result.error_code === 0) {
        showToast(`成功取消关注: ${item.name} (ID: ${item.id})`);
        successCount++;
      } else {
        showToast(`取消关注失败: ${item.name}. 原因: ${result.error_msg}`);
        failCount++;
      }
    } catch (error) {
      showToast(`取消关注时发生网络错误: ${item.name} ${error}`);
      failCount++;
    }
    await new Promise(resolve => setTimeout(resolve, 2000));// 每次请求后等待2秒以上，避免过快触发反爬机制
  }
  showToast(`完成：成功 ${successCount}，失败 ${failCount}`);
}

async function handleButtonClick() {
  if (isRunning) {
    return;
  }
  isRunning = true;
  disableButton(true);
  updateButtonLabel('处理中...');
  showToast('正在获取关注列表，请稍候…', 2000);

  while (true) {
    const listToUnfollow = await fetchAllFollows();
    if (listToUnfollow.length === 0) {
      showToast('全部取消完成。', 3000);
      break;
    }
    await unfollowAllItems(listToUnfollow);
  }

  updateButtonLabel('一键取消');
  disableButton(false);
  isRunning = false;
}

function waitForPage() {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      createToolbar();
    });
  } else {
    createToolbar();
  }

  const observer = new MutationObserver(() => {
    if (!document.getElementById(TOOLBAR_ID)) {
      createToolbar();
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
}

waitForPage();
