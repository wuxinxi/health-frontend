export default  {
    home:{
        title: "首页",
        welcome: "欢迎使用若依"
    },
    menus: {
        首页: '首页',
        体检中心: '体检中心',
        设备管理: '设备管理',
        用户档案: '用户档案',
        体检记录: '体检记录',
        系统管理: '系统管理',
        系统监控: '系统监控',
        在线用户: '在线用户',
        定时任务: '定时任务',
        数据监控: '数据监控',
        服务监控: '服务监控',
        缓存监控: '缓存监控',
        缓存列表: '缓存列表',
        系统工具: '系统工具',
        表单构建: '表单构建',
        代码生成: '代码生成',
        系统接口: '系统接口',
        用户管理: '用户管理',
        角色管理: '角色管理',
        菜单管理: '菜单管理',
        部门管理: '部门管理',
        岗位管理: '岗位管理',
        字典管理: '字典管理',
        参数设置: '参数设置',
        通知公告: '通知公告',
        日志管理: '日志管理',
        操作日志: '操作日志',
        登录日志: '登录日志'
    },
    route: {
        home: '首页',
        profile: '个人信息',
        archive: '档案中心',
        bp: '血压',
        temperature: '体温',
        vision: '视力',
        bf: '血脂',
        whr: '腰臀比',
        urine: '尿常规',
        spo: '血氧',
        bs: '血糖',
        rtcf: '人体成分',
        ua: '尿酸',
        ecg: '心电图',
        cho: '胆固醇',
        hemoglobin: '血红蛋白',
    },
    common: {
        refreshPage: '刷新页面',
        closeCurrent: '关闭当前',
        closeOthers: '关闭其他',
        closeRight: '关闭右侧',
        closeLeft: '关闭左侧',
        closeAll: '关闭全部',
        add : '新增',
        edit: '编辑',
        delete: '删除',
        reset: '重置',
        submit: '提交',
        cancel: '取消',
        export: '导出',
        search: '搜索',
        low: '偏低',
        normal: '正常',
        high: '偏高',
        unknown: '未知',
        male: '男',
        female: '女',
        abnormal: '警戒',
        dangerous: '危险',
        checkupTime: '检测时间',
    },
    user: {
        name: '姓名',
        age: '年龄',
        ageSuffix: '岁',
        phone: '手机号码',
        address: '家庭住址',
    },
    views: {
        whr: {
            title: '身体指标',
            indicators: {
                waistLine: '腰围',
                hipLine: '臀围',
                ratio: '腰臀比'
            },
            descriptions: {
                waistLine: '反映腹部脂肪堆积情况',
                hipLine: '反映臀部发育情况',
                ratio: '反映身体脂肪分布情况'
            },
            measurementAdvice: '测量时请保持自然站立，测量位置准确，测量时不要屏住呼吸，保持正常呼吸状态。',
            suggestions: {
                diet: '保持均衡饮食，控制总热量摄入',
                exercise: '进行适度的有氧运动和力量训练',
                lifestyle: '保持良好的作息习惯，避免久坐',
                checkup: '定期进行体测，关注身体变化'
            }
        },
        vision: {
        leftEye: {
            title: '左眼视力指标'
        },
        rightEye: {
            title: '右眼视力指标'
        },
        indicators: {
            vision: '视力',
            sphere: '球镜',
            cylinder: '柱镜',
            axis: '轴角'
        },
        ranges: {
             vision: {
                description: '反映眼睛的视觉清晰度'
            },
            sphere: {
                description: '反映近视或远视程度'
            },
            cylinder: {
                description: '反映散光程度'
            },
            axis: {
                description: '反映散光轴向'
            }
        },
        measurementAdvice: '建议在光线充足的环境下进行测量，保持正确的坐姿和适当的测试距离。测量前请保持眼睛充分休息。',
        suggestions: {
            habit: '保持正确的用眼习惯，注意工作学习时的环境光线',
            rest: '每隔45分钟用眼，建议休息10分钟',
            diet: '保持均衡饮食，多吃含维生素A的食物',
            checkup: '定期进行视力检查，发现问题及时就医'
        },
        chart: {
            leftEye: '左眼视力',
            rightEye: '右眼视力'
        }
        },
        ua: {
            title: '尿酸指标',
            indicators: {
                ua: '尿酸'
            },
            referenceData: {
                male: {
                    index: '尿酸(男性)',
                    low: '< 210 μmol/L',
                    normal: '210-420 μmol/L',
                    high: '> 420 μmol/L'
                },
                female: {
                    index: '尿酸(女性)',
                    low: '< 150 μmol/L',
                    normal: '150-360 μmol/L',
                    high: '> 360 μmol/L'
                },
                description: '反映体内嘌呤代谢产物的水平，是痛风和肾结石的重要指标'
            },
            measurementAdvice: '建议空腹测量，避免测量前大量进食高嘌呤食物（如动物内脏、海鲜等）。测量前24小时内避免剧烈运动和饮酒。',
            suggestions: {
                diet: '控制高嘌呤食物摄入，如动物内脏、海鲜、啤酒等',
                water: '保持充足的水分摄入，每天至少2000ml水',
                exercise: '适度运动，控制体重',
                alcohol: '减少酒精摄入，特别是啤酒'
            }
        },
        temperature: {
            title: '体温指标',
            indicators: {
                temperature: '体温'
            },
            referenceData: {
                low: '< 36.3°C',
                normal: '36.3-37.2°C',
                high: '> 37.2°C',
                description: '反映人体核心温度，是重要的生命体征指标'
            },
            measurementAdvice: '建议在休息状态下测量，避免剧烈运动后立即测量。测量部位保持干燥清洁，确保温度计正确放置。',
            suggestions: {
                regular: '保持规律作息，注意保暖',
                exercise: '适度运动，增强体质',
                fever: '如有发热症状，及时就医'
            },
            chartData: {
                label: '体温'
            }
        },
        spo2: {
            title: '血氧指标',
            indicators: {
              bloodOxygenSaturation: '血氧饱和度',
              heartRate: '心率'
            },
            descriptions: {
              bloodOxygenSaturation: '反映血液中携带氧气的能力',
              heartRate: '反映心脏跳动的频率'
            },
            measurementAdvice: '测量时保持安静，避免剧烈运动后立即测量，手指要保持清洁干燥。',
            suggestions: {
              sleep: '保持规律作息，确保充足睡眠',
              exercise: '适度运动，增强心肺功能',
              lifestyle: '保持良好的生活习惯，避免吸烟',
              checkup: '如有不适及时就医'
            }
          },
        rtcf: {
            title: '人体成分',
            measurementAdvice: '测量前请保持正常饮食和作息，避免剧烈运动，测量时请脱掉鞋袜，穿着轻便衣物，保持身体放松。',
            referenceData: {
                bmi: {
                    index: 'BMI',
                    description: '体重指数，评估体重与身高的比例关系'
                },
                bodyFatMale: {
                    index: '体脂率(男)',
                    description: '体内脂肪占总体重的百分比'
                },
                bodyFatFemale: {
                    index: '体脂率(女)',
                    description: '体内脂肪占总体重的百分比'
                },
                muscle: {
                    index: '肌肉率',
                    description: '肌肉占体重的百分比'
                },
                visceralFat: {
                    index: '内脏脂肪等级',
                    description: '腹腔内脏周围脂肪的含量等级'
                }
            },
            suggestions: {
                diet: '保持均衡饮食，摄入足够的蛋白质',
                exercise: '规律运动，结合有氧和力量训练',
                sleep: '保持良好的作息习惯，确保充足睡眠',
                weight: '控制体重，避免肥胖',
                regularCheckups: '定期进行身体成分检测，跟踪健康状况变化'
            },
            chartData: {
                weight: {
                    label: '体重'
                },
                bodyFat: {
                    label: '体脂率'
                },
                muscle: {
                    label: '肌肉量'
                },
                bmi: {
                    label: 'BMI'
                }
            },
            bodyDetail: {
                leftArm: '左臂',
                leftArmData: '左臂数据',
                rightArm: '右臂',
                rightArmData: '右臂数据 ',
                trunk: '躯干',
                trunkData: '躯干数据',
                leftLeg: '左腿',
                leftLegData: '左腿数据',
                rightLeg: '右腿',
                rightLegData: '右腿数据',
                muscleMass: '肌肉量',
                fatRate: '脂肪率',
                visceralFatLevel: '内脏脂肪等级',
                bodyCompositionAnalysis: '身体成分分析',
                bodyCompositionReport: '此报告提供您身体各部位的肌肉和脂肪分布情况，帮助您了解身体状况',
                compositionDistribution: '身体成分分布',
                clickOrHover: '点击或悬停在标记点上查看详细数据',
                compositionRatioAnalysis: '体成分比例分析',
                heightWeight: '身高体重',
                bodyComposition: '身体成分',
                bodyFatRate: '体脂率',
                muscleMass: '肌肉量',
                muscleRate: '肌肉率',
                boneMass: '骨量',
                waterContent: '水分',
                protein: '蛋白质',
                otherIndicators: '其他指标',
            } 
        },
        ecg: {
            title: '心电图指标',
            indicators: {
                hr: '心率(HR)',
                pr: 'PR间期',
                qrs: 'QRS间期',
                qt: 'QT间期',
                qtc: 'QTc',
                pd: 'P波持续时间'
            },
            units: {
                bpm: '次/分',
                ms: '毫秒'
            },
            normalRange: '正常范围',
            measurementAdvice: '建议在安静休息5分钟后进行测量，测量时保持正确坐姿，避免测量前剧烈运动或情绪激动。',
            suggestions: {
               exercise: '适度运动，增强心肺功能，但避免过度运动',
               diet: '均衡饮食，控制盐分和脂肪摄入',
               lifestyle: '避免吸烟和过量饮酒',
               checkup: '定期进行心电图检查，特别是有心脏病家族史的人群'
            },
            description: {
                hr: '心率的正常范围是60-100次/分，低于60次/分为心动过缓，高于100次/分为心动过速。',
                pr: 'PR间期的正常范围是120-200毫秒，低于120毫秒为PR间期缩短，高于200毫秒为PR间期延长。',
                qrs: 'QRS间期的正常范围是70-110毫秒，低于70毫秒为QRS间期缩短，高于110毫秒为QRS间期延长。',
                qt: 'QT间期的正常范围是350-440毫秒，低于350毫秒为QT间期缩短，高于440毫秒为QT间期延长。',
                qtc: 'QTc的正常范围是350-450毫秒，低于350毫秒为QTc缩短，高于450毫秒为QTc延长。',
                pd: 'P波持续时间的正常范围是80-110毫秒，低于80毫秒为P波缩短，高于110毫秒为P波延长。'
            }
        },
        cho: {
            title: '胆固醇指标',
            indicators: {
                cholesterol: '胆固醇'
            },
            units: {
                mmolL: 'mmol/L'
            },
            ranges: {
                cholesterol: {
                    low: '< 3.1',
                    normal: '3.1-5.7',
                    high: '> 5.7',
                    description: '反映血液中胆固醇的总量'
                }
            },
            measurementAdvice: '建议空腹8-12小时后进行检测，避免剧烈运动，保持正常作息，检测前一天避免饮酒。',
            suggestions: {
                diet: '保持均衡饮食，控制高脂肪食物的摄入',
                exercise: '规律运动，每周至少进行3-4次有氧运动',
                lifestyle: '保持良好的作息习惯，避免熬夜',
                checkup: '定期进行胆固醇检查，发现异常及时就医'
            }
        },
        bs: {
            title: '血糖指标',
            indicators: {
                bs: '血糖值'
            },
            units: {
                mmolL: 'mmol/L'
            },
            ranges: {
                fasting: {
                    title: '空腹血糖',
                    low: '< 3.9',
                    normal: '3.9-6.1',
                    high: '> 6.1',
                    description: '空腹8小时后测量的血糖值'
                },
                postprandial: {
                    title: '餐后2小时血糖',
                    low: '< 3.9',
                    normal: '3.9-7.8',
                    high: '> 7.8',
                    description: '餐后2小时测量的血糖值'
                },
                random: {
                    title: '随机血糖',
                    low: '< 3.9',
                    normal: '3.9-11.1',
                    high: '> 11.1',
                    description: '不考虑进餐时间的血糖值'
                }
            },
            measurementAdvice: '建议空腹8小时后测量空腹血糖，或在餐后2小时测量餐后血糖。测量前应避免剧烈运动，保持正常作息。',
            suggestions: {
                diet: '保持均衡饮食，控制碳水化合物摄入',
                exercise: '规律运动，每周至少进行3-4次有氧运动',
                lifestyle: '保持良好的作息习惯，避免熬夜',
                monitoring: '定期监测血糖，发现异常及时就医',
                weight: '控制体重，避免肥胖'
            }
        },
        bp: {
            title: '血压指标',
            indicators: {
                systolic: '收缩压',
                diastolic: '舒张压',
                heartRate: '心率'
            },
            status: {
                unknown: '未知'
            },
            units: {
                bpm: '次/分'
            },
            ranges: {
                systolic: {
                    low: '< 90 mmHg',
                    normal: '90-140 mmHg',
                    high: '> 140 mmHg'
                },
                diastolic: {
                    low: '< 60 mmHg',
                    normal: '60-90 mmHg',
                    high: '> 90 mmHg'
                },
                heartRate: {
                    low: '< 60 次/分',
                    normal: '60-100 次/分',
                    high: '> 100 次/分'
                }
            },
            descriptions: {
                systolic: '反映心脏收缩时对动脉血管壁的压力',
                diastolic: '反映心脏舒张时动脉血管内的压力',
                heartRate: '反映心脏跳动的频率，每分钟心跳次数'
            },
            measurementAdvice: '建议在安静休息5分钟后进行测量，测量时保持正确坐姿，避免测量前剧烈运动或情绪激动。',
            suggestions: {
                sleep: '保持规律作息，每天保证7-8小时充足睡眠',
                exercise: '适度运动，建议每周进行3-4次有氧运动',
                diet: '控制饮食，减少高盐、高脂食物的摄入'
            }
        },
        bf: {
            title: '血脂指标',
            indicators: {
                cholesterol: '总胆固醇',
                hdl: 'HDL',
                ldl: 'LDL',
                trig: '甘油三酯'
            },
            descriptions: {
                cholesterol: '反映血液中胆固醇的总量',
                hdl: '高密度脂蛋白胆固醇，俗称"好胆固醇"',
                ldl: '低密度脂蛋白胆固醇，俗称"坏胆固醇"',
                trig: '反映血液中脂肪的含量'
            },
            measurementAdvice: '建议空腹8-12小时后进行检测，避免剧烈运动，保持正常作息，检测前一天避免饮酒。',
            suggestions: {
                diet: '保持均衡饮食，控制高脂肪食物的摄入',
                exercise: '规律运动，每周至少进行3-4次有氧运动',
                lifestyle: '保持良好的作息习惯，避免熬夜',
                checkup: '定期进行血脂检查，发现异常及时就医'
            }
        },
        hemoglobin: {
            title: '血红蛋白指标',
            indicators: {
                hb: '血红蛋白(Hb)',
                hct: '红细胞比容(Hct)'
            },
            measurementAdvice: '建议空腹测量，避免测量前大量饮水。测量前24小时内避免剧烈运动。如有贫血症状或近期失血史，请告知医生。',
            suggestions: {
                diet: '保持均衡饮食，摄入富含铁质的食物，如瘦肉、动物肝脏、深绿色蔬菜等',
                medications: '避免长期服用可能影响铁吸收的药物，如抗酸剂',
                regularCheckups: '定期进行血常规检查，特别是有贫血家族史的人群',
                symptoms: '如有疲劳、头晕、气短症状，及时就医'
            },
            referenceData: {
                male: {
                    hb: {
                        index: '血红蛋白(男性)',
                        description: '反映红细胞携带氧气的能力，是贫血和红细胞增多症的重要指标'
                    },
                    hct: {
                        index: '红细胞比容(男性)',
                        description: '反映红细胞在全血中所占的体积比例，与血红蛋白共同评估贫血状况'
                    }
                },
                female: {
                    hb: {
                        index: '血红蛋白(女性)',
                        description: '反映红细胞携带氧气的能力，是贫血和红细胞增多症的重要指标'
                    },
                    hct: {
                        index: '红细胞比容(女性)',
                        description: '反映红细胞在全血中所占的体积比例，与血红蛋白共同评估贫血状况'
                    }
                }
            },
            chartData: {
                hb: {
                    label: '血红蛋白'
                },
                hct: {
                    label: '红细胞比容'
                }
            }
        },
        idCard: '身份证',
        name: '姓名',
        phone: '手机号',
        address: '地址',
        birthday: '生日',
        gender: '性别',
        search: '搜索',
        reset: '重置',
        add: '新增',
        edit: '修改',
        delete: '删除',
        export: '导出',
        operation: '操作',
        confirm: '确定',
        cancel: '取消',
        pleaseEnter: '请输入',
        pleaseSelect: '请选择',
        addArchive: '添加用户档案',
        editArchive: '修改用户档案',
        deleteConfirm: '是否确认删除用户档案编号为"{0}"的数据项？',
        addSuccess: '新增成功',
        editSuccess: '修改成功',
        deleteSuccess: '删除成功',
        pleaseEnterPhone: '请输入手机号',
        serialNumber: '序号',
        pleaseEnterIdCard: '请输入身份证',
        pleaseEnterName: '请输入姓名',
        required: {
            address: '地址不能为空',
            birthday: '生日不能为空',
            gender: '性别不能为空',
            idCard: '身份证不能为空',
            name: '姓名不能为空',
            phone: '手机号不能为空'
        }
    },
    health: {
        hypertension: '高血压',
        hyperlipidemia: '高血脂',
        hyperglycemia: '高血糖',
    },
    index: {
        totalUsers: '系统总用户数',
        newUsersToday: '今日新增用户',
        comparedToYesterday: '较昨日',
        totalCheckups: '总体检数',
        todayCheckups: '今日体检数',
        genderDistribution: '性别分布',
        ageDistribution: '年龄分布',
        checkupItemProportion: '体检项目占比',
        oneMonth: '1月',
        threeMonths: '3月',
        halfYear: '半年',
        highRiskCrowdStats: '三高人群统计',
        highRiskNote: '注：高血压、高血脂、高血糖的评判标准为相关指标连续3次检测均高于正常范围。',
        indicator: '指标',
        count: '人数',
        proportionPercentage: '占比 (%)',
        bloodFat: '血脂',
        bloodOxygen: '血氧',
        bloodPressure: '血压',
        bodyTemperature: '体温',
        urineRoutine: '尿常规',
        vision: '视力',
        waistHipRatio: '腰臀比',
        bodyComposition: '人体成分',
        hemoglobin: '血红蛋白',
        bloodSugar: '血糖',
        uricAcid: '尿酸',
        cholesterol: '胆固醇',
        ecg: '心电图',
        scl90: 'SCL-90',
        tcmConstitution: '中医体质辨识',
        peopleUnit: '人',
        male: '男性',
        female: '女性',
        unknown: '未知',
        noData: '暂无数据',
        bloodFatLabel: '血脂:',
        bloodOxygenLabel: '血氧:',
        bloodPressureLabel: '血压:',
        bodyTemperatureLabel: '体温:',
        urineRoutineLabel: '尿常规:',
        visionLabel: '视力:',
        waistHipRatioLabel: '腰臀比:',
        bodyCompositionLabel: '人体成分:',
        hemoglobinLabel: '血红蛋白:',
        bloodSugarLabel: '血糖:',
        uricAcidLabel: '尿酸:',
        cholesterolLabel: '胆固醇:',
        ecgLabel: '心电图:',
        scl90Label: 'SCL-90:',
        tcmConstitutionLabel: '中医体质辨识:'
    },
    checkups: {
        checkTypeLabel: '类体检型',
        checkTypePlaceholder: '请选择类体检型',
        deviceTypeLabel: '设备类型',
        deviceTypePlaceholder: '请输入设备类型',
        deviceIdLabel: '设备号',
        deviceIdPlaceholder: '请输入设备号',
        isValidLabel: '是否有效',
        isValidPlaceholder: '有效性',
        table: {
            serialNumber: '序号',
            content: '体检内容',
            checkupDate: '体检日期'
        },
        form: {
            contentLabel: '体检内容',
            contentPlaceholder: '请输入内容',
            isValidPlaceholder: '请选择是否有效',
            checkupDateLabel: '体检日期',
            checkupDatePlaceholder: '请选择体检日期',
            confirm: '确 定'
        },
        rules: {
            checkTypeRequired: '类体检型不能为空',
            deviceTypeRequired: '设备类型不能为空',
            deviceIdRequired: '设备号不能为空',
            checkupDateRequired: '体检日期不能为空'
        },
        unknownCheckupType: '未知的体检类型',
        addTitle: '添加体检记录主表',
        editTitle: '修改体检记录主表',
        deleteConfirm: '是否确认删除体检记录主表编号为"{0}"的数据项？'
    }
}