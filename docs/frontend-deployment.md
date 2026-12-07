# 前端 GitHub Actions 部署配置与注意事项

本文对应 `RuoYi-Vue3` 前端仓库，说明启用自动部署需要配置的信息、服务器条件以及失败回退的处理方式。示例域名、用户名和目录均需替换为实际值，不要将真实登录密码写入本文件或提交到 Git。

工作流位于 `.github/workflows/deploy-frontend.yml`，推送到 `master` 或在 GitHub Actions 中选择 **Deploy frontend → Run workflow** 时执行。手动运行可选择分支，请只运行可信分支。

自动部署仅接受北京时间（`Asia/Shanghai`）当天 **20:00–23:59** 的 `master` 推送，并要求实际开始部署时仍在该窗口内。使用推送事件中的 `repository.pushed_at` 判断推送时间，不使用提交作者时间；白天推送会跳过部署，不会在 20:00 自动补发，过期推送也不会在次日晚间自动补发。手动 **Run workflow** 全天可用。

构建前、上传前及上传完成后都会检查窗口；自动运行跨过午夜时跳过发布，线上目录保持不变，上传后的临时包可能留在部署父目录供后续清理。已开始的远端发布和回滚会正常执行完毕，不会因时间到点而被中断。因时间限制跳过的运行不发送部署结果通知，无需新增 Secrets 或 Variables。本地可运行 `python3 .github/scripts/test-deployment-window.py -v` 验证时间边界。

工作流构建前会运行部署回退和通知测试；本地可执行以下命令。这两组快速测试使用临时目录、模拟进程和模拟 HTTP 响应，不访问远程服务器，也不发送真实推送：

```bash
python3 .github/scripts/test-deploy-frontend.py -v
python3 .github/scripts/test-notify-serverchan.py -v
```

CI 还会在 GitHub Runner 上安装 Nginx 并运行真实 Nginx 集成测试。测试实例使用临时配置、独立 PID 文件和随机本机端口，实际启动 master/worker 并发送 HTTP 请求，不连接部署服务器，也不使用 SSH 或方糖凭据：

```bash
python3 .github/scripts/test-deploy-nginx.py -v
```

本地运行集成测试需要可用的 Nginx；若不在 PATH 中，可设置 `TEST_NGINX_BIN=/绝对路径/nginx`。Linux 使用实际的 GNU mv 和 flock；macOS 仅为这两个命令提供测试用兼容包装，Nginx 进程和 HTTP 请求仍为真实执行。CI 的 Ubuntu 环境会验证 Linux 路径。

## 1. 需要配置的 GitHub Secrets

在前端仓库的 **Settings → Secrets and variables → Actions → Repository secrets** 配置：

| Secret | 必填 | 内容 |
| --- | --- | --- |
| `FRONTEND_SSH_HOST` | 是 | 服务器 IP 或域名，不含协议 |
| `FRONTEND_SSH_PORT` | 否 | SSH 端口，默认 `22` |
| `FRONTEND_SSH_USER` | 是 | SSH 登录用户 |
| `FRONTEND_SSH_PASSWORD` | 是 | `FRONTEND_SSH_USER` 的 SSH 登录密码，按原文填写，不加额外引号；工作流使用密码认证 |
| `FRONTEND_SSH_KNOWN_HOSTS` | 是 | 已核实的服务器 host key，格式与 `~/.ssh/known_hosts` 相同；非 22 端口使用 `[host]:port` 格式 |
| `FRONTEND_DEPLOY_PATH` | 是 | 服务器部署**父目录**，如 `/var/www/healthy`；实际站点为 `/var/www/healthy/dist`，不要填写到 `dist` |
| `FRONTEND_HEALTHCHECK_URL` | 是 | 从服务器自身访问该前端站点的基础 URL，如 `http://127.0.0.1:8080` 或 `https://health.example.com`；部署在子路径时包含子路径，不带查询参数或 fragment |
| `FRONTEND_NGINX_BIN` | 否 | Nginx 可执行文件的绝对路径，默认 `/usr/sbin/nginx`；自定义安装可填 `/usr/local/nginx/sbin/nginx` |
| `FRONTEND_NGINX_PID_PATH` | 否 | 当前 Nginx master 的 PID 文件绝对路径，默认 `/run/nginx.pid`；自定义安装须填写实际路径，如 `/usr/local/nginx/logs/nginx.pid` |
| `SERVERCHAN_SENDKEY` | 通知必填 | 方糖 Server酱的完整 SendKey；支持 `SCT...` 和 Server酱³ 的 `sctp<uid>t...`，不要填写整个 API URL |

