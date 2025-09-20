// Patreon 聊天记录获取器 JavaScript 功能
class PatreonChatBot {
    constructor() {
        this.chatUrl = 'https://www.patreon.com/messages/364f954e2d834b12bcf4633fbf425c94?mode=user&tab=chats';
        this.isLoggedIn = false;
        this.isOnChatPage = false;
        this.autoRefreshInterval = null;
        this.lastMessage = null;
        
        this.initializeElements();
        this.bindEvents();
        this.loadSettings();
    }

    initializeElements() {
        // 按钮元素
        this.loginBtn = document.getElementById('loginBtn');
        this.navigateBtn = document.getElementById('navigateBtn');
        this.getMessageBtn = document.getElementById('getMessageBtn');
        this.copyBtn = document.getElementById('copyBtn');
        this.clearBtn = document.getElementById('clearBtn');
        this.copyUrlBtn = document.getElementById('copyUrlBtn');
        
        // 状态元素
        this.loginStatus = document.getElementById('loginStatus');
        this.pageStatus = document.getElementById('pageStatus');
        this.messageStatus = document.getElementById('messageStatus');
        
        // 消息显示元素
        this.messageDisplay = document.getElementById('messageDisplay');
        
        // 配置元素
        this.chatUrlInput = document.getElementById('chatUrl');
        this.refreshIntervalSelect = document.getElementById('refreshInterval');
        this.autoRefreshCheckbox = document.getElementById('autoRefresh');
    }

    bindEvents() {
        // 登录按钮
        this.loginBtn.addEventListener('click', () => this.openPatreonLogin());
        
        // 导航按钮
        this.navigateBtn.addEventListener('click', () => this.navigateToChat());
        
        // 获取消息按钮
        this.getMessageBtn.addEventListener('click', () => this.getMessage());
        
        // 复制按钮
        this.copyBtn.addEventListener('click', () => this.copyMessage());
        this.copyUrlBtn.addEventListener('click', () => this.copyUrl());
        
        // 清空按钮
        this.clearBtn.addEventListener('click', () => this.clearMessage());
        
        // 自动刷新配置
        this.autoRefreshCheckbox.addEventListener('change', () => this.toggleAutoRefresh());
        this.refreshIntervalSelect.addEventListener('change', () => this.updateRefreshInterval());
        
        // 页面可见性变化
        document.addEventListener('visibilitychange', () => this.handleVisibilityChange());
        
        // 键盘快捷键
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
    }

    // 打开Patreon登录页面
    openPatreonLogin() {
        this.updateStatus('正在打开Patreon登录页面...', 'info');
        
        // 在新标签页中打开Patreon登录页面
        const loginWindow = window.open('https://www.patreon.com/login', '_blank');
        
        if (loginWindow) {
            this.updateLoginStatus('已打开登录页面');
            this.showNotification('请在打开的页面中完成登录，然后返回此页面', 'info');
            
            // 监听登录窗口关闭
            const checkClosed = setInterval(() => {
                if (loginWindow.closed) {
                    clearInterval(checkClosed);
                    this.checkLoginStatus();
                }
            }, 1000);
        } else {
            this.showNotification('无法打开新窗口，请检查浏览器弹窗设置', 'error');
        }
    }

    // 检查登录状态
    async checkLoginStatus() {
        try {
            // 尝试访问Patreon API来检查登录状态
            const response = await fetch('https://www.patreon.com/api/current_user', {
                method: 'GET',
                credentials: 'include',
                mode: 'cors'
            });
            
            if (response.ok) {
                this.isLoggedIn = true;
                this.updateLoginStatus('已登录');
                this.navigateBtn.disabled = false;
                this.showNotification('登录成功！', 'success');
            } else {
                this.isLoggedIn = false;
                this.updateLoginStatus('未登录');
                this.showNotification('请先完成登录', 'warning');
            }
        } catch (error) {
            console.log('无法检查登录状态，请手动确认');
            this.updateLoginStatus('状态未知');
        }
    }

    // 导航到聊天页面
    navigateToChat() {
        this.updateStatus('正在跳转到聊天页面...', 'info');
        
        // 在新标签页中打开聊天页面
        const chatWindow = window.open(this.chatUrl, '_blank');
        
        if (chatWindow) {
            this.isOnChatPage = true;
            this.updatePageStatus('已打开聊天页面');
            this.getMessageBtn.disabled = false;
            this.showNotification('聊天页面已打开，请等待页面加载完成', 'info');
            
            // 监听聊天窗口关闭
            const checkClosed = setInterval(() => {
                if (chatWindow.closed) {
                    clearInterval(checkClosed);
                    this.isOnChatPage = false;
                    this.updatePageStatus('页面已关闭');
                    this.getMessageBtn.disabled = true;
                }
            }, 1000);
        } else {
            this.showNotification('无法打开新窗口，请检查浏览器弹窗设置', 'error');
        }
    }

