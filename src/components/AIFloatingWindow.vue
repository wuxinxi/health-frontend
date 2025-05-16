<template>
  <div class="ai-floating-window">
    <el-button
      class="ai-trigger-btn"
      type="primary"
      circle
      icon="ChatDotRound"
      @click="toggleWindow"
    />
    <div v-if="visible" class="ai-chat-window-container floating-dialog">
      <div class="ai-chat-window-header">
        <span>AI 智能助手</span>
        <el-button type="danger" icon="CloseBold" circle size="small" @click="toggleWindow" class="close-btn" />
      </div>
      <div class="chat-container">
        <div class="chat-messages" ref="messagesRef">
          <div v-for="(message, index) in messages" :key="index" :class="['message', message.type]">
            <el-avatar
              :size="36"
              :icon="message.type === 'user' ? 'User' : 'Service'"
              :class="message.type"
            />
            <div class="message-content">
              <p>{{ message.content }}</p>
            </div>
          </div>
        </div>
        <div class="chat-input">
          <el-input
            v-model="inputMessage"
            type="text"
            :rows="2"
            placeholder="请输入您的问题..."
            @keyup.enter.native.prevent="sendMessage"
          />
          <el-button type="primary" @click="sendMessage" :disabled="!inputMessage.trim()">
            发送
          </el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue';

const visible = ref(false);
const inputMessage = ref('');
const messages = ref([
  {
    type: 'ai',
    content: '你好！我是你的AI助手，有什么我可以帮你的吗？'
  }
]);
const messagesRef = ref(null);

// 模拟AI回复的内容
const aiResponses = [
  '我明白你的问题，让我来帮你分析一下...',
  '根据我的理解，这个问题的关键在于...',
  '这是一个很好的问题！我的建议是...',
  '我可以为你提供以下几个解决方案：',
  '让我们一步一步来解决这个问题：'
];

// 获取随机回复
function getRandomResponse(userMsg) {
  const randomIndex = Math.floor(Math.random() * aiResponses.length);
  return aiResponses[randomIndex] + '\n\n' + userMsg;
}

function toggleWindow() {
  visible.value = !visible.value;
}

async function sendMessage() {
  if (!inputMessage.value.trim()) return;
  
  // 添加用户消息
  messages.value.push({
    type: 'user',
    content: inputMessage.value
  });

  // 清空输入框
  const userMessage = inputMessage.value;
  inputMessage.value = '';

  // 模拟AI正在输入
  messages.value.push({
    type: 'ai',
    content: '正在思考...',
    isTyping: true
  });
  scrollToBottom();

  // 模拟AI响应
  setTimeout(() => {
    // 移除"正在思考"消息
    messages.value.pop();
    // 添加实际回复
    messages.value.push({
      type: 'ai',
      content: getRandomResponse(userMessage) // Pass userMessage here
    });
    scrollToBottom();
  }, 1500);

  await nextTick();
  scrollToBottom();
}

function scrollToBottom() {
  if (messagesRef.value) {
    messagesRef.value.scrollTop = messagesRef.value.scrollHeight;
  }
}
</script>

<style scoped>
.ai-floating-window {
  position: fixed;
  bottom: 20px;
  right: 20px;
  z-index: 1000;
}

.ai-trigger-btn {
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  transition: all 0.3s;
}

.ai-trigger-btn:hover {
  transform: scale(1.1);
}

.chat-container {
  display: flex;
  flex-direction: column;
  height: 60vh;
  max-height: 600px;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 4px;
  margin-bottom: 20px;
}

.message {
  display: flex;
  align-items: flex-start;
  margin-bottom: 20px;
}

.message.ai {
  flex-direction: row;
}

.message.user {
  flex-direction: row-reverse;
}

.message-content {
  max-width: 70%;
  margin: 0 12px;
  padding: 12px 16px;
  border-radius: 8px;
  background-color: white;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
}

.message.ai .message-content {
  background-color: white;
}

.message.user .message-content {
  background-color: #e8f3ff;
}

.chat-input {
  display: flex;
  gap: 12px;
  padding: 0 20px 20px;
}

.chat-input .el-input {
  flex: 1;
}

.ai-chat-window-container {
  width: 400px;
  border-radius: 12px;
  overflow: hidden;
  position: fixed !important;
  margin: 0 !important;
  bottom: 20px !important;
  right: 20px !important;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.15);
  background-color: white; /* Add background color for the container */
  display: flex;
  flex-direction: column;
}

.ai-chat-window-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 0;
  padding: 12px 20px;
  border-bottom: 1px solid #eee;
  font-weight: bold;
}

.ai-chat-window-header .close-btn {
  /* Adjust styling for close button if needed */
}

.message.ai .el-avatar {
  background-color: #409eff;
  color: white;
}

.message.user .el-avatar {
  background-color: #67c23a;
  color: white;
}

.message-content p {
  margin: 0;
  white-space: pre-wrap;
}
</style>