以下为一套对应关系示例，登录密码和 host key 需单独填写完整内容：

```text
FRONTEND_SSH_HOST=203.0.113.10
FRONTEND_SSH_PORT=22
FRONTEND_SSH_USER=deploy
FRONTEND_DEPLOY_PATH=/var/www/healthy
FRONTEND_HEALTHCHECK_URL=https://health.example.com
FRONTEND_NGINX_BIN=/usr/sbin/nginx
FRONTEND_NGINX_PID_PATH=/run/nginx.pid
```

`SERVERCHAN_SENDKEY` 单独填入 Secret，不写进上述示例配置文件；获取方法与通知状态见第 8 节。

对应服务器目录：

```text
/var/www/healthy/              ← FRONTEND_DEPLOY_PATH
├── dist/                     ← Nginx 站点 root，当前运行版本
├── dist.bak/                 ← 上一次运行版本，成功部署后保留
├── .frontend-deploy.lock     ← 部署锁文件，保留即可
├── .frontend-<run>-<try>.tgz  ← 本次上传的临时压缩包
└── .frontend-deploy.XXXXXX/  ← 本次解压临时目录
```

正常完成部署或自动回退后，会删除本次临时压缩包和解压目录。部署锁文件不会删除。当前脚本拒绝将 `dist` 或 `dist.bak` 配置为软链接或普通文件，它们必须是实际目录或尚不存在。

## 2. 服务器准备

### 2.1 依赖、网络与目录权限

服务器需为 Linux，提供 Bash、OpenSSH/SFTP、GNU tar、GNU mv（支持 `-T`）、curl、flock（通常来自 util-linux）、ps、awk、sort、sleep 和 Nginx。SSH 用户需有部署父目录的读写权限；Nginx 的站点 root 应指向该目录下的 `dist`。SSH 登录 shell 应支持 Bash 的参数引用格式。

部署用户可以先检查：

```bash
command -v bash tar mv curl flock cmp mktemp ps awk sort sleep
test -x /usr/sbin/nginx
test -r /run/nginx.pid
cat /run/nginx.pid
ps -ww -e -o pid= -o ppid= -o args=
test -d /var/www/healthy
test -w /var/www/healthy
df -h /var/www/healthy
```

目录应由管理员提前创建并授予部署用户权限。不要通过设置 `777` 解决权限问题；Nginx 工作进程需要对部署父目录及其上级目录具有遍历权限，对站点文件具有读取权限。

还需满足：

- GitHub 托管 Runner 能访问服务器的 SSH 端口；仅允许内网访问的服务器需要能访问内网的 Runner，当前工作流使用 GitHub 托管的 `ubuntu-24.04`。
- Runner 能下载 Node.js 和 npm 依赖；服务器不需要安装 Node.js，只接收构建产物。
- 服务器自身能访问 `FRONTEND_HEALTHCHECK_URL`，HTTPS 证书可被服务器上的 curl 信任。
- 磁盘需同时容纳当前 `dist`、原有 `dist.bak`、新包解压目录和上传压缩包；原有备份是在新包解压验证完成后才删除。

### 2.2 SSH 密码与服务器身份校验

将 SSH 登录用户名填入 `FRONTEND_SSH_USER`，该用户的登录密码填入 `FRONTEND_SSH_PASSWORD`。使用 root 部署时用户名填写 `root`，服务器必须已经允许该账户通过 SSH 密码登录；工作流不会修改服务器的 SSH 配置。

Runner 安装 `sshpass`，通过 `SSHPASS` 环境变量向 SSH/SCP 提供密码，不把密码拼入命令行或临时文件。当前工作流不再读取 `FRONTEND_SSH_KEY`，无需配置部署公钥；不支持额外的交互式验证码。密码只保存在 GitHub Secrets 中，不写入工作流、文档或日志。

可在可信终端运行 `ssh-keyscan -p 22 your-server` 获取 host key，并与服务器管理员提供的指纹核实后写入 `FRONTEND_SSH_KNOWN_HOSTS`。工作流会严格校验 host key，不自动信任扫描结果。

非默认端口示例：

```bash
ssh-keyscan -p 2222 your-server
```

