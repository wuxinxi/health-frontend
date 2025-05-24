import i18n from '@/language';

export function getContentSummary(content) {
    if (!content) return '';
    try {
      const parsedContent = JSON.parse(content);
      return parsedContent.map(item => {
        const key = i18n.global.t(item.key) || item.key;
        const value = item.value || '';
        const unit = item.unit || '';
        return `${key}: ${value}${unit}`;
      }).join('; ');
    } catch (e) {
      // 如果解析失败，返回原始内容
      return content; 
    }
  }
