// 设备分布Mock数据
export const deviceDistributionMockData = {
  "code": 200,
  "msg": "操作成功",
  "data": {
    "totalDevices": 2580,
    "onlineDevices": 2344,
    "offlineDevices": 236,
    "provinceData": [
      { name: "北京", value: 320, status: "normal" },
      { name: "天津", value: 45, status: "normal" },
      { name: "河北", value: 156, status: "normal" },
      { name: "山西", value: 89, status: "warning" },
      { name: "内蒙古", value: 78, status: "normal" },
      { name: "辽宁", value: 134, status: "normal" },
      { name: "吉林", value: 67, status: "normal" },
      { name: "黑龙江", value: 98, status: "normal" },
      { name: "上海", value: 245, status: "good" },
      { name: "江苏", value: 189, status: "normal" },
      { name: "浙江", value: 167, status: "normal" },
      { name: "安徽", value: 123, status: "normal" },
      { name: "福建", value: 89, status: "normal" },
      { name: "江西", value: 76, status: "normal" },
      { name: "山东", value: 178, status: "normal" },
      { name: "河南", value: 145, status: "normal" },
      { name: "湖北", value: 132, status: "normal" },
      { name: "湖南", value: 114, status: "normal" },
      { name: "广东", value: 287, status: "good" },
      { name: "广西", value: 67, status: "normal" },
      { name: "海南", value: 23, status: "normal" },
      { name: "重庆", value: 89, status: "normal" },
      { name: "四川", value: 156, status: "normal" },
      { name: "贵州", value: 45, status: "normal" },
      { name: "云南", value: 78, status: "normal" },
      { name: "西藏", value: 12, status: "warning" },
      { name: "陕西", value: 98, status: "normal" },
      { name: "甘肃", value: 54, status: "normal" },
      { name: "青海", value: 18, status: "normal" },
      { name: "宁夏", value: 25, status: "normal" },
      { name: "新疆", value: 43, status: "normal" }
    ]
  }
}

// 省份设备详细信息Mock数据
export const provinceDetailMockData = {
  "北京": {
    "code": 200,
    "msg": "操作成功", 
    "data": {
      "provinceName": "北京",
      "totalDevices": 320,
      "onlineDevices": 298,
      "offlineDevices": 22,
      "deviceTypes": [
        { type: "血压计", count: 89, status: "normal" },
        { type: "血糖仪", count: 76, status: "normal" },
        { type: "心电图机", count: 54, status: "good" },
        { type: "体温计", count: 45, status: "normal" },
        { type: "血氧仪", count: 56, status: "normal" }
      ],
      "recentAlerts": [
        { deviceId: "BJ001", deviceType: "血压计", alert: "设备离线", time: "2024-01-15 14:30" },
        { deviceId: "BJ002", deviceType: "血糖仪", alert: "数据异常", time: "2024-01-15 13:45" }
      ]
    }
  },
  "安徽": {
    "code": 200,
    "msg": "操作成功",
    "data": {
      "provinceName": "安徽",
      "totalDevices": 123,
      "onlineDevices": 115,
      "offlineDevices": 8,
      "deviceTypes": [
        { type: "血压计", count: 34, status: "normal" },
        { type: "血糖仪", count: 28, status: "normal" },
        { type: "心电图机", count: 21, status: "normal" },
        { type: "体温计", count: 23, status: "normal" },
        { type: "血氧仪", count: 17, status: "warning" }
      ],
      "recentAlerts": [
        { deviceId: "AH001", deviceType: "血氧仪", alert: "传感器故障", time: "2024-01-15 12:20" }
      ]
    }
  }
}