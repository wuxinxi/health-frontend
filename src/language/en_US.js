import { ro } from "element-plus/es/locales.mjs";

export default  {
    home: {
            title: "home",
            welcome: "Welcome to Ruoyi"
        },
        menus: {
            体检中心: 'health center',
            设备管理: 'device',
            用户档案: 'archive',
            体检记录: 'record',
            系统管理: 'system',
            系统监控: 'system monitor',
            在线用户: 'online users',
            定时任务: 'scheduled tasks',
            数据监控: 'data monitor',
            服务监控: 'services monitor',
            缓存监控: 'cache monitor',
            缓存列表: 'cache list',
            系统工具: 'system tools',
            表单构建: 'form builder',
            代码生成: 'code generation',
            系统接口: 'API',
            用户管理: 'user',
            角色管理: 'role',
            菜单管理: 'menu',
            部门管理: 'dept',
            岗位管理: 'post',
            字典管理: 'dict',
            参数设置: 'config',
            通知公告: 'notice',
            日志管理: 'log',
            操作日志: 'operateLog',
            登录日志: 'loginLog'
        },
        route: {
            home: 'home',
            profile: 'profile',
            archive: 'archive info',
            bp: 'blood pressure',
            temperature: 'temperature',
            vision: 'vision',
            bf: 'blood fat',
            whr: 'waist to hip ratio',
            urine: 'urinalysis',
            spo: 'spo2',
            bs: 'blood sugar',
            rtcf: 'buman body composition',
            ua: 'urine acid',
            ecg: 'electrocardiogram',
            cho: 'cholesterol',
            hemoglobin: 'hemoglobin',
        },
        common: {
            refreshPage: 'refresh page',
            closeCurrent: 'close current',
            closeOthers: 'close others',
            closeRight: 'close right',
            closeLeft: 'close left',
            closeAll: 'close all',
            add : 'add',
            edit: 'edit',
            delete: 'delete',
            reset: 'reset',
            submit: 'submit',
            cancel: 'cancel',
            export: 'export',
            search: 'search',
            low: 'LOW',
            normal: 'NORMAL',
            high: 'HIGH',
            unknown: 'UNKNOWN',
            male: 'MALE',
            female: 'FEMALE',
            abnormal: 'ABNORMAL',
            dangerous: 'DANGEROUS',
        },
        user: {
            name: 'Name',
            age: 'Age',
            ageSuffix: 'years old',
            phone: 'Phone',
            address: 'Address',
        },
        views: {
        whr: {
            title: 'Body Measurements',
            indicators: {
                waistLine: 'Waist Circumference',
                hipLine: 'Hip Circumference',
                ratio: 'Waist-Hip Ratio'
            },
            descriptions: {
                waistLine: 'Reflects abdominal fat accumulation',
                hipLine: 'Reflects hip development',
                ratio: 'Reflects body fat distribution'
            },
            measurementAdvice: 'Please maintain a natural standing position, ensure accurate measurement positions, and maintain normal breathing during measurement.',
            suggestions: {
                diet: 'Maintain a balanced diet and control total calorie intake',
                exercise: 'Engage in moderate aerobic exercise and strength training',
                lifestyle: 'Maintain good sleep habits and avoid prolonged sitting',
                checkup: 'Regular body measurements to monitor changes'
            }
        },
        vision: {
            leftEye: {
                title: 'Left Eye Vision Indicators'
            },
            rightEye: {
                title: 'Right Eye Vision Indicators'
            },
            indicators: {
                vision: 'Vision',
                sphere: 'Sphere',
                cylinder: 'Cylinder',
                axis: 'Axis'
            },
            ranges: {
                 vision: {
                    description: 'Reflects visual acuity'
                },
                sphere: {
                    description: 'Indicates degree of myopia or hyperopia'
                },
                cylinder: {
                    description: 'Indicates degree of astigmatism'
                },
                axis: {
                    description: 'Indicates axis of astigmatism'
                }
            },
            measurementAdvice: 'Please measure in well-lit environment, maintain proper posture and appropriate testing distance. Rest your eyes sufficiently before measurement.',
            suggestions: {
                habit: 'Maintain proper eye habits and pay attention to lighting during work and study',
                rest: 'Take a 10-minute break every 45 minutes of eye use',
                diet: 'Maintain a balanced diet with foods rich in vitamin A',
                checkup: 'Regular vision check-ups and seek medical attention when problems arise'
            },
            chart: {
                leftEye: 'Left Eye Vision',
                rightEye: 'Right Eye Vision'
            }
            },
            ua: {
                title: 'Uric Acid Indicators',
                indicators: {
                    ua: 'Uric Acid'
                },
                referenceData: {
                    male: {
                        index: 'Uric Acid (Male)',
                        low: '< 210 μmol/L',
                        normal: '210-420 μmol/L',
                        high: '> 420 μmol/L'
                    },
                    female: {
                        index: 'Uric Acid (Female)',
                        low: '< 150 μmol/L',
                        normal: '150-360 μmol/L',
                        high: '> 360 μmol/L'
                    },
                    description: 'Reflects the level of purine metabolites in the body, an important indicator for gout and kidney stones'
                },
                measurementAdvice: 'It is recommended to measure on an empty stomach and avoid consuming large amounts of high-purine foods (such as animal organs, seafood, etc.) before measurement. Avoid strenuous exercise and alcohol within 24 hours before measurement.',
                suggestions: {
                    diet: 'Control intake of high-purine foods, such as animal organs, seafood, beer, etc.',
                    water: 'Maintain adequate water intake, at least 2000ml per day',
                    exercise: 'Exercise moderately and control weight',
                    alcohol: 'Reduce alcohol intake, especially beer'
                }
            },
            temperature: {
                title: 'Temperature Indicators',
                indicators: {
                  temperature: 'Temperature'
                },
                referenceData: {
                  low: '< 36.3°C',
                  normal: '36.3-37.2°C',
                  high: '> 37.2°C',
                  description: 'Reflects the core body temperature, an important vital sign indicator'
                },
                measurementAdvice: 'It is recommended to measure at rest, avoid measuring immediately after strenuous exercise. Keep the measurement site dry and clean, ensure the thermometer is placed correctly.',
                suggestions: {
                  regular: 'Maintain regular sleep patterns, keep warm',
                  exercise: 'Moderate exercise to enhance physical fitness',
                  fever: 'Seek medical attention promptly if fever symptoms occur'
                },
                chartData: {
                  label: 'Temperature'
                }
            },
            spo2: {
                title: 'SPO2 Indicators',
                indicators: {
                  bloodOxygenSaturation: 'Blood Oxygen Saturation',
                  heartRate: 'Heart Rate'
                },
                descriptions: {
                  bloodOxygenSaturation: 'Reflects the ability of blood to carry oxygen',
                  heartRate: 'Reflects the frequency of heartbeats'
                },
                measurementAdvice: 'Keep calm during measurement, avoid measuring immediately after strenuous exercise, fingers should be clean and dry.',
                suggestions: {
                  sleep: 'Maintain regular sleep schedule, ensure adequate sleep',
                  exercise: 'Moderate exercise to enhance cardiopulmonary function',
                  lifestyle: 'Maintain good lifestyle habits, avoid smoking',
                  checkup: 'Seek medical attention promptly if discomfort occurs'
                }
              },
            rtcf: {
                title: 'Body Composition',
                measurementAdvice: 'Please maintain a normal diet and rest before measurement, avoid strenuous exercise, and wear light clothing during measurement.',
                referenceData: {
                    bmi: {
                        index: 'BMI',
                        description: 'Body Mass Index, assessing the ratio of weight to height'
                    },
                    bodyFatMale: {
                        index: 'Body Fat Rate (Male)',
                        description: 'Percentage of body fat in total body weight'
                    },
                    bodyFatFemale: {
                        index: 'Body Fat Rate (Female)',
                        description: 'Percentage of body fat in total body weight'
                    },
                    muscle: {
                        index: 'Muscle Rate',
                        description: 'Percentage of muscle in body weight'
                    },
                    visceralFat: {
                        index: 'Visceral Fat Grade',
                        description: 'Content level of visceral fat around the abdomen'
                    }
                },
                suggestions: {
                    diet: 'Maintain a balanced diet, intake sufficient protein',
                    exercise: 'Regular exercise, combine aerobic and strength training',
                    sleep: 'Maintain good sleep habits, ensure adequate sleep',
                    weight: 'Control weight, avoid obesity',
                    regularCheckups: 'Regular body composition checks, track health status changes'
                },
                chartData: {
                    weight: {
                        label: 'Weight'
                    },
                    bodyFat: {
                        label: 'Body Fat Rate'
                    },
                    muscle: {
                        label: 'Muscle Mass'
                    },
                    bmi: {
                        label: 'BMI'
                    }
                },
                bodyDetail: {
                    leftArm: 'Left Arm',
                    leftArmData: 'Left Arm Data',
                    rightArm: 'Right Arm',
                    rightArmData: 'Right Arm Data',
                    trunk: 'Trunk',
                    trunkData: 'Trunk Data',
                    leftLeg: 'Left Leg',
                    leftLegData: 'Left Leg Data',
                    rightLeg: 'Right Leg',
                    rightLegData: 'Right Leg Data',
                    muscleMass: 'Muscle Mass',
                    fatRate: 'Fat Rate',
                    visceralFatLevel: 'Visceral Fat Level',
                    bodyCompositionAnalysis: 'Body Composition Analysis',
                    bodyCompositionReport: 'This report provides the distribution of muscle and fat in different parts of your body, helping you understand your physical condition',
                    compositionDistribution: 'Body Composition Distribution',
                    clickOrHover: 'Click or hover on the markers to view detailed data',
                    compositionRatioAnalysis: 'Body Composition Ratio Analysis',
                    heightWeight: 'Height & Weight',
                    bodyComposition: 'Body Composition',
                    bodyFatRate: 'Body Fat Rate',
                    muscleMass: 'Muscle Mass',
                    muscleRate: 'Muscle Rate',
                    boneMass: 'Bone Mass',
                    waterContent: 'Water Content',
                    protein: 'Protein Content',
                    otherIndicators: 'Other Indicators',
                }
            },
            ecg: {
                title: 'Electrocardiogram Indicators',
                indicators: {
                    hr: 'Heart Rate (HR)',
                    pr: 'PR Interval',
                    qrs: 'QRS Interval',
                    qt: 'QT Interval',
                    qtc: 'QTc',
                    pd: 'P Wave Duration'
                },
                units: {
                    bpm: 'bpm',
                    ms: 'ms'
                },
                normalRange: 'Normal Range',
                measurementAdvice: 'It is recommended to take measurements after resting quietly for 5 minutes, maintain proper sitting posture during measurement, and avoid strenuous exercise or emotional excitement before measurement.',
                suggestions: {
                    exercise: 'Moderate exercise to enhance cardiovascular function, but avoid overexertion',
                    diet: 'Balanced diet, control salt and fat intake',
                    lifestyle: 'Avoid smoking and excessive alcohol consumption',
                    checkup: 'Regular ECG checks, especially for those with a family history of heart disease'   
                },
                description: {
                    hr: 'Heart rate is considered normal at 60-100 bpm, below 60 bpm is bradycardia, above 100 bpm is tachycardia.',
                    pr: 'PR interval is considered normal at 120-200 ms, below 120 ms is PR interval shortening, above 200 ms is PR interval prolongation.',
                    qrs: 'QRS interval is considered normal at 70-110 ms, below 70 ms is QRS interval shortening, above 110 ms is QRS interval prolongation.',
                    qt: 'QT interval is considered normal at 350-440 ms, below 350 ms is QT interval shortening, above 440 ms is QT interval prolongation.',
                    qtc: 'QTc is considered normal at 350-450 ms, below 350 ms is QTc shortening, above 450 ms is QTc prolongation.',
                    pd: 'P wave duration is considered normal at 80-110 ms, below 80 ms is P wave shortening, above 110 ms is P wave prolongation.'
                }
            },
            cho: {
                title: 'Cholesterol Indicators',
                indicators: {
                    cholesterol: 'Cholesterol'
                },
                units: {
                    mmolL: 'mmol/L'
                },
                ranges: {
                    cholesterol: {
                        low: '< 3.1',
                        normal: '3.1-5.7',
                        high: '> 5.7',
                        description: 'Reflects the total amount of cholesterol in the blood'
                    }
                },
                measurementAdvice: 'It is recommended to take the test after fasting for 8-12 hours, avoid strenuous exercise, maintain normal routine, and avoid alcohol the day before testing.',
                suggestions: {
                    diet: 'Maintain a balanced diet, control intake of high-fat foods',
                    exercise: 'Regular exercise, perform aerobic exercises at least 3-4 times per week',
                    lifestyle: 'Maintain good sleep habits, avoid staying up late',
                    checkup: 'Regular cholesterol checks, seek medical attention promptly if abnormalities are found'
                }
            },
            bs: {
                title: 'Blood Sugar Indicators',
                indicators: {
                    bs: 'Blood Sugar Value'
                },
                units: {
                    mmolL: 'mmol/L'
                },
                ranges: {
                    fasting: {
                        title: 'Fasting Blood Sugar',
                        low: '< 3.9',
                        normal: '3.9-6.1',
                        high: '> 6.1',
                        description: 'Blood sugar measured after 8 hours of fasting'
                    },
                    postprandial: {
                        title: '2-Hour Postprandial Blood Sugar',
                        low: '< 3.9',
                        normal: '3.9-7.8',
                        high: '> 7.8',
                        description: 'Blood sugar measured 2 hours after a meal'
                    },
                    random: {
                        title: 'Random Blood Sugar',
                        low: '< 3.9',
                        normal: '3.9-11.1',
                        high: '> 11.1',
                        description: 'Blood sugar measured regardless of meal timing'
                    }
                },
                measurementAdvice: 'It is recommended to measure fasting blood sugar after 8 hours of fasting, or postprandial blood sugar 2 hours after a meal. Avoid strenuous exercise before measurement and maintain normal routine.',
                suggestions: {
                    diet: 'Maintain a balanced diet, control carbohydrate intake',
                    exercise: 'Regular exercise, perform aerobic exercises at least 3-4 times per week',
                    lifestyle: 'Maintain good sleep habits, avoid staying up late',
                    monitoring: 'Regular blood sugar monitoring, seek medical attention promptly if abnormalities are found',
                    weight: 'Control weight, avoid obesity'
                }
            },
            bp: {
                title: 'Blood Pressure Indicators',
                indicators: {
                    systolic: 'Systolic',
                    diastolic: 'Diastolic',
                    heartRate: 'Heart Rate'
                },
                status: {
                    unknown: 'Unknown'
                },
                units: {
                    bpm: 'bpm'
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
                        low: '< 60 bpm',
                        normal: '60-100 bpm',
                        high: '> 100 bpm'
                    }
                },
                descriptions: {
                    systolic: 'Reflects the pressure on arterial walls during heart contraction',
                    diastolic: 'Reflects the pressure in arteries during heart relaxation',
                    heartRate: 'Reflects heart beating frequency, beats per minute'
                },
                measurementAdvice: 'It is recommended to take measurements after resting quietly for 5 minutes, maintain proper sitting posture during measurement, and avoid strenuous exercise or emotional excitement before measurement.',
                suggestions: {
                    sleep: 'Maintain regular sleep schedule, ensure 7-8 hours of adequate sleep daily',
                    exercise: 'Moderate exercise, recommended 3-4 times of aerobic exercise per week',
                    diet: 'Control diet, reduce intake of high-salt and high-fat foods'
                }
            },
            bf: {
                title: 'Blood Fat Indicators',
                indicators: {
                    cholesterol: 'Total Cholesterol',
                    hdl: 'HDL',
                    ldl: 'LDL',
                    trig: 'Triglycerides'
                },
                descriptions: {
                    cholesterol: 'Reflects the total amount of cholesterol in the blood',
                    hdl: 'High-density lipoprotein cholesterol, known as "good cholesterol"',
                    ldl: 'Low-density lipoprotein cholesterol, known as "bad cholesterol"',
                    trig: 'Reflects the fat content in the blood'
                },
                measurementAdvice: 'It is recommended to take the test after fasting for 8-12 hours, avoid strenuous exercise, maintain normal routine, and avoid alcohol the day before testing.',
                suggestions: {
                    diet: 'Maintain a balanced diet, control intake of high-fat foods',
                    exercise: 'Regular exercise, perform aerobic exercises at least 3-4 times per week',
                    lifestyle: 'Maintain good sleep habits, avoid staying up late',
                    checkup: 'Regular blood lipid checks, seek medical attention promptly if abnormalities are found'
                }
            },
            hemoglobin: {
                title: 'Hemoglobin Indicators',
                indicators: {
                    hb: 'Hemoglobin (Hb)',
                    hct: 'Hematocrit (Hct)'
                },
                measurementAdvice: 'It is recommended to take the test after fasting, avoid drinking a lot of water before the test. Avoid strenuous exercise 24 hours before the test. Inform the doctor if you have symptoms of anemia or recent blood loss.',
                suggestions: {
                    diet: 'Maintain a balanced diet, consume iron-rich foods such as lean meat, liver, and dark green vegetables.',
                    medications: 'Avoid long-term use of medications that may affect iron absorption, such as antacids.',
                    regularCheckups: 'Regularly check blood tests, especially if you have a family history of anemia.',
                    symptoms: 'Seek medical attention if you experience fatigue, dizziness, or shortness of breath.'
                },
                referenceData: {
                    male: {
                        hb: {
                            index: 'Hemoglobin (Male)',
                            description: 'Reflects the oxygen-carrying capacity of red blood cells, an important indicator of anemia and polycythemia.'
                        },
                        hct: {
                            index: 'Hematocrit (Male)',
                            description: 'Reflects the proportion of red blood cells in the total blood volume, assessed together with hemoglobin to evaluate anemia.'
                        }
                    },
                    female: {
                        hb: {
                            index: 'Hemoglobin (Female)',
                            description: 'Reflects the oxygen-carrying capacity of red blood cells, an important indicator of anemia and polycythemia.'
                        },
                        hct: {
                            index: 'Hematocrit (Female)',
                            description: 'Reflects the proportion of red blood cells in the total blood volume, assessed together with hemoglobin to evaluate anemia.'
                        }
                    }
                },
                chartData: {
                    hb: {
                        label: 'Hemoglobin'
                    },
                    hct: {
                        label: 'Hematocrit'
                    }
                }
            },
            idCard: 'ID Card',
            name: 'Name',
            phone: 'Phone',
            address: 'Address',
            birthday: 'Birthday',
            gender: 'Gender',
            search: 'Search',
            reset: 'Reset',
            add: 'Add',
            edit: 'Edit',
            delete: 'Delete',
            export: 'Export',
            operation: 'Operation',
            confirm: 'Confirm',
            cancel: 'Cancel',
            pleaseEnter: 'Please enter',
            pleaseSelect: 'Please select',
            addArchive: 'Add Archive',
            editArchive: 'Edit Archive',
            deleteConfirm: 'Are you sure to delete the archive with ID "{0}"?',
            addSuccess: 'Added successfully',
            editSuccess: 'Modified successfully',
            deleteSuccess: 'Deleted successfully',
            pleaseEnterPhone: 'Please enter the phone number',
            serialNumber: 'No.',
            pleaseEnterIdCard: 'Please enter ID Card',
            pleaseEnterName: 'Please enter Name',
            required: {
                address: 'Address is required',
                birthday: 'Birthday is required',
                gender: 'Gender is required',
                idCard: 'ID Card is required',
                name: 'Name is required',
                phone: 'Phone is required'
            }
        },
    health: {
        hypertension: 'hypertension',
        hyperlipidemia: 'hyperlipidemia',
        hyperglycemia: 'hyperglycemia',
    },
    index: {
        totalUsers: 'Total Users',
        newUsersToday: 'New Users Today',
        comparedToYesterday: 'Compared to Yesterday',
        totalCheckups: 'Total Checkups',
        todayCheckups: 'Today\'s Checkups',
        genderDistribution: 'Gender Distribution',
        ageDistribution: 'Age Distribution',
        checkupItemProportion: 'Checkup Item Proportion',
        oneMonth: '1 Month',
        threeMonths: '3 Months',
        halfYear: 'Half Year',
        highRiskCrowdStats: 'High-Risk Crowd Statistics',
        highRiskNote: 'Note: The criteria for hypertension, hyperlipidemia, and hyperglycemia are based on three consecutive tests showing indicators above the normal range.',
        indicator: 'Indicator',
        count: 'Count',
        proportionPercentage: 'Proportion (%)',
        bloodFat: 'Blood Fat',
        bloodOxygen: 'Blood Oxygen',
        bloodPressure: 'Blood Pressure',
        bodyTemperature: 'Body Temperature',
        urineRoutine: 'Urine Routine',
        vision: 'Vision',
        waistHipRatio: 'Waist-Hip Ratio',
        bodyComposition: 'Body Composition',
        hemoglobin: 'Hemoglobin',
        bloodSugar: 'Blood Sugar',
        uricAcid: 'Uric Acid',
        cholesterol: 'Cholesterol',
        ecg: 'ECG',
        scl90: 'SCL-90',
        tcmConstitution: 'TCM Constitution',
        peopleUnit: 'people',
        male: 'Male',
        female: 'Female',
        unknown: 'Unknown',
        noData: 'No Data',
        bloodFatLabel: 'Blood Fat:',
        bloodOxygenLabel: 'Blood Oxygen:',
        bloodPressureLabel: 'Blood Pressure:',
        bodyTemperatureLabel: 'Body Temperature:',
        urineRoutineLabel: 'Urine Routine:',
        visionLabel: 'Vision:',
        waistHipRatioLabel: 'Waist-Hip Ratio:',
        bodyCompositionLabel: 'Body Composition:',
        hemoglobinLabel: 'Hemoglobin:',
        bloodSugarLabel: 'Blood Sugar:',
        uricAcidLabel: 'Uric Acid:',
        cholesterolLabel: 'Cholesterol:',
        ecgLabel: 'ECG:',
        scl90Label: 'SCL-90:',
        tcmConstitutionLabel: 'TCM Constitution:'
    },
    checkups: {
        checkTypeLabel: 'Checkup Type',
        checkTypePlaceholder: 'Please select checkup type',
        deviceTypeLabel: 'Device Type',
        deviceTypePlaceholder: 'Please enter device type',
        deviceIdLabel: 'Device ID',
        deviceIdPlaceholder: 'Please enter device ID',
        isValidLabel: 'Is Valid',
        isValidPlaceholder: 'Validity',
        table: {
            serialNumber: 'No.',
            content: 'Checkup Content',
            checkupDate: 'Checkup Date'
        },
        form: {
            contentLabel: 'Checkup Content',
            contentPlaceholder: 'Please enter content',
            isValidPlaceholder: 'Please select if valid',
            checkupDateLabel: 'Checkup Date',
            checkupDatePlaceholder: 'Please select checkup date',
            confirm: 'Confirm'
        },
        rules: {
            checkTypeRequired: 'Checkup type cannot be empty',
            deviceTypeRequired: 'Device type cannot be empty',
            deviceIdRequired: 'Device ID cannot be empty',
            checkupDateRequired: 'Checkup date cannot be empty'
        },
        unknownCheckupType: 'Unknown checkup type',
        addTitle: 'Add Checkup Record',
        editTitle: 'Edit Checkup Record',
        deleteConfirm: 'Are you sure to delete the checkup record with ID "{0}"?'
    }
}