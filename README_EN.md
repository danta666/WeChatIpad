# WeChatIpad · WeChat for iPad, Mac and Channels

[中文介绍](README.md) · [Local examples](examples/README.md) · [FAQ](FAQ.md) · [Changelog](CHANGELOG.md)

WeChatIpad is an independent project for teams building customer support tools around WeChat and WeChat Channels. This repository contains an offline login interface and small, runnable examples. You can explore them without a WeChat account, service credentials or third-party packages.

**Start with the interface.** Download the repository as a ZIP, extract it and open [examples/login-ui/index.html](examples/login-ui/index.html) in a browser. GitHub's file view shows the source. Keep the CSS, JavaScript and SVG files next to the HTML file.

![Offline Mac login simulator showing device selection, region and local event history](assets/offline-login.png)

## Try the login flow

Choose Mac or iPad. The region and device label only change the local preview. Use a made-up device name, or leave the field blank.

| Chinese control | What it does |
| --- | --- |
| 开始模拟登录 | Starts a new 60-second attempt |
| 模拟扫码 | Moves to the confirmation step without using a camera |
| 模拟确认 | Completes the local exercise |
| 取消登录 / 模拟过期 | Cancels the attempt or simulates a timeout |
| 重新开始 / 重置 | Starts a fresh attempt or clears the local history and settings |

Try waiting until only a few seconds remain before clicking the scan button. The confirmation step uses the remaining time. A late confirmation must never complete a new attempt. The Java example covers this case with a simulated clock. No scannable login code or account session is created.

## Run the examples

Run these commands from the repository root. Each example is independent. Python 3.9+, Node.js 18+ and a JDK 8+ are only needed for their respective examples. Use `python3` if your operating system uses that command.

### Java · Stale login events

Create the build directory once. Skip the first command if it already exists.

```sh
mkdir examples/build
javac -encoding UTF-8 -d examples/build examples/java-demo/LoginDemo.java examples/java-demo/LoginDemoTest.java
java -cp examples/build LoginDemo
java -cp examples/build LoginDemoTest
```

The final two lines of the demo show an expired attempt and a late scan. The new attempt stays in `WAIT_SCAN`. [Read the Java model](examples/java-demo/LoginDemo.java).

### Python · Search a fictional Channels catalog

```sh
python examples/python-demo/catalog.py
```

Four rows across two pages describe three clips. One row overlaps between pages and two different creators use the same title. The [search example](examples/python-demo/catalog.py) keeps both creators and prints `clips=3`.

### Node.js · Prepare a support draft

```sh
node examples/nodejs-demo/inbox.js
node --test examples/nodejs-demo/inbox.test.js
```

The [inbox](examples/nodejs-demo/inbox.js) reads four local deliveries. It prepares a draft, skips a duplicate and flags two questions for a person to review. Nothing is sent. A different shop's clip cannot reuse the first shop's answer, even when both the title and question match.

### Webhook · Replay duplicate deliveries

```sh
python examples/webhook-demo/replay.py
python examples/test_demos.py -v
```

The [replay script](examples/webhook-demo/replay.py) starts a temporary listener on the local loopback interface, delivers four synthetic events and shuts down. Expect `deliveries=4 stored=3`. Reusing an event ID with changed content produces a conflict. The receiver is single-process, in-memory and intended for a local exercise only.

## Product context

- **WeChat Channels.** A support desk can match a shared clip to its creator, look up related content and let staff review private inquiries in context.
- **Mac and iPad.** An enterprise team can integrate a device picker, guided sign-in screens and explicit confirmation, cancellation and retry states.
- **Messaging and operations.** Teams can design workflows for customer conversations, group support, event delivery and human review.

These are product use cases. The public examples use invented fields and records. They contain no production client, private service configuration or working login integration. Commercial integration and client source availability can be discussed separately.

## Further reading

The [Chinese technical notes](docs/README.md) cover [clip search](docs/video-catalog.md), [login state transitions](docs/device-login.md), [delivery retries](docs/webhook-retries.md), [human review](docs/reply-review.md) and [safe issue reports](docs/safe-troubleshooting.md).

For enterprise inquiries, contact **QQ 2950561045** with your company, use case and technology stack. Never send passwords, login codes, tokens or customer records. WeChatIpad is not affiliated with WeChat.
