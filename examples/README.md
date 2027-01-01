# 本地示例 · 从登录界面到客服收件箱

[返回首页](../README.md) · [English](../README_EN.md) · [技术文章](../docs/README.md) · [排查问题](../FAQ.md)

想先看界面，下载仓库的 ZIP 并解压，用浏览器打开 [login-ui/index.html](login-ui/index.html)。GitHub 的文件页只展示 HTML 源码。请保留同目录下的 CSS、JS 和两个 SVG 文件。

这五个示例各自独立。界面和 Java 演示同一个登录流程。Python、Node.js 和 Webhook 以一家虚构茶铺为例，展示怎样把视频咨询放进客服工作台。运行某一项无需安装其他语言，也无需填写任何凭据。

| 想验证的行为 | 入口 | 最低环境 |
| --- | --- | --- |
| 切换设备、手动确认和过期重试 | [登录界面](login-ui/index.html) | 现代桌面浏览器 |
| 上一次扫码的结果会不会影响下一次 | [Java](java-demo/LoginDemo.java) | JDK 8 |
| 同名视频和重复翻页能否区分 | [Python](python-demo/catalog.py) | Python 3.9 |
| 客服应该看到草稿还是人工复核提醒 | [Node.js](nodejs-demo/inbox.js) | Node.js 18 |
| 同一条咨询投递两次会留下几条记录 | [Webhook](webhook-demo/replay.py) | Python 3.9 |

## 01　登录界面

1. 切换 Mac 和 iPad，选择模拟区域。设备名称可以留空，填写时只用虚构名称。
2. 点击「开始模拟登录」和「模拟扫码」。此时状态是 `WAIT_CONFIRM`，还可以取消。
3. 点击「模拟确认」，看到 `READY`。退出后可重新选设备。
4. 再试一轮，点「模拟过期」，然后点「重新开始」。两步共用 60 秒，扫码不会延长倒计时。

页面右上角的「重置」清除内存记录。没有可扫描的登录码，也不会产生微信会话。Java 示例不需要与此页面同时运行。

## 02　Java 跟踪一次过期与迟到的扫码

以下命令均从**仓库根目录**执行。先在一个新的工作目录中编译。已有 `examples/build` 目录时跳过第一行。

```sh
mkdir examples/build
javac -encoding UTF-8 -d examples/build examples/java-demo/LoginDemo.java examples/java-demo/LoginDemoTest.java
java -cp examples/build LoginDemo
```

```text
WAIT_SCAN
WAIT_CONFIRM
READY
Timeout: EXPIRED
Late scan: WAIT_SCAN
```

最后一行表示新一轮仍在等待扫码。上一轮迟到的操作没有推动新一轮。示例使用模拟时刻，无需真的等一分钟。[查看状态处理思路](../docs/device-login.md)

## 03　Python 查找两条同名作品

```sh
python examples/python-demo/catalog.py
python examples/python-demo/catalog.py "怎么泡"
```

第一条命令默认查「春茶」。两页合计四条，去重后是 `clips=3`。第二条只命中两条同名作品。

```text
tea-01  春茶怎么泡  /  山间茶铺
tea-03  春茶怎么泡  /  小院茶房
clips=2
```

把关键词换成「咖啡」会看到 `clips=0`。macOS 或 Linux 若没有 `python` 命令，请使用 `python3`。如果终端显示中文乱码，可用 `python -X utf8` 替换 `python`。

## 04　Node.js 给客服准备草稿

```sh
node examples/nodejs-demo/inbox.js
```

| 投递次序 | 事件 | 预期输出 | 原因 |
| --- | --- | --- | --- |
| 1 | evt-01 | draft | 作品与提问都能精确匹配，仅生成草稿 |
| 2 | evt-01 | duplicate | 完全相同的咨询已处理 |
| 3 | evt-02 | review | 退货问题交给人工 |
| 4 | evt-03 | review | 同名作品来自另一家店，不能沿用配方 |

示例没有发送功能。可以在 [events.json](fixtures/events.json) 的本地副本里修改最后一条咨询，再观察路由结果。跑自动测试前请恢复原始样本。

## 05　Webhook 在本机重放事件

```sh
python examples/webhook-demo/replay.py
```

脚本只在本机回环地址短暂监听随机端口，由同一进程发出四次请求，收完响应后自动关闭。无需启动公网服务。

```text
evt-01 202 accepted
evt-01 200 duplicate
evt-02 202 accepted
evt-03 202 accepted
deliveries=4 stored=3
```

这里的状态码、事件结构和去重规则均为演示约定。收件箱只存在于本次进程内，退出后不保留记录。[理解重试与冲突](../docs/webhook-retries.md)

## 运行回归测试

Java 测试需要先完成上面的编译步骤。Python 与 Node.js 只使用各自的标准库。

```sh
java -cp examples/build LoginDemoTest
python examples/test_demos.py -v
node --test examples/nodejs-demo/inbox.test.js
```

默认样本应显示 Java 测试通过、Python 6 项通过、Node.js 4 项通过。界面验收见[登录测试表](../docs/device-login.md)。所有示例均使用本地虚构数据，不能直接接入业务系统。
