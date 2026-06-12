import {
  dashScopeCompletion,
  dashScopeCompletionStream,
  dashScopeUpload,
} from "@/api/health/dashscope";
import { getActiveConfig } from "@/api/health/ai/config";
import { ElMessage } from "element-plus";
import { computed, nextTick, onMounted, reactive, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { getToken } from "@/utils/auth";
import useUserStore from '@/store/modules/user';
import { useAiUpgradeGuide } from '@/composables/useAiUpgradeGuide';
import { normalizeEntitlements } from '@/constants/aiEntitlements';

export function useChat() {
  const { t, tm } = useI18n();
  const userStore = useUserStore();
  const { openUpgradeGuide, showUpgradeForMessage } = useAiUpgradeGuide();

  // ==================== 聊天状态 ====================
  const messages = ref([]);
  const sending = ref(false);
  const sessionId = ref("");
  let abortController = null;
  const messageScroller = ref(null);
  const imageFiles = ref([]);
  const docFiles = ref([]);

  // ==================== 配置 ====================
  const streamEnabled = ref(true);
  const multiTurnEnabled = ref(true);
  const incrementalOutput = ref(true);
  const enableThinking = ref(true);
  const hasThoughts = ref(true);
  const modelId = ref("qwen3.6-plus");
  const activeConfigId = ref(null);
  const activeConfigLoaded = ref(false);
  const featureState = reactive({
    cloudAiChatEnabled: true,
    cloudAiImageEnabled: true,
    cloudAiFileEnabled: true,
    tongueDiagnosisChatEnabled: true,
    riskAssessmentChatEnabled: true,
  });
  const quotaState = reactive({
    limitType: 1,
    maxTokens: -1,
    usedTokens: 0,
    lastResetTime: null,
  });

  const quotaInfo = computed(() => {
    if (!activeConfigId.value) {
      return null;
    }
    const maxTokens = Number(quotaState.maxTokens ?? -1);
    const usedTokens = Number(quotaState.usedTokens ?? 0);
    const unlimited = maxTokens < 0;
    const remainingTokens = unlimited ? null : Math.max(maxTokens - usedTokens, 0);
    const percent = unlimited || maxTokens === 0
      ? 0
      : Math.min(100, Math.round((usedTokens / maxTokens) * 100));
    const exhausted = !unlimited && usedTokens >= maxTokens;
    const nearLimit = !unlimited && !exhausted && percent >= 80;

    return {
      limitType: quotaState.limitType,
      maxTokens,
      usedTokens,
      remainingTokens,
      percent,
      unlimited,
      exhausted,
      nearLimit,
      label: unlimited
        ? t("chat.quotaUnlimited")
        : t("chat.quotaRemaining", {
          remaining: formatToken(remainingTokens),
          total: formatToken(maxTokens),
        }),
      usedLabel: t("chat.quotaUsed", { used: formatToken(usedTokens) }),
    };
  });


  const promptParams = ref({
    factory_name: t("chat.defaultFactoryName"),
    assistant_name: t("chat.defaultAssistantName"),
  });


  const quickPrompts = computed(() => {
    const prompts = tm("chat.quickPrompts");
    return Array.isArray(prompts) ? prompts : [];
  });

  onMounted(() => {
    if (userStore.token || getToken()) {
      loadActiveConfig();
    } else {
      activeConfigLoaded.value = true;
    }
  });

  watch(() => userStore.token, (newToken) => {
    if (newToken) {
      loadActiveConfig();
    } else {
      activeConfigId.value = null;
      resetQuotaState();
      resetFeatureState(false);
    }
  });

  // ==================== 发送消息 ====================
  async function sendMessage(text, attachments = [], extraBody = {}) {
    await loadActiveConfig();

    if (!text) {
      ElMessage.warning(t("chat.promptRequired"));
      return false;
    }

    if (!activeConfigId.value) {
      openUpgradeGuide("config");
      return false;
    }

    if (quotaInfo.value.exhausted) {
      openUpgradeGuide("quota");
      return false;
    }

    if (!featureState.cloudAiChatEnabled) {
      openUpgradeGuide("cloudChat");
      return false;
    }

    if (imageFiles.value.length && !featureState.cloudAiImageEnabled) {
      openUpgradeGuide("image");
      return false;
    }

    if (docFiles.value.length && !featureState.cloudAiFileEnabled) {
      openUpgradeGuide("file");
      return false;
    }

    sending.value = true;
    abortController = new AbortController();
    pushUserMessage(text, attachments, extraBody.resident || null);

    try {
      const uploaded = await uploadPendingAssets(abortController.signal);
      const requestBody = buildRequestBody(text, uploaded, extraBody);

      if (streamEnabled.value) {
        await sendStreamMessage(requestBody);
      } else {
        await sendNormalMessage(requestBody);
      }

      clearLocalAssets();
      return !getLatestAssistantMessage()?.error;
    } catch (error) {
      if (error.name === "AbortError") {
        markLatestAssistantStopped();
        return false;
      }
      const errorMessage = error?.message || t("chat.requestFailed");
      if (showUpgradeForMessage(errorMessage)) {
        markLatestAssistantError(t("aiUpgrade.chatBlocked"));
        return false;
      }
      console.error(error);
      ElMessage.error(errorMessage);
      markLatestAssistantError(errorMessage);
      return false;
    } finally {
      abortController = null;
      sending.value = false;
      scrollToBottom();
    }
  }

  function buildRequestBody(currentPrompt, uploaded, extraBody = {}) {
    const prompt = extraBody.aiPrompt || currentPrompt;
    const input = { prompt };

    if (multiTurnEnabled.value && sessionId.value) {
      input.session_id = sessionId.value;
    }

    if (uploaded.imageList.length) {
      input.image_list = uploaded.imageList;
    }

    if (uploaded.fileList.length) {
      input.file_list = uploaded.fileList;
    }

    return { input };
  }

  function normalizeUsage(raw) {
    if (!raw || typeof raw !== "object") return null;
    if (Array.isArray(raw.models) && raw.models.length > 0) {
      return raw.models.reduce((total, item) => {
        const inputTokens = toFiniteTokenNumber(item?.input_tokens);
        const outputTokens = toFiniteTokenNumber(item?.output_tokens);
        const modelTotalTokens = toFiniteTokenNumber(item?.total_tokens);
        total.input_tokens += inputTokens ?? 0;
        total.output_tokens += outputTokens ?? 0;
        total.total_tokens += modelTotalTokens ?? ((inputTokens ?? 0) + (outputTokens ?? 0));
        return total;
      }, { input_tokens: 0, output_tokens: 0, total_tokens: 0 });
    }
    if (
      raw.input_tokens != null ||
      raw.output_tokens != null ||
      raw.total_tokens != null
    ) {
      return raw;
    }
    return null;
  }

  function toFiniteTokenNumber(value) {
    if (value == null || value === "") return null;
    const numberValue = Number(value);
    return Number.isFinite(numberValue) ? numberValue : null;
  }

  async function sendNormalMessage(requestBody) {
    const assistantMessage = reactive(createAssistantMessage());
    messages.value.push(assistantMessage);
    scrollToBottom();

    const response = await dashScopeCompletion(requestBody, { signal: abortController?.signal });
    if (response?.code && response.code !== 200) {
      const message = response.msg || t("chat.requestFailed");
      if (showUpgradeForMessage(message)) {
        throw new Error(message);
      }
      throw new Error(message);
    }

    const output = response?.output || response?.data?.output || {};
    const workflowMessage =
      response?.workflow_message || response?.data?.workflow_message;
    assistantMessage.content =
      extractAnswerText(output, workflowMessage) || t("chat.emptyReply");
    assistantMessage.thoughts = extractThoughtsText(output, workflowMessage);
    assistantMessage.loading = false;
    const normalized = normalizeUsage(response?.usage || response?.data?.usage);
    if (normalized) {
      assistantMessage.usage = normalized;
      updateLocalQuota(normalized.total_tokens);
    }
    if (multiTurnEnabled.value && output.session_id) {
      sessionId.value = output.session_id;
    }
  }

  async function sendStreamMessage(requestBody) {
    const assistantMessage = reactive(createAssistantMessage());
    messages.value.push(assistantMessage);
    scrollToBottom();
    let quotaCounted = false;
    let pendingUsage = null;

    function applyFinalUsage() {
      if (!pendingUsage) {
        return;
      }
      assistantMessage.usage = pendingUsage;
      if (!quotaCounted) {
        updateLocalQuota(pendingUsage.total_tokens);
        quotaCounted = true;
      }
      pendingUsage = null;
    }

    await dashScopeCompletionStream(requestBody, {
      signal: abortController?.signal,
      onMessage(payload) {
        if (payload === "[DONE]") {
          applyFinalUsage();
          assistantMessage.loading = false;
          return;
        }

        const output = payload?.output || {};
        const workflowMessage =
          payload?.workflow_message || output?.workflow_message;
        const nextText = extractAnswerText(output, workflowMessage, payload);
        const nextThoughts = extractThoughtsText(
          output,
          workflowMessage,
          payload,
        );

        if (nextText) {
          assistantMessage.content = streamEnabled.value
            ? mergeStreamText(assistantMessage.content, nextText)
            : nextText;
        }

        if (nextThoughts) {
          assistantMessage.thoughts = mergeStreamText(
            assistantMessage.thoughts,
            nextThoughts,
          );
        }

        if (multiTurnEnabled.value && output.session_id) {
          sessionId.value = output.session_id;
        }

        const normalized = normalizeUsage(payload?.usage);
        if (normalized) {
          pendingUsage = normalized;
        }

        if (output.finish_reason) {
          applyFinalUsage();
          assistantMessage.loading = false;
        }

        scrollToBottom();
      },
      onError(payload) {
        assistantMessage.loading = false;
        const message = payload?.msg || payload?.message || t("chat.requestFailed");
        if (showUpgradeForMessage(message)) {
          assistantMessage.content = t("aiUpgrade.chatBlocked");
        } else {
          assistantMessage.content = message;
        }
        assistantMessage.error = true;
      },
      onAbort() {
        assistantMessage.loading = false;
        if (!assistantMessage.content) {
          assistantMessage.content = t("chat.stopped");
        }
      },
      onDone() {
        applyFinalUsage();
        assistantMessage.loading = false;
        if (!assistantMessage.content) {
          assistantMessage.content = t("chat.emptyReply");
        }
      },
    });
  }

  // ==================== 工具函数 ====================
  function pushUserMessage(content, attachments = [], resident = null) {
    messages.value.push({
      id: createUid(),
      role: "user",
      content,
      thoughts: "",
      loading: false,
      error: false,
      attachments,
      resident,
      createdAt: formatTime(),
    });
    scrollToBottom();
  }

  function createAssistantMessage() {
    return {
      id: createUid(),
      role: "assistant",
      content: "",
      thoughts: "",
      thoughtsCollapsed: true,
      loading: true,
      error: false,
      attachments: [],
      usage: null,
      createdAt: formatTime(),
    };
  }

  function markLatestAssistantError(message) {
    const latest = [...messages.value]
      .reverse()
      .find((item) => item.role === "assistant" && item.loading);
    if (latest) {
      latest.loading = false;
      latest.error = true;
      latest.content = message;
      return;
    }
    messages.value.push({
      ...createAssistantMessage(),
      loading: false,
      error: true,
      content: message,
    });
  }

  function getLatestAssistantMessage() {
    return [...messages.value]
      .reverse()
      .find((item) => item.role === "assistant");
  }

  function markLatestAssistantStopped() {
    const latest = [...messages.value]
      .reverse()
      .find((item) => item.role === "assistant" && item.loading);
    if (latest) {
      latest.loading = false;
      if (!latest.content) {
        latest.content = t("chat.stopped");
      }
    }
  }

  function toggleThoughts(message) {
    message.thoughtsCollapsed = !message.thoughtsCollapsed;
    if (message.thoughtsCollapsed) {
      nextTick(() => {
        const el = document.querySelector(
          `[data-msg-id="${message.id}"] .think-title`,
        );
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }

  function stopChat() {
    if (abortController) {
      abortController.abort();
      abortController = null;
    }
    markLatestAssistantStopped();
  }

  function copyAnswer(message) {
    if (!message.content) return;
    navigator.clipboard
      .writeText(message.content)
      .then(() => {
        ElMessage.success(t("chat.copied"));
      })
      .catch(() => ElMessage.error(t("chat.copyFailed")));
  }

  function copyPlainAnswer(message) {
    if (!message.content) return;
    navigator.clipboard
      .writeText(stripMarkdown(message.content))
      .then(() => {
        ElMessage.success(t("chat.copied"));
      })
      .catch(() => ElMessage.error(t("chat.copyFailed")));
  }

  function stripMarkdown(text) {
    return text
      .replace(/```[\s\S]*?```/g, (block) =>
        block
          .replace(/```\w*\n?/g, "")
          .replace(/```$/g, "")
          .trim(),
      )
      .replace(/`([^`]+)`/g, "$1")
      .replace(/!\[.*?\]\(.*?\)/g, "")
      .replace(/\[([^\]]+)\]\(.*?\)/g, "$1")
      .replace(/^#{1,6}\s+/gm, "")
      .replace(/(\*\*|__)(.*?)\1/g, "$2")
      .replace(/(\*|_)(.*?)\1/g, "$2")
      .replace(/~~(.*?)~~/g, "$1")
      .replace(/^>\s+/gm, "")
      .replace(/^[-*+]\s+/gm, "")
      .replace(/^\d+\.\s+/gm, "")
      .replace(/^---+$/gm, "")
      .replace(/\|/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  function handleImagePick(event) {
    if (activeConfigLoaded.value && !activeConfigId.value) {
      openUpgradeGuide("config");
      event.target.value = "";
      return;
    }
    if (!featureState.cloudAiChatEnabled) {
      openUpgradeGuide("cloudChat");
      event.target.value = "";
      return;
    }
    if (!featureState.cloudAiImageEnabled) {
      openUpgradeGuide("image");
      event.target.value = "";
      return;
    }
    const files = Array.from(event.target.files || []);
    files.forEach((file) => {
      imageFiles.value.push({
        uid: createUid(),
        file,
        name: file.name,
        preview: URL.createObjectURL(file),
      });
    });
    event.target.value = "";
  }

  function handleFilePick(event) {
    if (activeConfigLoaded.value && !activeConfigId.value) {
      openUpgradeGuide("config");
      event.target.value = "";
      return;
    }
    if (!featureState.cloudAiChatEnabled) {
      openUpgradeGuide("cloudChat");
      event.target.value = "";
      return;
    }
    if (!featureState.cloudAiFileEnabled) {
      openUpgradeGuide("file");
      event.target.value = "";
      return;
    }
    const files = Array.from(event.target.files || []);
    files.forEach((file) => {
      docFiles.value.push({ uid: createUid(), file, name: file.name });
    });
    event.target.value = "";
  }

  function removeImage(uid) {
    const current = imageFiles.value.find((item) => item.uid === uid);
    if (current?.preview) URL.revokeObjectURL(current.preview);
    imageFiles.value = imageFiles.value.filter((item) => item.uid !== uid);
  }

  function removeFile(uid) {
    docFiles.value = docFiles.value.filter((item) => item.uid !== uid);
  }

  function clearLocalAssets() {
    imageFiles.value.forEach((item) => {
      if (item.preview) URL.revokeObjectURL(item.preview);
    });
    imageFiles.value = [];
    docFiles.value = [];
  }

  function clearMessages() {
    messages.value = [];
  }

  function resetSession() {
    sessionId.value = "";
    if (multiTurnEnabled.value) {
      ElMessage.success(t("chat.sessionResetTip"));
    }
  }

  function scrollToBottom() {
    nextTick(() => {
      const target = messageScroller.value;
      if (target) target.scrollTop = target.scrollHeight;
    });
  }

  async function uploadPendingAssets(signal) {
    const images = imageFiles.value.map((item) => item.file);
    const docs = docFiles.value.map((item) => item.file);
    const imageUrls = images.length
      ? await dashScopeUpload(images, { signal })
      : { data: [] };
    const docUrls = docs.length
      ? await dashScopeUpload(docs, { signal })
      : { data: [] };
    return {
      imageList: normalizeUploadResponse(imageUrls),
      fileList: normalizeUploadResponse(docUrls),
    };
  }

  function normalizeUploadResponse(response) {
    const rawList = response?.data || [];
    return rawList.map((item) => item.url).filter(Boolean);
  }

  function extractDisplayText(value) {
    if (value === null || value === undefined) return "";
    if (typeof value === "string") return value;
    if (Array.isArray(value)) {
      return value
        .map((item) => extractDisplayText(item))
        .filter(Boolean)
        .join("\n");
    }
    if (typeof value === "object") {
      const preferredKeys = [
        "reasoningContent",
        "reasoning_content",
        "thought",
        "thoughts",
        "observation",
        "action_input_stream",
        "actionInputStream",
        "action_input",
        "actionInput",
        "action",
        "message",
        "delta",
        "content",
        "text",
      ];
      for (const key of preferredKeys) {
        const normalized = extractDisplayText(value[key]);
        if (normalized) return normalized;
      }
      try {
        return "```json\n" + JSON.stringify(value, null, 2) + "\n```";
      } catch {
        return String(value);
      }
    }
    return String(value);
  }

  function extractAnswerText(
    output = {},
    workflowMessage = null,
    payload = null,
  ) {
    const candidates = [
      output?.text,
      payload?.text,
      workflowMessage?.message?.content,
      output?.workflow_message?.message?.content,
      payload?.workflow_message?.message?.content,
    ];
    for (const candidate of candidates) {
      const text = extractDisplayText(candidate);
      if (text && text !== "Here") return text;
    }
    return extractDisplayText(output?.text || payload?.text);
  }

  function extractThoughtsText(
    output = {},
    workflowMessage = null,
    payload = null,
  ) {
    const thoughtsArray = output?.thoughts || payload?.thoughts;
    if (Array.isArray(thoughtsArray) && thoughtsArray.length > 0) {
      const combined = thoughtsArray
        .map((item) =>
          typeof item === "string"
            ? item
            : item?.thought || item?.response || "",
        )
        .filter(Boolean)
        .join("");
      if (combined && combined !== "Here") return combined;
    }
    const candidates = [
      output?.reasoningContent,
      output?.reasoning_content,
      payload?.reasoningContent,
      payload?.reasoning_content,
      workflowMessage?.reasoningContent,
      workflowMessage?.reasoning_content,
    ];
    for (const candidate of candidates) {
      const text = extractDisplayText(candidate);
      if (text && text !== "Here") return text;
    }
    return "";
  }

  function mergeStreamText(existing, incoming) {
    if (!incoming) return existing || "";
    if (!existing) return incoming;
    if (incoming === existing) return existing;
    if (incoming.startsWith(existing)) return incoming;
    if (existing.startsWith(incoming)) return existing;
    const maxOverlap = Math.min(existing.length, incoming.length);
    for (let size = maxOverlap; size > 0; size -= 1) {
      if (existing.slice(-size) === incoming.slice(0, size)) {
        return existing + incoming.slice(size);
      }
    }
    return existing + incoming;
  }

  function createUid() {
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function formatTime() {
    return new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  // ==================== 配置面板 ====================
  async function loadActiveConfig() {
    if (!userStore.token && !getToken()) {
      activeConfigId.value = null;
      resetQuotaState();
      activeConfigLoaded.value = true;
      return;
    }
    try {
      const response = await getActiveConfig();
      const config = response?.data || response;
      if (config?.id) {
        applyRemoteConfig(config);
      } else {
        activeConfigId.value = null;
        resetQuotaState();
        resetFeatureState(false);
      }
    } catch (error) {
      activeConfigId.value = null;
      resetQuotaState();
      resetFeatureState(false);
      console.warn("Failed to load active AI config", error);
    } finally {
      activeConfigLoaded.value = true;
    }
  }

  function applyRemoteConfig(config) {
    activeConfigId.value = config.id;
    streamEnabled.value = config.streamEnabled === 1;
    multiTurnEnabled.value = config.multiTurnEnabled === 1;
    incrementalOutput.value = config.incrementalOutput === 1;
    enableThinking.value = config.enableThinking === 1;
    hasThoughts.value = config.hasThoughts === 1;
    applyEntitlements(config);
    if (config.modelId) {
      modelId.value = config.modelId;
    }
    quotaState.limitType = config.limitType ?? 1;
    quotaState.maxTokens = Number(config.maxTokens ?? -1);
    quotaState.usedTokens = Number(config.usedTokens ?? 0);
    quotaState.lastResetTime = config.lastResetTime || null;
    promptParams.value = {
      factory_name: config.factoryName || t("chat.defaultFactoryName"),
      assistant_name: config.assistantName || t("chat.defaultAssistantName"),
    };
  }

  function resetQuotaState() {
    quotaState.limitType = 1;
    quotaState.maxTokens = -1;
    quotaState.usedTokens = 0;
    quotaState.lastResetTime = null;
  }

  function resetFeatureState(enabled = true) {
    featureState.cloudAiChatEnabled = enabled;
    featureState.cloudAiImageEnabled = enabled;
    featureState.cloudAiFileEnabled = enabled;
    featureState.tongueDiagnosisChatEnabled = enabled;
    featureState.riskAssessmentChatEnabled = enabled;
  }

  function applyEntitlements(config) {
    const entitlements = normalizeEntitlements(config?.entitlements, config);
    Object.assign(featureState, entitlements);
  }

  function updateLocalQuota(tokens) {
    const value = Number(tokens || 0);
    if (!Number.isFinite(value) || value <= 0) return;
    if (quotaState.maxTokens == null || Number(quotaState.maxTokens) < 0) return;
    quotaState.usedTokens = Number(quotaState.usedTokens || 0) + value;
  }

  function formatToken(value) {
    const num = Number(value || 0);
    if (num >= 1000000) return `${(num / 1000000).toFixed(num % 1000000 === 0 ? 0 : 1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(num % 1000 === 0 ? 0 : 1)}K`;
    return `${num}`;
  }



  return {
    // 状态
    messages,
    sending,
    sessionId,
    messageScroller,
    imageFiles,
    docFiles,
    // 配置
    streamEnabled,
    multiTurnEnabled,
    incrementalOutput,
    enableThinking,
    hasThoughts,
    modelId,
    activeConfigId,
    activeConfigLoaded,
    quotaInfo,
    featureState,
    promptParams,
    quickPrompts,
    // 方法
    sendMessage,
    buildRequestBody,
    pushUserMessage,
    createAssistantMessage,
    markLatestAssistantError,
    markLatestAssistantStopped,
    toggleThoughts,
    stopChat,
    copyAnswer,
    copyPlainAnswer,
    stripMarkdown,
    handleImagePick,
    handleFilePick,
    removeImage,
    removeFile,
    clearLocalAssets,
    clearMessages,
    resetSession,
    scrollToBottom,
    uploadPendingAssets,
    normalizeUploadResponse,
    normalizeUsage,
    loadActiveConfig,
    extractDisplayText,
    extractAnswerText,
    extractThoughtsText,
    mergeStreamText,
    createUid,
    formatTime,
  };
}
