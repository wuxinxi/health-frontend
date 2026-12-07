"""Send one deployment summary through Server酱 without exposing deployment credentials."""

import json
import os
import re
from urllib.parse import urlencode
from urllib.request import Request, urlopen


def notification_message(env):
    """Describe only confirmed outcomes; interrupted runs require a server check."""
    job_result = env.get("DEPLOY_JOB_RESULT", "unknown")
    state = env.get("DEPLOYMENT_STATE", "unknown")
    if job_result == "cancelled":
        label = "部署已取消，服务器状态待检查"
    elif job_result == "skipped":
        label = "部署未执行"
    elif job_result == "success" and state == "success":
        label = "部署成功"
    elif job_result == "failure" and state == "rolled_back":
        label = "部署失败，已确认回滚"
    elif state in ("rollback_failed", "rollback_unverified"):
        label = "部署失败，回滚需人工检查"
    elif state == "first_deploy_failed":
        label = "首次部署失败，无旧版本可恢复"
    elif state in ("not_changed", "not_started"):
        label = "部署失败，未切换线上目录"
    else:
        label = "部署结果待确认，请检查服务器"

    run_url = (f"{env.get('GITHUB_SERVER_URL', 'https://github.com')}/"
               f"{env.get('GITHUB_REPOSITORY', '')}/actions/runs/{env.get('GITHUB_RUN_ID', '')}")
    lines = [
        f"**结果：{label}**",
        f"仓库：{env.get('GITHUB_REPOSITORY', '未知')}",
        f"分支：{env.get('GITHUB_REF_NAME', '未知')}",
        f"版本目录：{env.get('RELEASE_DIR') or '构建未完成'}",
        f"提交：{env.get('GITHUB_SHA', '未知')}",
        f"触发人：{env.get('GITHUB_ACTOR', '未知')}",
        f"执行次数：{env.get('GITHUB_RUN_ATTEMPT', '1')}",
        f"[查看执行日志]({run_url})",
    ]
    return f"前端{label}", "\n\n".join(lines)


def send_notification(env, opener=urlopen):
    """Send a bounded POST and accept success only when the API returns integer code 0."""
    title, description = notification_message(env)
    summary = env.get("GITHUB_STEP_SUMMARY")
    if summary:
        with open(summary, "a", encoding="utf-8") as output:
            output.write(description + "\n\n")

    key = env.get("SERVERCHAN_SENDKEY", "").strip()
    if not re.fullmatch(r"[A-Za-z0-9_-]+", key):
        print("::warning::Server酱未配置有效的 SERVERCHAN_SENDKEY，无法发送部署通知。")
        return False
    if key.startswith("sctp"):
        match = re.match(r"sctp([0-9]+)t", key)
        if not match:
            print("::warning::Server酱³ SendKey 格式不正确。")
            return False
        endpoint = f"https://{match[1]}.push.ft07.com/send/{key}.send"
    elif key.startswith("SCT"):
        endpoint = f"https://sctapi.ftqq.com/{key}.send"
    else:
        print("::warning::请使用 SCT 或 sctp 开头的 Server酱 SendKey。")
        return False

    request = Request(endpoint, data=urlencode({"title": title, "desp": description}).encode("utf-8"),
                      headers={"Content-Type": "application/x-www-form-urlencoded"}, method="POST")
    try:
        with opener(request, timeout=15) as response:
            result = json.loads(response.read())
        if not isinstance(result, dict) or type(result.get("code")) is not int or result["code"] != 0:
            raise ValueError("API did not confirm success")
    except Exception:
        # Exceptions and response bodies may contain the credential-bearing URL.
        print("::warning::Server酱推送失败，请检查 SendKey、推送通道、额度和网络；部署结果保持不变。")
        return False
    print("Server酱已接受部署结果通知。")
    return True


if __name__ == "__main__":
    raise SystemExit(0 if send_notification(os.environ) else 1)
