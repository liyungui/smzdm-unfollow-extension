# 什么值得买 一键取消关注 Chrome 插件

## 说明
在 `https://zhiyou.smzdm.com/guanzhu/daren/` 页面顶部右侧添加一个“一键取消”按钮，点击后自动获取关注列表并批量取消关注。

## 使用方式
1. 打开 Chrome，进入 `chrome://extensions/`
2. 打开右上角“开发者模式”
3. 点击“加载已解压的扩展程序”
4. 选择 `smzdm-unfollow-extension` 目录
5. 打开 `https://zhiyou.smzdm.com/guanzhu/daren/` 页面，顶部右侧会出现“一键取消”按钮

## 文件说明
- `manifest.json` - 插件配置
- `content.js` - 注入页面按钮并执行取消关注逻辑
- `content.css` - 按钮样式

## 注意
- 插件仅在目标页面匹配时生效