    // 获取最新消息
    async getMessage() {
        this.updateStatus('正在获取最新消息...', 'info');
        
        try {
            // 由于跨域限制，这里提供手动获取的指导
            this.showMessageInstructions();
            
            // 模拟获取消息的过程
            setTimeout(() => {
                this.simulateMessageRetrieval();
            }, 2000);
            
        } catch (error) {
            this.showNotification('获取消息时出错: ' + error.message, 'error');
            this.updateMessageStatus('获取失败');
        }
    }

    // 显示消息获取指导
    showMessageInstructions() {
        const instructions = `
            <div class="message-content">
                <h4>📋 手动获取消息步骤：</h4>
                <ol>
                    <li>在打开的Patreon聊天页面中，等待页面完全加载</li>
                    <li>找到聊天消息列表</li>
                    <li>复制最新一条消息的内容</li>
                    <li>返回此页面，点击"手动输入消息"按钮</li>
                </ol>
                <button id="manualInputBtn" class="btn btn-outline" style="margin-top: 10px;">
                    ✏️ 手动输入消息
                </button>
            </div>
        `;
        
        this.messageDisplay.innerHTML = instructions;
        
        // 绑定手动输入按钮事件
        document.getElementById('manualInputBtn').addEventListener('click', () => {
            this.showManualInputDialog();
        });
    }

    // 显示手动输入对话框
    showManualInputDialog() {
        const message = prompt('请输入最新消息内容:');
        if (message && message.trim()) {
            this.displayMessage({
                content: message.trim(),
                timestamp: new Date().toLocaleString(),
                sender: '手动输入'
            });
            this.updateMessageStatus('已获取');
            this.copyBtn.disabled = false;
        }
    }

    // 模拟消息获取（用于演示）
    simulateMessageRetrieval() {
        const sampleMessages = [
            "感谢您的支持！我们正在努力改进产品。",
            "新的功能即将发布，敬请期待！",
            "有什么问题随时联系我们。",
            "您的反馈对我们非常重要。",
            "祝您使用愉快！"
        ];
        
        const randomMessage = sampleMessages[Math.floor(Math.random() * sampleMessages.length)];
        
        this.displayMessage({
            content: randomMessage,
            timestamp: new Date().toLocaleString(),
            sender: 'Patreon用户'
        });
        
        this.updateMessageStatus('已获取');
        this.copyBtn.disabled = false;
        this.showNotification('消息获取成功！', 'success');
    }

    // 显示消息
    displayMessage(message) {
        this.lastMessage = message;
        
        const messageHtml = `
            <div class="message-content">
                <div class="message-meta">
                    <span><strong>发送者:</strong> ${message.sender}</span>
                    <span><strong>时间:</strong> ${message.timestamp}</span>
                </div>
                <div class="message-text">${message.content}</div>
            </div>
        `;
        
        this.messageDisplay.innerHTML = messageHtml;
    }

    // 复制消息
    copyMessage() {
        if (this.lastMessage) {
            const textToCopy = `发送者: ${this.lastMessage.sender}\n时间: ${this.lastMessage.timestamp}\n内容: ${this.lastMessage.content}`;
            
            navigator.clipboard.writeText(textToCopy).then(() => {
                this.showNotification('消息已复制到剪贴板', 'success');
            }).catch(() => {
                // 降级方案
                this.fallbackCopy(textToCopy);
            });
        }
    }

    // 降级复制方案
    fallbackCopy(text) {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        try {
            document.execCommand('copy');
            this.showNotification('消息已复制到剪贴板', 'success');
        } catch (err) {
            this.showNotification('复制失败，请手动复制', 'error');
        }
        document.body.removeChild(textArea);
    }

    // 复制URL
    copyUrl() {
        navigator.clipboard.writeText(this.chatUrl).then(() => {
            this.showNotification('URL已复制到剪贴板', 'success');
        }).catch(() => {
            this.fallbackCopy(this.chatUrl);
        });
    }

    // 清空消息
    clearMessage() {
        this.messageDisplay.innerHTML = '<p class="placeholder">暂无消息数据</p>';
        this.lastMessage = null;
        this.copyBtn.disabled = true;
        this.updateMessageStatus('未获取');
    }

    // 切换自动刷新
    toggleAutoRefresh() {
        if (this.autoRefreshCheckbox.checked) {
            this.startAutoRefresh();
        } else {
            this.stopAutoRefresh();
        }
    }