Secret 中保存的是扫描输出的完整 host key 行，例如 `[your-server]:2222 ssh-ed25519 <完整公钥>`，而不是单独的 `SHA256:...` 指纹。填写的主机名必须与 `FRONTEND_SSH_HOST` 一致；服务器重装或 host key 更换后，应重新核实再更新该 Secret。

### 2.3 Nginx 权限与站点配置

非 root 用户通过 `sudo -n` 执行 Nginx 命令，需要管理员提前设置对应免密权限，例如使用 `visudo` 添加（替换用户名和路径）：

```sudoers
deploy ALL=(root) NOPASSWD: /usr/sbin/nginx -t, /usr/sbin/nginx -s reload
```

root 用户直接执行相同命令。Nginx 使用该二进制的默认配置与 PID 路径；应与正在运行的 Nginx 实例一致。

`FRONTEND_NGINX_PID_PATH` 必须指向这个实例的 PID 文件，部署用户必须能够读取它，并通过 `ps` 查看该 master 和 worker 的进程标题。若系统限制了进程可见性，需先调整部署用户的访问权限；脚本会在切换目录前检查 master 和现有 worker。仅填写 PID 文件路径不会改变 `nginx -s reload` 所使用的实例或配置。

配置完成后，使用部署用户在服务器上检查：

```bash
sudo -n /usr/sbin/nginx -t
```

站点配置需满足：

- root 指向 `/var/www/healthy/dist`，不是父目录或带版本号的构建目录。
- Vue Router 的页面刷新请求能按现有项目要求回落到 `index.html`。
- `__deployment.txt` 能作为静态文件直接访问，不经过登录鉴权，也不会被重写成 `index.html`。
- `FRONTEND_HEALTHCHECK_URL` 指向正确的虚拟主机。若使用 `127.0.0.1` 命中了默认站点，应改用实际站点域名或该站点专用的本地监听地址。

工作流只替换前端文件并执行配置检查与 reload，不安装 Nginx、不修改 Nginx 配置，也不发布后端服务。

## 3. 首次启用步骤

1. 完成服务器目录、SSH 密码登录、Nginx 站点和非 root 用户的免密 sudo 配置，确认 Nginx 已正常运行。
2. 在前端仓库创建上述 6 个部署必填 Secrets，以及通知必填的 `SERVERCHAN_SENDKEY`；按需填写 SSH 端口、Nginx 二进制和 PID 文件路径。
3. 将工作流、部署脚本和测试文件一并提交到前端仓库；工作流文件需要位于该仓库根目录的 `.github/workflows/` 下，而不是外层 `Ruoyi` 目录。
4. 推送到 `master` 会先执行时间门禁，仅当天北京时间 20:00–23:59 的推送允许自动部署；启用前先准备好 Secrets。需要手动触发时，在 Actions 中选择 **Deploy frontend → Run workflow**，选择可信分支后运行，手动部署全天可用。
5. 查看 **Upload and deploy with rollback** 步骤日志，确认出现 `Deployment succeeded`；再检查页面、静态资源和主要功能。
6. 在服务器确认 `dist/index.html` 存在，`dist/__deployment.txt` 为本次发布标记。如果部署前存在 `dist`，成功后还应存在 `dist.bak`。
7. 检查 **Notify deployment result via Server酱** 任务及手机端推送。通知接口接受成功不等于手机一定已收到；如未收到，检查 Server酱控制台通道和推送记录。

如果服务器尚无 `dist`，脚本允许首次部署，但没有当前运行版本可以回退。首次部署失败时会移除失败的新目录，并将工作流标记为失败。

## 4. 构建、切换与自动回退

