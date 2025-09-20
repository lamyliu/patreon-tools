#!/bin/bash

# Patreon 聊天记录获取器启动脚本

echo "🎭 启动 Patreon 聊天记录获取器..."
echo ""

# 检查当前目录
if [ ! -f "index.html" ]; then
    echo "❌ 错误: 请在包含 index.html 的目录中运行此脚本"
    exit 1
fi

# 获取当前目录的绝对路径
CURRENT_DIR=$(pwd)
echo "📁 当前目录: $CURRENT_DIR"

# 尝试使用不同的方法打开浏览器
echo "🌐 正在打开浏览器..."

# macOS
if [[ "$OSTYPE" == "darwin"* ]]; then
    open "file://$CURRENT_DIR/index.html"
    echo "✅ 已在 macOS 中打开浏览器"
# Linux
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    if command -v xdg-open &> /dev/null; then
        xdg-open "file://$CURRENT_DIR/index.html"
        echo "✅ 已在 Linux 中打开浏览器"
    else
        echo "❌ 未找到 xdg-open 命令"
        exit 1
    fi
# Windows (Git Bash)
elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "cygwin" ]]; then
    start "file://$CURRENT_DIR/index.html"
    echo "✅ 已在 Windows 中打开浏览器"
else
    echo "❌ 不支持的操作系统: $OSTYPE"
    echo "请手动在浏览器中打开: file://$CURRENT_DIR/index.html"
    exit 1
fi

echo ""
echo "🚀 Patreon 聊天记录获取器已启动！"
echo "📖 使用说明请查看 README.md 文件"
echo ""
echo "💡 提示:"
echo "   - 确保允许浏览器弹窗"
echo "   - 需要有效的 Patreon 账户"
echo "   - 建议使用 Chrome 浏览器以获得最佳体验"