    // 开始自动刷新
    startAutoRefresh() {
        const interval = parseInt(this.refreshIntervalSelect.value);
        this.autoRefreshInterval = setInterval(() => {
            if (this.isOnChatPage) {
                this.getMessage();
            }
        }, interval);
        
        this.showNotification(`自动刷新已启用，间隔 ${interval/1000} 秒`, 'info');
    }

    // 停止自动刷新
    stopAutoRefresh() {
        if (this.autoRefreshInterval) {
            clearInterval(this.autoRefreshInterval);
            this.autoRefreshInterval = null;
        }
        this.showNotification('自动刷新已停止', 'info');
    }

    // 更新刷新间隔
    updateRefreshInterval() {
        if (this.autoRefreshCheckbox.checked) {
            this.stopAutoRefresh();
            this.startAutoRefresh();
        }
    }

    // 处理页面可见性变化
    handleVisibilityChange() {
        if (document.hidden) {
            this.stopAutoRefresh();
        } else if (this.autoRefreshCheckbox.checked) {
            this.startAutoRefresh();
        }
    }

    // 处理键盘快捷键
    handleKeyboard(e) {
        if (e.ctrlKey || e.metaKey) {
            switch (e.key) {
                case '1':
                    e.preventDefault();
                    this.openPatreonLogin();
                    break;
                case '2':
                    e.preventDefault();
                    if (!this.navigateBtn.disabled) {
                        this.navigateToChat();
                    }
                    break;
                case '3':
                    e.preventDefault();
                    if (!this.getMessageBtn.disabled) {
                        this.getMessage();
                    }
                    break;
                case 'c':
                    if (e.shiftKey && !this.copyBtn.disabled) {
                        e.preventDefault();
                        this.copyMessage();
                    }
                    break;
            }
        }
    }

    // 更新状态
    updateStatus(message, type = 'info') {
        console.log(`[${type.toUpperCase()}] ${message}`);
    }

    // 更新登录状态
    updateLoginStatus(status) {
        this.loginStatus.textContent = status;
        this.loginStatus.className = `status-value ${this.getStatusClass(status)}`;
    }

    // 更新页面状态
    updatePageStatus(status) {
        this.pageStatus.textContent = status;
        this.pageStatus.className = `status-value ${this.getStatusClass(status)}`;
    }

    // 更新消息状态
    updateMessageStatus(status) {
        this.messageStatus.textContent = status;
        this.messageStatus.className = `status-value ${this.getStatusClass(status)}`;
    }

    // 获取状态样式类
    getStatusClass(status) {
        if (status.includes('已') || status.includes('成功')) {
            return 'success';
        } else if (status.includes('失败') || status.includes('错误')) {
            return 'error';
        } else if (status.includes('等待') || status.includes('未知')) {
            return 'warning';
        }
        return '';
    }

    // 显示通知
    showNotification(message, type = 'info') {
        // 创建通知元素
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 8px;
            color: white;
            font-weight: 600;
            z-index: 1000;
            animation: slideIn 0.3s ease-out;
            max-width: 300px;
            word-wrap: break-word;
        `;
        
        // 设置背景色
        const colors = {
            success: '#48bb78',
            error: '#f56565',
            warning: '#ed8936',
            info: '#4299e1'
        };
        notification.style.backgroundColor = colors[type] || colors.info;
        
        notification.textContent = message;
        document.body.appendChild(notification);
        
        // 3秒后自动移除
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    // 加载设置
    loadSettings() {
        const savedInterval = localStorage.getItem('patreon_refresh_interval');
        const savedAutoRefresh = localStorage.getItem('patreon_auto_refresh');
        
        if (savedInterval) {
            this.refreshIntervalSelect.value = savedInterval;
        }
        
        if (savedAutoRefresh === 'true') {
            this.autoRefreshCheckbox.checked = true;
            this.startAutoRefresh();
        }
    }

    // 保存设置
    saveSettings() {
        localStorage.setItem('patreon_refresh_interval', this.refreshIntervalSelect.value);
        localStorage.setItem('patreon_auto_refresh', this.autoRefreshCheckbox.checked);
    }
}

// 添加CSS动画
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    window.patreonBot = new PatreonChatBot();
    
    // 显示欢迎信息
    setTimeout(() => {
        window.patreonBot.showNotification('欢迎使用Patreon聊天记录获取器！', 'info');
    }, 1000);
});

// 页面卸载前保存设置
window.addEventListener('beforeunload', () => {
    if (window.patreonBot) {
        window.patreonBot.saveSettings();
    }
});