1. 使用 Node.js 22 安装依赖、运行 `npm run build:prod`。当前仓库忽略 `package-lock.json`，因此使用 `npm install`；以后提交锁文件时自动使用 `npm ci`。
2. 从 `package.json` 读取版本，打包 `dist-<version>`，加入唯一的 `__deployment.txt` 发布标记，再通过 SSH/SCP 上传临时压缩包。上传完整之前不移动线上目录。
3. 在服务器取得部署锁、解压到临时目录、检查构建产物，执行 `nginx -t`，并检查 PID 文件、master 和现有 worker。此阶段失败不改变当前 `dist`。
4. 保存旧站点的发布标记（旧版没有标记时保存 `index.html`）用于回退验证。删除上一次的 `dist.bak`，将当前 `dist` 改名为 `dist.bak`，将新包 `dist-<version>` 改名为 `dist`，执行配置检查及 `nginx -s reload`。以最多约 10 秒的轮询确认活跃 worker 全部更换，且新一组 worker 连续两次采样一致；不把仅发送信号成功当作 reload 完成。
5. 从服务器请求 `FRONTEND_HEALTHCHECK_URL/__deployment.txt` 并校验内容必须为本次发布标记。连接超时为 3 秒、总请求超时为 10 秒，无重试；失败即回退。站点应允许访问这个静态文本文件，建议直连当前 Nginx，避开 CDN、负载均衡和长期缓存。
6. 成功保留 `dist.bak`，清理本次临时文件。reload 返回失败、worker 更换未确认、HTTP 请求失败或标记不符时，先恢复 `dist.bak → dist`，再执行配置检查、reload、worker 更换和旧站点 HTTP 内容校验。仅这些检查都通过才报告“已确认回滚”；否则报告“回滚需人工检查”，工作流仍标记失败。回退会消耗 `dist.bak`；首次部署没有旧目录时，只移除失败的新目录。

工作流和服务器两侧均串行化部署。两个目录的改名之间存在短暂切换间隙。改名前记录操作意图，回退时结合实际目录状态判断，不依赖改名后才能写入的状态变量；使用 `mv -T` 防止将备份误嵌套进现有 `dist`。捕获到 HUP/INT/TERM 或日志管道的 PIPE 信号时也会尝试回退，恢复期间忽略这些可捕获信号，避免 SSH 断开后写日志触发 SIGPIPE、提前终止目录恢复。断电或 SIGKILL 无法执行 shell trap，需人工检查 `dist` 和 `dist.bak`。

Nginx reload 是异步信号，命令退出码不能证明所有 worker 已更新；这里结合配置检查、worker 更换确认和 HTTP 检查验证发布可用性。若 Nginx 本身或配置持续故障，脚本仍先恢复旧目录，再明确报告回退未确认，需人工修复服务。检测到命令失败会立即进入回退；异步 reload 和 HTTP 故障需要在各自的有限等待窗口内判定，不是零等待。

## 5. 注意事项

- **备份只保留一份。** 每次切换前会删除原有 `dist.bak`，再备份当前 `dist`。如需更早版本，应另行归档；自动回退成功后备份被移回 `dist`，不再保留同一份 `dist.bak`。
- **先完整上传，再切换线上目录。** 上传失败不会把线上目录提前改名；当前 `dist` 改为 `dist.bak` 的时机是上传、解压和配置检查通过之后。
- **健康检查必须直达本次发布。** 优先访问当前服务器，避免 CDN、负载均衡或缓存返回其他节点的内容。脚本不跟随 HTTP 重定向，应填写最终访问地址；不要在基础 URL 中添加查询参数或 fragment。
- **健康检查验证的是静态发布标记。** 它不覆盖后端接口、登录、浏览器运行时异常等业务功能，仍需在发布后检查关键页面。
- **回退 HTTP 校验比较实际内容。** 若旧版没有发布标记，比较 `index.html`；站点对 HTML 的动态替换、鉴权或缓存可能导致无法确认恢复，应按日志检查，不能仅凭文件已恢复就认定站点可用。
- **前端配置随构建写入。** 当前执行 `build:prod`；API 地址等生产构建配置需提前确认。不要将 SSH 登录密码等部署凭据加入前端环境变量或静态文件。
- **避免并发或手工改目录。** 工作流不取消正在运行的部署，服务器侧也有锁。部署期间不要手动移动 `dist`、删除备份或删除 `.frontend-deploy.lock`；删除锁文件可能让其他进程绕过已有锁。
- **切换不保证完全无间隙。** 两次目录改名之间存在短暂窗口；已打开旧页面的浏览器也可能继续请求旧版静态资源，需结合实际业务安排发布时间。
- **异常中断需检查现场。** 正常错误及捕获到的信号会尝试回退；断电、SIGKILL 或严重文件系统故障无法保证自动恢复。上传后尚未进入受保护部署阶段就失败，也可能留下临时压缩包，确认没有部署运行后再清理。
- **SSH 断开不等于回滚失败或成功。** 脚本会继续尝试恢复，并防止已关闭的日志管道打断恢复；但客户端可能收不到最终结果。此时通知保守标为“部署结果待确认”或“服务器状态待检查”，应检查服务器实际目录和 HTTP 服务。
- **回退失败时先处理服务器。** 出现 `ROLLBACK FAILED` 时不要立即重复发布，以免覆盖现场；先检查日志中保留的 `dist.bak` 和临时目录。若仅回退 reload 失败，旧文件已恢复，但 Nginx 服务问题仍需人工修复。

