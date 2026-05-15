/**
 * 打印 AI 健康分析报告
 * @param {Object} residentInfo 居民信息 { name, gender, age }
 * @param {String} markdownHtml 报告的 HTML 内容
 */
export function printAIReport(residentInfo, markdownHtml) {
  if (!residentInfo || !markdownHtml) return

  const { name, gender, age } = residentInfo
  const printDate = new Date().toLocaleDateString()

  // 获取当前页面的所有样式，保证 markdown 的渲染样式一致
  const styles = Array.from(document.querySelectorAll('style, link[rel="stylesheet"]'))
    .map(el => el.outerHTML)
    .join('\n')

  const printHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>打印报告</title>
        ${styles}
        <style>
          @media print {
            @page { margin: 15mm; }
            body { padding: 0; margin: 0; background: #fff; }
            .ai-print-container { padding: 0; font-family: sans-serif; color: #000; width: 100%; box-sizing: border-box; }
            .print-header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 15px; margin-bottom: 25px; }
            .print-header h2 { margin: 0 0 15px 0; font-size: 24px; color: #000; }
            .patient-info { display: flex; justify-content: center; gap: 40px; font-size: 14px; color: #333; }
            .print-footer { margin-top: 50px; padding-top: 15px; border-top: 1px solid #ccc; font-size: 12px; color: #666; text-align: center; }
            .markdown-content { font-size: 14px; line-height: 1.6; color: #000; }
            h1, h2, h3 { page-break-after: avoid; color: #000; }
            table, pre, img { page-break-inside: avoid; }
            table { width: 100%; border-collapse: collapse; margin: 15px 0; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f5f5f5 !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          }
          /* 预览样式 */
          body { background: #fff; padding: 20px; font-family: sans-serif; }
          .print-header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 15px; margin-bottom: 25px; }
          .patient-info { display: flex; justify-content: center; gap: 40px; font-size: 14px; }
          .print-footer { margin-top: 50px; padding-top: 15px; border-top: 1px solid #ccc; font-size: 12px; color: #666; text-align: center; }
        </style>
      </head>
      <body>
        <div class="ai-print-container">
          <div class="print-header">
            <h2>AI 健康分析报告</h2>
            <div class="patient-info">
              <span>姓名：${name || '-'}</span>
              <span>性别：${gender || '-'}</span>
              <span>年龄：${age ? age + '岁' : '-'}</span>
              <span>生成日期：${printDate}</span>
            </div>
          </div>
          <div class="print-body answer-body">
            <div class="markdown-content">
              ${markdownHtml}
            </div>
          </div>
          <div class="print-footer">
            注：本报告由 AI 辅助生成，仅供健康干预参考，不作为最终临床诊断依据。
          </div>
        </div>
      </body>
    </html>
  `

  const iframe = document.createElement('iframe')
  iframe.style.position = 'fixed'
  iframe.style.right = '0'
  iframe.style.bottom = '0'
  iframe.style.width = '0'
  iframe.style.height = '0'
  iframe.style.border = '0'
  document.body.appendChild(iframe)

  const doc = iframe.contentWindow.document
  doc.open()
  doc.write(printHtml)
  doc.close()

  // 等待 iframe 加载完成并渲染
  iframe.onload = () => {
    setTimeout(() => {
      iframe.contentWindow.focus()
      iframe.contentWindow.print()
      // 打印对话框关闭后清理
      setTimeout(() => {
        if (document.body.contains(iframe)) {
          document.body.removeChild(iframe)
        }
      }, 1000)
    }, 200)
  }
}
