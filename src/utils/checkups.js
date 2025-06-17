import i18n, { symptomLabel } from '@/language';

export function getContentSummary(content) {
    if (!content) return '';
    try {
      const parsedContent = JSON.parse(content);
      return parsedContent.map(item => {
        if(item.key === 'views.mediaDiagnosis.userSymptoms') {
          return handleMediaDiagnosis(item);
        }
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


function handleMediaDiagnosis(item) {
  const key = i18n.global.t(item.key) || item.key;
  const value = item.value || '';
  if (value === "") return key;
  try {
    const values = value.slice(1, -1).split(', ');
    const result = values.map(val => symptomLabel(val)).join('; ');
    return `${key}: ${result}`;
  } catch (e) { 
    return key;
  }
}