## 6. 常见问题排查

| 现象 | 检查方向 |
| --- | --- |
| `Missing required deployment secret` | 检查 Secret 名称是否完全一致，是否创建在前端仓库的 Repository secrets 中 |
| SSH 连接超时或拒绝连接 | 检查主机、端口、防火墙以及 GitHub Runner 到服务器的网络连通性 |
| SSH 认证失败或 `Permission denied` | 检查用户名、`FRONTEND_SSH_PASSWORD` 是否正确，以及服务器是否允许该用户通过密码登录；root 用户还需允许 root 密码登录 |
| `Host key verification failed` | 检查 host key、主机名、非默认端口格式；更换服务器后重新核实身份 |
| 上传或改名时 `Permission denied` | 检查部署父目录的写入和遍历权限，以及当前目录是否允许部署用户操作 |
| `sudo: a password is required` | 检查是否为部署用户配置了与 Secret 中 Nginx 绝对路径一致的免密命令 |
| `nginx -t` 失败 | 在服务器检查 Nginx 配置、配置引用文件和相关权限，修复后再发布 |
| reload 失败 | 检查 Nginx 是否运行、二进制对应的配置及 PID 文件是否属于当前实例 |
| `Nginx reload was not confirmed` | 检查 PID 文件是否正确、部署用户的进程可见性，以及 Nginx 错误日志中是否拒绝配置或 worker 启动失败 |
| reload 后发布失败并自动回退 | 检查健康检查地址、HTTP 状态、TLS 证书、重定向、鉴权、静态文件规则及缓存；标记不匹配也会触发回退 |
| 取得部署锁超时 | 检查其他部署是否仍在运行；当前锁等待上限为 120 秒，不要直接删除锁文件 |
| `dist` 或 `dist.bak` 类型检查失败 | 检查是否为软链接或普通文件；当前脚本只支持实际目录 |
| 部署完成但方糖通知未收到 | 检查通知任务告警、`SERVERCHAN_SENDKEY`、通道绑定、额度及 Server酱控制台推送记录；通知失败不会回退部署 |

## 7. 手动回退

需要手动恢复仍保留的备份时，在服务器部署父目录内、没有工作流运行时执行：

```bash
cd /var/www/healthy
test -d dist && test -d dist.bak
mv dist "dist.failed-$(date +%Y%m%d%H%M%S)"
mv dist.bak dist
sudo -n /usr/sbin/nginx -t && sudo -n /usr/sbin/nginx -s reload
```

逐条执行并确认上一条成功后再执行下一条；如果 `dist` 已不存在，不要机械照抄第一条改名命令，应先确认备份内容再恢复。root 用户可去掉 `sudo -n`，自定义 Nginx 安装需替换命令路径。

恢复后检查页面和 Nginx 状态。若已无可用备份，可从可信的历史代码版本重新构建发布；这种方式会重新安装依赖，当前仓库未提交锁文件时不保证与当时产物完全一致。

## 8. 方糖 Server酱部署结果通知

### 8.1 配置方式

