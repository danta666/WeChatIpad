# 技术文章

[中文首页](../README.md) · [English](../README_EN.md) · [示例与命令](../examples/README.md) · [FAQ](../FAQ.md)

从一个现象入手，先在本地复现，再决定你的产品应该怎样处理。文中的设备、店铺、咨询和状态均为教学用的模拟数据。

| 遇到的情况 | 文章 | 配套材料 |
| --- | --- | --- |
| 客服搜到两个同名视频，选错了店铺 | [视频号检索中的同名作品与翻页去重](video-catalog.md) | [Python 检索](../examples/python-demo/catalog.py) |
| 换了设备，上一轮扫码结果才到 | [微信 iPad 与 Mac 登录界面怎样处理迟到的确认](device-login.md) | [界面](../examples/login-ui/index.html) · [Java](../examples/java-demo/LoginDemo.java) |
| 四次回调只收到三条咨询 | [Webhook 重试、重复投递与冲突](webhook-retries.md) | [本机重放](../examples/webhook-demo/replay.py) |
| 机器人拿到了答案，客服还要看什么 | [微信机器人如何区分草稿和人工复核](reply-review.md) | [Node.js 收件箱](../examples/nodejs-demo/inbox.js) |
| 客服需要提交一份可复现的问题报告 | [如何用虚构样本排查登录和回调问题](safe-troubleshooting.md) | [FAQ](../FAQ.md) |

如果只想验证一个结果，先运行 `python examples/webhook-demo/replay.py`。看到 `deliveries=4 stored=3` 后，打开 [四条投递记录](../examples/fixtures/events.json)，看看哪两条完全相同。