1. 登录 [Server酱 Turbo](https://sct.ftqq.com/) 或 [Server酱³](https://sc3.ft07.com/)，按产品指引配置消息接收通道，复制完整 SendKey。
2. 在前端 GitHub 仓库的 **Settings → Secrets and variables → Actions** 创建 `SERVERCHAN_SENDKEY`。使用 `SCT...` 或 `sctp<uid>t...` 原文，不要加引号，不要填写 URL，也不要写入前端 `.env`。
3. 运行一次工作流，确认部署任务结束后通知任务被执行，并检查手机端是否收到消息。

通知脚本根据 SendKey 自动选择 SCT 或 Server酱³ 端点，使用 POST 表单发送 `title` 和 Markdown `desp`，检查 HTTP 请求及响应 JSON 的 `code` 必须为整数 `0`。参考 [方糖 GitHub Actions 接入说明](https://sct.ftqq.com/docs/integrations/github-actions/) 和 [Server酱³ API 文档](https://doc.sc3.ft07.com/en/serverchan3/server/api)。

### 8.2 通知内容与状态

未因时间门禁跳过的工作流在部署任务结束后，尝试推送一条结果摘要，包含仓库、分支、版本目录、提交 SHA、触发人、执行次数和 Actions 日志链接。不会把 SSH 地址、登录用户、服务器路径或密码加入推送正文。

| 通知结果 | 含义 |
| --- | --- |
| 部署成功 | 部署任务成功，服务器返回新版本 worker 与 HTTP 校验均通过的结果 |
| 部署失败，已确认回滚 | 新版部署失败，旧目录、回退 reload、worker 更换和旧内容 HTTP 校验均确认成功 |
| 部署失败，回滚需人工检查 | 文件恢复失败，或旧文件已恢复但 Nginx/HTTP 检查未通过 |
| 首次部署失败，无旧版本可恢复 | 本次原先没有当前 `dist`，已移除失败的新目录 |
| 部署失败，未切换线上目录 | 脚本确认失败发生在切换前，或尚未执行远端部署脚本 |
| 部署已取消，服务器状态待检查 | 工作流取消，不能根据取消本身推断是否完成回退 |
| 部署结果待确认，请检查服务器 | 远端连接中断、输出缺失或结果不一致，不能确认服务器最终状态 |
| 部署未执行 | GitHub 将部署任务标记为跳过 |

构建/安装依赖阶段失败时也会尝试通知；此时可能没有版本目录或远端状态，因此不会宣称“已回滚”。

### 8.3 通知注意事项

- 通知位于独立的 `notify` 任务，依赖 `deploy` 且使用 `always()`，在成功、失败及可执行的取消路径上都尝试运行。GitHub 无可用 Runner、强制终止或通知任务自身未能启动时，无法保证送达。
- 未配置 SendKey、HTTP 请求失败、非 JSON 响应或业务 `code` 不为 `0` 均会在通知步骤显示告警。通知步骤使用 `continue-on-error`，不会把成功部署改为失败，也不会因推送失败触发服务器回滚。
- API 请求超时为 15 秒，不自动重试，避免重复推送；发送额度和消息通道以 Server酱账户设置为准。
- API 返回成功表示服务端接受请求，手机端接收还取决于通道和设备状态；缺少通知不能作为部署成功或失败的判断依据。
- 不打印含 SendKey 的接口 URL、接口响应原文或异常详情；发布状态还会写入通知步骤的 GitHub Actions Summary，可结合执行日志核对。

## 9. Review 缺口与回归验证

| 缺口或失败场景 | 处理与验证 |
| --- | --- |
| 改名成功、状态记录前收到信号 | 改名前记录意图，恢复时检查实际目录；HUP、INT、TERM 在备份和激活两个窗口分别注入，检查旧版位于 `dist` 且没有嵌套备份 |
| SSH 断开、日志管道关闭 | 正常流程捕获 PIPE，恢复期间忽略 PIPE；关闭 stdout/stderr 读取端后检查旧目录仍可恢复 |
| reload 返回 0 但实际失败 | 检查 worker 更换；真实 Nginx 测试占用一个监听端口，使语法检查和发送信号均成功，但 master 无法绑定端口；验证部署失败且旧站点 HTTP 恢复 |
| 仍有旧 worker 活跃或正在退出 | 活跃旧 worker 阻止误报重载成功；已进入 graceful shutdown 的 worker 不阻止正常发布 |
| 回退移出新版或恢复旧版的改名操作失败 | 保留 `dist.bak`、临时目录和压缩包，输出 `rollback_failed`；测试确认旧版未被清理，并且不报告“已确认回滚” |
| 文件恢复但服务不能确认 | 输出 `rollback_unverified`；覆盖持续重载失败和真实 HTTP 地址错误，检查文件恢复且通知要求人工检查 |
| 旧版有/没有发布标记 | 分别校验旧发布标记或 `index.html`；仅内容匹配才确认回滚 |
| 首次部署中断 | 移除失败的新版，明确报告没有旧版本可恢复 |
| 回退期间再次收到 TERM | 保护恢复过程，使其能够完成文件和服务验证 |
| 通知失败、取消或状态缺失 | 通知测试校验保守措辞、API 返回码和凭据隐藏；未确认的结果不会通知为“已回滚” |

这些测试验证脚本行为和隔离测试实例，不代替首次对目标服务器的 SSH、sudo、PID 路径、进程可见性及站点规则检查。真实 Nginx 异步失败的机制见 [Nginx 进程控制文档](https://nginx.org/en/docs/control.html)。
