-- 用户档案表
drop table if exists t_archive;
CREATE TABLE t_archive
(
    id          BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
    address     VARCHAR(255) DEFAULT '' COMMENT '地址',
    birthday    DATE         NOT NULL COMMENT '生日',
    gender      INT          NOT NULL COMMENT '性别',
    id_card     VARCHAR(50)  NOT NULL UNIQUE COMMENT '身份证',
    macdz       VARCHAR(50) COMMENT '设备号',
    name        VARCHAR(100) NOT NULL COMMENT '姓名',
    dept_id     INT COMMENT '部门ID',
    user_id     INT COMMENT '用户ID',
    self_phone  VARCHAR(20)  NOT NULL UNIQUE COMMENT '手机号',
    create_time TIMESTAMP    DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time TIMESTAMP    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_user_archive (birthday, id_card)
) COMMENT '用户档案表';

-- 用户基础档案
drop table if exists t_archive_basic;
CREATE TABLE t_archive_basic
(
    id            BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
    archive_id    BIGINT NOT NULL UNIQUE COMMENT '档案ID',
    address       VARCHAR(255) COMMENT '详细地址',
    group_name    VARCHAR(100) COMMENT '人群分类',
    blood_type    VARCHAR(10) COMMENT '血型',
    rh_type       VARCHAR(20) COMMENT 'RH血型',
    height        VARCHAR(10) COMMENT '身高',
    weight        VARCHAR(10) COMMENT '体重',
    waist         VARCHAR(10) COMMENT '腰围',
    job           VARCHAR(100) COMMENT '职业',
    education     VARCHAR(100) COMMENT '教育程度',
    disease_types JSON COMMENT '疾病类型',
    habits        JSON COMMENT '生活习惯',
    health_needs  JSON COMMENT '健康需求',
    tags          JSON COMMENT '个人标签',
    create_time   TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    FOREIGN KEY (archive_id) REFERENCES t_archive (id)
) COMMENT '用户基础档案表';

-- 用户基础档案详情表
drop table if exists t_archive_basic_detail;
CREATE TABLE t_archive_basic_detail
(
    id                        BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
    archive_id                BIGINT NOT NULL UNIQUE COMMENT '档案ID',
    symptoms                  JSON COMMENT '健康状况',
    medication_history        JSON COMMENT '用药史',
    drug_allergy              JSON COMMENT '药物过敏史',
    item_allergy              JSON COMMENT '物品过敏史',
    exposure                  JSON COMMENT '暴露史',
    genetic_history           JSON COMMENT '遗传史',
    diseases_list             JSON COMMENT '疾病史',
    surgeries_list            JSON COMMENT '手术史',
    father_diseases_list      JSON COMMENT '父级疾病史',
    mather_diseases_list      JSON COMMENT '母级疾病史',
    brothers_and_sisters_list JSON COMMENT '兄弟姐妹史',
    children_list             JSON COMMENT '子女史',
    sport_frequency           VARCHAR(50) COMMENT '运动频率',
    sport_time_per_session    VARCHAR(50) COMMENT '运动时长',
    sport_type                VARCHAR(50) COMMENT '运动类型',
    drinking_frequency        VARCHAR(50) COMMENT '饮酒频率',
    drinking_age              VARCHAR(10) COMMENT '饮酒年龄',
    smoking_frequency         VARCHAR(50) COMMENT '吸烟频率',
    smoking_age               VARCHAR(10) COMMENT '吸烟年龄',
    smoking_passive           VARCHAR(10) COMMENT '被动吸烟频率',
    eating_habit              JSON COMMENT '饮食习惯',
    create_time               TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time               TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    FOREIGN KEY (archive_id) REFERENCES t_archive (id)
) COMMENT '用户基础档案详情表';

-- 疾病历史表
drop table if exists t_disease_history;
CREATE TABLE t_disease_history
(
    id           BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
    archive_id   BIGINT       NOT NULL COMMENT '档案ID',
    disease_name VARCHAR(255) NOT NULL COMMENT '疾病名称',
    disease_time DATE         NOT NULL COMMENT '疾病时间',
    doctor_org   VARCHAR(255) NOT NULL COMMENT '就医机构',
    disease_type TINYINT      NOT NULL COMMENT '疾病类型',
    disease_desc VARCHAR(255) COMMENT '疾病描述',
    create_time  TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    FOREIGN KEY (archive_id) REFERENCES t_archive (id)
) COMMENT '疾病历史表';

-- 设备管理表
drop table if exists t_device;
CREATE TABLE t_device
(
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
    device_id           VARCHAR(100) NOT NULL COMMENT '设备编号',
    status              TINYINT   DEFAULT 0 COMMENT '状态 0正常 1停用',
    wearable_flag       TINYINT   DEFAULT 0 COMMENT '是否穿戴类设备 0否 1是',
    device_type         TINYINT   DEFAULT 0 COMMENT '设备类型',
    device_factory_name VARCHAR(255) COMMENT '设备厂商名称',
    device_model_name   VARCHAR(255) COMMENT '设备型号名称',
    production_time     TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '出厂时间',
    forward_flag        TINYINT   DEFAULT 0 COMMENT '转发标识 0不转发 1转发',
    forward_url         VARCHAR(255) COMMENT '转发地址',
    remark              TEXT COMMENT '备注',
    dept_id             INT COMMENT '部门ID',
    user_id             INT COMMENT '用户ID',
    create_time         TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time         TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
) COMMENT '设备管理表';

-- 设备管理表新增字段
# ALTER TABLE t_device
#     ADD wearable_flag       TINYINT   DEFAULT 0 COMMENT '是否穿戴类设备 0否 1是',
#     ADD COLUMN device_type         TINYINT   DEFAULT 0 COMMENT '设备类型',
#     ADD COLUMN device_factory_name VARCHAR(255) COMMENT '设备厂商名称',
#     ADD COLUMN device_model_name   VARCHAR(255) COMMENT '设备型号名称',
#     ADD COLUMN production_time     TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '出厂时间',
#     ADD COLUMN forward_flag        TINYINT   DEFAULT 0 COMMENT '转发标识 0不转发 1转发',
#     ADD COLUMN forward_url         VARCHAR(255) COMMENT '转发地址';


-- 记录主表
drop table if exists t_medical_checkups;
CREATE TABLE t_medical_checkups
(
    checkup_id   BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
    content      TEXT COMMENT '体检主要内容',
    check_type   VARCHAR(20) NOT NULL COMMENT '类体检型',
    device_type  VARCHAR(20) NOT NULL COMMENT '设备类型',
    device_id    VARCHAR(50) NOT NULL COMMENT '设备号',
    is_valid     TINYINT   DEFAULT 0 COMMENT '是否有效',
    archive_id   BIGINT COMMENT '档案ID',
    dept_id      INT COMMENT '部门ID',
    user_id      INT COMMENT '用户ID',
    checkup_date DATETIME    NOT NULL COMMENT '体检日期',
    checkup_day  DATE GENERATED ALWAYS AS (DATE(checkup_date)) STORED COMMENT '体检日期（仅日期部分）',
    create_time  TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_archive_date (archive_id, checkup_date),
    INDEX idx_type_date (check_type, checkup_date),
    INDEX idx_dept_day (dept_id, checkup_day),
    INDEX idx_user_day (user_id, checkup_day),

    FOREIGN KEY (archive_id) REFERENCES t_archive (id)
) COMMENT ='体检记录主表';

# ALTER TABLE t_medical_checkups
#     ADD checkup_day DATE GENERATED ALWAYS AS (DATE(checkup_date)) STORED;
# CREATE INDEX idx_dept_day ON t_medical_checkups(dept_id, checkup_day);
# CREATE INDEX idx_user_day ON t_medical_checkups(user_id, checkup_day);

-- 血脂表
drop table if exists t_bf;
CREATE TABLE t_bf
(
    record_id          BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
    checkup_id         BIGINT   NOT NULL COMMENT '体检记录ID',
    archive_id         BIGINT   NOT NULL COMMENT '档案ID',
    cholesterol        DOUBLE   NOT NULL COMMENT '胆固醇',
    hdl                DOUBLE   NOT NULL COMMENT 'HDL',
    ldl                DOUBLE   NOT NULL COMMENT 'LDL',
    trig               DOUBLE   NOT NULL COMMENT '甘油三酯',
    ai_suggestion      TEXT COMMENT 'AI建议',
    ai_suggestion_time DATETIME COMMENT 'AI建议时间',
    dept_id            INT COMMENT '部门ID',
    user_id            INT COMMENT '用户ID',
    reserved_1         VARCHAR(20) COMMENT '预留1',
    reserved_2         VARCHAR(50) COMMENT '预留2',
    measured_at        DATETIME NOT NULL COMMENT '测量时间',
    create_time        TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_user_measure (archive_id, measured_at),
    FOREIGN KEY (checkup_id) REFERENCES t_medical_checkups (checkup_id) -- 添加外键关联到t_record表
) COMMENT '血脂表';


-- 血氧表
drop table if exists t_bo;
CREATE TABLE t_bo
(
    record_id               BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
    checkup_id              BIGINT   NOT NULL COMMENT '体检记录ID',
    archive_id              BIGINT   NOT NULL COMMENT '档案ID',
    blood_oxygen_saturation INT      NOT NULL COMMENT '血氧浓度',
    heart_rate              INT      NOT NULL COMMENT '心率',
    ai_suggestion           TEXT COMMENT 'AI建议',
    ai_suggestion_time      DATETIME COMMENT 'AI建议时间',
    dept_id                 INT COMMENT '部门ID',
    user_id                 INT COMMENT '用户ID',
    reserved_1              VARCHAR(20) COMMENT '预留1',
    reserved_2              VARCHAR(50) COMMENT '预留2',
    measured_at             DATETIME NOT NULL COMMENT '测量时间',
    create_time             TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_user_measure (archive_id, measured_at),
    FOREIGN KEY (checkup_id) REFERENCES t_medical_checkups (checkup_id) -- 添加外键关联到t_record表
) COMMENT ='血氧表';

-- 血压表
drop table if exists t_bp;
CREATE TABLE t_bp
(
    record_id          BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
    checkup_id         BIGINT   NOT NULL COMMENT '体检记录ID',
    archive_id         BIGINT   NOT NULL COMMENT '档案ID',
    systolic_pressure  INT      NOT NULL COMMENT '收缩压',
    diastolic_pressure INT      NOT NULL COMMENT '舒张压',
    heart_rate         INT      NOT NULL COMMENT '心率',
    ai_suggestion      TEXT COMMENT 'AI建议',
    ai_suggestion_time DATETIME COMMENT 'AI建议时间',
    dept_id            INT COMMENT '部门ID',
    user_id            INT COMMENT '用户ID',
    reserved_1         VARCHAR(20) COMMENT '预留1',
    reserved_2         VARCHAR(50) COMMENT '预留2',
    measured_at        DATETIME NOT NULL COMMENT '测量时间',
    create_time        TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_user_measure (archive_id, measured_at),
    FOREIGN KEY (checkup_id) REFERENCES t_medical_checkups (checkup_id) -- 添加外键关联到t_record表
) COMMENT ='血压表';

-- 体温表
drop table if exists t_temperature;
CREATE TABLE t_temperature
(
    record_id          BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
    checkup_id         BIGINT   NOT NULL COMMENT '体检记录ID',
    archive_id         BIGINT   NOT NULL COMMENT '档案ID',
    temperature        FLOAT    NOT NULL COMMENT '体温',
    ai_suggestion      TEXT COMMENT 'AI建议',
    ai_suggestion_time DATETIME COMMENT 'AI建议时间',
    dept_id            INT COMMENT '部门ID',
    user_id            INT COMMENT '用户ID',
    reserved_1         VARCHAR(20) COMMENT '预留1',
    reserved_2         VARCHAR(50) COMMENT '预留2',
    measured_at        DATETIME NOT NULL COMMENT '测量时间',
    create_time        TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_user_measure (archive_id, measured_at),
    FOREIGN KEY (checkup_id) REFERENCES t_medical_checkups (checkup_id) -- 添加外键关联到t_record表
) COMMENT ='体温表';

-- 尿常规表
drop table if exists t_ue;
CREATE TABLE t_ue
(
    record_id          BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
    checkup_id         BIGINT   NOT NULL COMMENT '体检记录ID',
    archive_id         BIGINT   NOT NULL COMMENT '档案ID',
    bil                VARCHAR(20) COMMENT '胆红素',
    bld                VARCHAR(20) COMMENT '尿潜血',
    glu                VARCHAR(20) COMMENT '葡萄糖',
    ket                VARCHAR(20) COMMENT '尿酮体',
    leu                VARCHAR(20) COMMENT '白细胞',
    nit                VARCHAR(20) COMMENT '亚硝酸盐',
    ph                 VARCHAR(20) COMMENT 'PH',
    pro                VARCHAR(20) COMMENT '尿蛋白',
    sg                 VARCHAR(20) COMMENT '比重',
    uro                VARCHAR(20) COMMENT '尿胆原',
    vc                 VARCHAR(20) COMMENT '维生素 C',
    ai_suggestion      TEXT COMMENT 'AI建议',
    ai_suggestion_time DATETIME COMMENT 'AI建议时间',
    dept_id            INT COMMENT '部门ID',
    user_id            INT COMMENT '用户ID',
    reserved_1         VARCHAR(20) COMMENT '预留1',
    reserved_2         VARCHAR(50) COMMENT '预留2',
    measured_at        DATETIME NOT NULL COMMENT '测量时间',
    create_time        TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_user_measure (archive_id, measured_at),
    FOREIGN KEY (checkup_id) REFERENCES t_medical_checkups (checkup_id) -- 添加外键关联到t_record表
) COMMENT ='尿常规表';

# 胆红素bil	String	阴性(-)
# 尿潜血bld	String	阴性(-)
# 葡萄糖glu	String	阴性(-)
# 尿酮体ket	String	阳性(+)
# 白细胞leu	String	阴性(-)
# 亚硝酸盐nit	String	阳性(+)
# 蛋白质pro	String	阴性(-)
# 比重sg	String	1.030
# 尿胆原uro	String	3.2/16(-)
# vc	String	阴性(-)


-- 视力表
drop table if exists t_vision;
CREATE TABLE t_vision
(
    record_id          BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
    checkup_id         BIGINT   NOT NULL COMMENT '体检记录ID',
    archive_id         BIGINT   NOT NULL COMMENT '档案ID',
    eleft              VARCHAR(10) COMMENT '左眼视力',
    eright             VARCHAR(10) COMMENT '右眼视力',
    qjs_left           VARCHAR(10) COMMENT '左眼球镜 S',
    qjs_right          VARCHAR(10) COMMENT '右眼球镜 S',
    zda_left           VARCHAR(10) COMMENT '左眼轴度 A',
    zda_right          VARCHAR(10) COMMENT '右眼轴度 A',
    zjc_left           VARCHAR(10) COMMENT '左眼柱镜 C',
    zjc_right          VARCHAR(10) COMMENT '右眼柱镜 C',
    ai_suggestion      TEXT COMMENT 'AI建议',
    ai_suggestion_time DATETIME COMMENT 'AI建议时间',
    dept_id            INT COMMENT '部门ID',
    user_id            INT COMMENT '用户ID',
    reserved_1         VARCHAR(20) COMMENT '预留1',
    reserved_2         VARCHAR(50) COMMENT '预留2',
    measured_at        DATETIME NOT NULL COMMENT '测量时间',
    create_time        TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_user_measure (archive_id, measured_at),
    FOREIGN KEY (checkup_id) REFERENCES t_medical_checkups (checkup_id) -- 添加外键关联到t_record表
) COMMENT ='视力表';

-- 腰臀比表
drop table if exists t_waist_hip_rate;
CREATE TABLE t_waist_hip_rate
(
    record_id          BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
    checkup_id         BIGINT      NOT NULL COMMENT '体检记录ID',
    archive_id         BIGINT      NOT NULL COMMENT '档案ID',
    waist_line         VARCHAR(20) NOT NULL COMMENT '腰围',
    hip_line           VARCHAR(20) NOT NULL COMMENT '臀围',
    ratio              VARCHAR(20) NOT NULL COMMENT '腰臀比',
    ai_suggestion      TEXT COMMENT 'AI建议',
    ai_suggestion_time DATETIME COMMENT 'AI建议时间',
    dept_id            INT COMMENT '部门ID',
    user_id            INT COMMENT '用户ID',
    reserved_1         VARCHAR(20) COMMENT '预留1',
    reserved_2         VARCHAR(50) COMMENT '预留2',
    measured_at        DATETIME    NOT NULL COMMENT '测量时间',
    create_time        TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_user_measure (archive_id, measured_at),
    FOREIGN KEY (checkup_id) REFERENCES t_medical_checkups (checkup_id) -- 添加外键关联到t_record表
) COMMENT ='腰臀比表';

-- 人体成分表
drop table if exists t_rtcf;
CREATE TABLE t_rtcf
(
    record_id          BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
    checkup_id         BIGINT NOT NULL COMMENT '体检记录ID',
    archive_id         BIGINT NOT NULL COMMENT '档案ID',
    height             DOUBLE COMMENT '身高',
    bmi                DOUBLE COMMENT 'BMI',
    bmr                DOUBLE COMMENT '基础代谢率',
    body_fat           DOUBLE COMMENT '总体脂肪百分比',
    bodyfat_left_arm   DOUBLE COMMENT '左臂脂肪指数',
    bodyfat_left_leg   DOUBLE COMMENT '左腿脂肪指数',
    bodyfat_right_arm  DOUBLE COMMENT '右臂脂肪指数',
    bodyfat_right_leg  DOUBLE COMMENT '右腿脂肪指数',
    bodyfat_trunk      DOUBLE COMMENT '躯干脂肪指数',
    bone               DOUBLE COMMENT '骨量',
    lbm                DOUBLE COMMENT '瘦体重',
    muscle             DOUBLE COMMENT '肌肉量',
    muscleRate         DOUBLE COMMENT '肌肉率',
    protein            DOUBLE COMMENT '蛋白质含量',
    subfat             DOUBLE COMMENT '皮下脂肪',
    visfat             DOUBLE COMMENT '内脏脂肪等级',
    water              DOUBLE COMMENT '体内水分含量',
    weight             DOUBLE COMMENT '体重',
    sinew              DOUBLE COMMENT '肌肉质量',
    sinew_left_arm     DOUBLE COMMENT '左臂肌肉重量指数',
    sinew_left_leg     DOUBLE COMMENT '左腿肌肉重量指数',
    sinew_right_arm    DOUBLE COMMENT '右臂肌肉重量指数',
    sinew_right_leg    DOUBLE COMMENT '右腿肌肉重量指数',
    sinew_trunk        DOUBLE COMMENT '躯干肌肉重量指数',
    score              DOUBLE COMMENT '健康评分',
    ai_suggestion      TEXT COMMENT 'AI建议',
    ai_suggestion_time DATETIME COMMENT 'AI建议时间',
    dept_id            INT COMMENT '部门ID',
    user_id            INT COMMENT '用户ID',
    reserved_1         VARCHAR(20) COMMENT '预留1',
    reserved_2         VARCHAR(50) COMMENT '预留2',
    measured_at        DATE   NOT NULL COMMENT '测量时间',
    create_time        TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_user_measure (archive_id, measured_at),
    FOREIGN KEY (checkup_id) REFERENCES t_medical_checkups (checkup_id) -- 添加外键关联到t_record表
) COMMENT ='人体成分表';

-- 血红蛋白
drop table if exists t_hemoglobin;
CREATE TABLE t_hemoglobin
(
    record_id          BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
    checkup_id         BIGINT   NOT NULL COMMENT '体检记录ID',
    archive_id         BIGINT   NOT NULL COMMENT '档案ID',
    hb                 DOUBLE   NOT NULL COMMENT '血红蛋白',
    hct                DOUBLE   NOT NULL COMMENT '红细胞比容',
    ai_suggestion      TEXT COMMENT 'AI建议',
    ai_suggestion_time DATETIME COMMENT 'AI建议时间',
    dept_id            INT COMMENT '部门ID',
    user_id            INT COMMENT '用户ID',
    reserved_1         VARCHAR(20) COMMENT '预留1',
    reserved_2         VARCHAR(50) COMMENT '预留2',
    measured_at        DATETIME NOT NULL COMMENT '测量时间',
    create_time        TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_user_measure (archive_id, measured_at),
    FOREIGN KEY (checkup_id) REFERENCES t_medical_checkups (checkup_id) -- 添加外键关联到t_record表
) COMMENT ='血红蛋白表';

-- 血糖
drop table if exists t_bs;
CREATE TABLE t_bs
(
    record_id          BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
    checkup_id         BIGINT   NOT NULL COMMENT '体检记录ID',
    archive_id         BIGINT   NOT NULL COMMENT '档案ID',
    bs                 DOUBLE   NOT NULL COMMENT '血糖',
    ai_suggestion      TEXT COMMENT 'AI建议',
    ai_suggestion_time DATETIME COMMENT 'AI建议时间',
    dept_id            INT COMMENT '部门ID',
    user_id            INT COMMENT '用户ID',
    reserved_1         VARCHAR(20) COMMENT '预留1',
    reserved_2         VARCHAR(50) COMMENT '预留2',
    measured_at        DATETIME NOT NULL COMMENT '测量时间',
    create_time        TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_user_measure (archive_id, measured_at),
    FOREIGN KEY (checkup_id) REFERENCES t_medical_checkups (checkup_id) -- 添加外键关联到t_record表
) COMMENT ='血糖表';


-- 尿酸
drop table if exists t_ua;
CREATE TABLE t_ua
(
    record_id          BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
    checkup_id         BIGINT   NOT NULL COMMENT '体检记录ID',
    archive_id         BIGINT   NOT NULL COMMENT '档案ID',
    ua                 DOUBLE   NOT NULL COMMENT ' 尿酸',
    ai_suggestion      TEXT COMMENT 'AI建议',
    ai_suggestion_time DATETIME COMMENT 'AI建议时间',
    dept_id            INT COMMENT '部门ID',
    user_id            INT COMMENT '用户ID',
    reserved_1         VARCHAR(20) COMMENT '预留1',
    reserved_2         VARCHAR(50) COMMENT '预留2',
    measured_at        DATETIME NOT NULL COMMENT '测量时间',
    create_time        TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_user_measure (archive_id, measured_at),
    FOREIGN KEY (checkup_id) REFERENCES t_medical_checkups (checkup_id) -- 添加外键关联到t_record表
) COMMENT ='尿酸表';

-- 胆固醇
drop table if exists t_cholesterol;
CREATE TABLE t_cholesterol
(
    record_id          BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
    checkup_id         BIGINT   NOT NULL COMMENT '体检记录ID',
    archive_id         INT      NOT NULL COMMENT '档案ID',
    cholesterol        DOUBLE   NOT NULL COMMENT ' 胆固醇',
    ai_suggestion      TEXT COMMENT 'AI建议',
    ai_suggestion_time DATETIME COMMENT 'AI建议时间',
    dept_id            INT COMMENT '部门ID',
    user_id            INT COMMENT '用户ID',
    reserved_1         VARCHAR(20) COMMENT '预留1',
    reserved_2         VARCHAR(50) COMMENT '预留2',
    measured_at        DATETIME NOT NULL COMMENT '测量时间',
    create_time        TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_user_measure (archive_id, measured_at),
    FOREIGN KEY (checkup_id) REFERENCES t_medical_checkups (checkup_id) -- 添加外键关联到t_record表
) COMMENT ='胆固醇表';

-- 心电图
drop table if exists t_ecg;
CREATE TABLE t_ecg
(
    record_id          BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
    checkup_id         BIGINT   NOT NULL COMMENT '体检记录ID',
    archive_id         BIGINT   NOT NULL COMMENT '档案ID',
    HR                 INT COMMENT '心率 (HR)',
    PR                 INT COMMENT 'PR 间期',
    QRS                INT COMMENT 'QRS 间期',
    QT                 INT COMMENT 'QT 间期',
    QTc                INT COMMENT '校正后的 QT 间期',
    Pd                 INT COMMENT 'P 波持续时间',
    RV5                INT COMMENT 'RV5 导联电压',
    RV6                INT COMMENT 'RV6 导联电压',
    SV1                INT COMMENT 'SV1 导联电压',
    SV2                INT COMMENT 'SV2 导联电压',
    PAxis              INT COMMENT 'P 波轴',
    QRSAxis            INT COMMENT 'QRS 波轴',
    TAxis              INT COMMENT 'T 波轴',
    RESULT             VARCHAR(255) COMMENT '心电图结果描述',
    filePath           VARCHAR(255) COMMENT '心电图文件路径',
    ai_suggestion      TEXT COMMENT 'AI建议',
    ai_suggestion_time DATETIME COMMENT 'AI建议时间',
    dept_id            INT COMMENT '部门ID',
    user_id            INT COMMENT '用户ID',
    reserved_1         VARCHAR(20) COMMENT '预留1',
    reserved_2         VARCHAR(50) COMMENT '预留2',
    measured_at        DATETIME NOT NULL COMMENT '测量时间',
    create_time        TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_user_measure (archive_id, measured_at),
    FOREIGN KEY (checkup_id) REFERENCES t_medical_checkups (checkup_id)
) COMMENT '心电图表';

-- SCL90
drop table if exists t_scl90;
CREATE TABLE t_scl90
(
    record_id                                BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
    checkup_id                               BIGINT   NOT NULL COMMENT '体检记录ID',
    archive_id                               BIGINT   NOT NULL COMMENT '档案ID',
    total_score                              INT COMMENT '总分',
    total_avg                                DOUBLE COMMENT '总平均分',
    positive_count                           INT COMMENT '阳性项目数',
    positive_avg                             DOUBLE COMMENT '阳性平均分',
    negative_count                           INT COMMENT '阴性项目数',
    result                                   VARCHAR(255) COMMENT '结果描述',
    somatization_original_score              DOUBLE COMMENT '躯体化原始得分',
    somatization_factor_score                DOUBLE COMMENT '躯体化得分因子',
    obsessive_compulsive_original_score      DOUBLE COMMENT '强迫症状原始得分',
    obsessive_compulsive_factor_score        DOUBLE COMMENT '强迫症状得分因子',
    interpersonal_sensitivity_original_score DOUBLE COMMENT '人际关系敏感原始得分',
    interpersonal_sensitivity_factor_score   DOUBLE COMMENT '人际关系敏感得分因子',
    depression_original_score                DOUBLE COMMENT '抑郁原始得分',
    depression_factor_score                  DOUBLE COMMENT '抑郁得分因子',
    anxiety_original_score                   DOUBLE COMMENT '焦虑化原始得分',
    anxiety_factor_score                     DOUBLE COMMENT '焦虑化得分因子',
    phobic_anxiety_original_score            DOUBLE COMMENT '恐怖化原始得分',
    phobic_anxiety_factor_score              DOUBLE COMMENT '恐怖化得分因子',
    paranoid_ideation_original_score         DOUBLE COMMENT '偏执化原始得分',
    paranoid_ideation_factor_score           DOUBLE COMMENT '偏执化得分因子',
    psychoticism_original_score              DOUBLE COMMENT '精神病性原始得分',
    psychoticism_factor_score                DOUBLE COMMENT '精神病性得分因子',
    hostility_original_score                 DOUBLE COMMENT '敌对原始得分',
    hostility_factor_score                   DOUBLE COMMENT '敌对得分因子',
    other_original_score                     DOUBLE COMMENT '其他原始得分',
    other_factor_score                       DOUBLE COMMENT '其他得分因子',
    ai_suggestion                            TEXT COMMENT 'AI建议',
    ai_suggestion_time                       DATETIME COMMENT 'AI建议时间',
    dept_id                                  INT COMMENT '部门ID',
    user_id                                  INT COMMENT '用户ID',
    reserved_1                               VARCHAR(20) COMMENT '预留1',
    reserved_2                               VARCHAR(50) COMMENT '预留2',
    measured_at                              DATETIME NOT NULL COMMENT '测量时间',
    create_time                              TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_user_measure (archive_id, measured_at),
    FOREIGN KEY (checkup_id) REFERENCES t_medical_checkups (checkup_id)
) COMMENT ='SCL90表';

-- 中医体质辨识
drop table if exists t_tcm_ci;
create table t_tcm_ci
(
    record_id          BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
    checkup_id         BIGINT   NOT NULL COMMENT '体检记录ID',
    archive_id         BIGINT   NOT NULL COMMENT '档案ID',
    result             VARCHAR(255) COMMENT '中医体质辨识结果',
    score              DOUBLE COMMENT '得分',
    ai_suggestion      TEXT COMMENT 'AI建议',
    ai_suggestion_time DATETIME COMMENT 'AI建议时间',
    dept_id            INT COMMENT '部门ID',
    user_id            INT COMMENT '用户ID',
    reserved_1         VARCHAR(20) COMMENT '预留1',
    reserved_2         VARCHAR(50) COMMENT '预留2',
    measured_at        DATETIME NOT NULL COMMENT '测量时间',
    create_time        TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_user_measure (archive_id, measured_at),
    FOREIGN KEY (checkup_id) REFERENCES t_medical_checkups (checkup_id)
) COMMENT '中医体质辨识';

-- AI 望颜观舌
drop table if exists t_media_diagnosis;
create table t_media_diagnosis
(
    record_id          BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
    checkup_id         BIGINT   NOT NULL COMMENT '体检记录ID',
    archive_id         BIGINT   NOT NULL COMMENT '档案ID',
    symptom_survey     json COMMENT '症状调查问卷',
    tongue_img_url     VARCHAR(255) COMMENT '舌头图片URL',
    face_img_url       VARCHAR(255) COMMENT '脸部图片URL',
    ai_analysis        TEXT COMMENT 'AI分析结果',
    ai_suggestion      TEXT COMMENT 'AI建议',
    ai_suggestion_time DATETIME COMMENT 'AI建议时间',
    dept_id            INT COMMENT '部门ID',
    user_id            INT COMMENT '用户ID',
    reserved_1         VARCHAR(20) COMMENT '预留1',
    reserved_2         VARCHAR(50) COMMENT '预留2',
    measured_at        DATETIME NOT NULL COMMENT '测量时间',
    create_time        TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_user_measure (archive_id, measured_at),
    FOREIGN KEY (checkup_id) REFERENCES t_medical_checkups (checkup_id)
) COMMENT 'AI 望颜观舌';


-- 健康状态标签 @formatter:off
insert into sys_dict_data values(30, 0, '高血压风险', '0', 'sys_health_status', '', 'primary', 'N', '0', 'admin', sysdate(), '', null, '用户有高血压的风险');
insert into sys_dict_data values(31, 1, '尿酸偏高', '1', 'sys_health_status', '', 'warning', 'N', '0', 'admin', sysdate(), '', null, '用户尿酸水平偏高');
insert into sys_dict_data values(32, 2, '心率正常', '2', 'sys_health_status', '', 'success', 'N', '0', 'admin', sysdate(), '', null, '用户心率处于正常范围');
insert into sys_dict_data values(33, 3, '高血脂风险', '3', 'sys_health_status', '', 'danger', 'N', '0', 'admin', sysdate(), '', null, '用户有高血脂的风险');
insert into sys_dict_data values(34, 4, '糖尿病风险', '4', 'sys_health_status', '', 'danger', 'N', '0', 'admin', sysdate(), '', null, '用户有糖尿病的风险');
insert into sys_dict_data values(35, 5, '肥胖', '5', 'sys_health_status', '', 'warning', 'N', '0', 'admin', sysdate(), '', null, '用户体重超标');
insert into sys_dict_data values(36, 6, '贫血', '6', 'sys_health_status', '', 'danger', 'N', '0', 'admin', sysdate(), '', null, '用户存在贫血情况');
insert into sys_dict_data values(37, 7, '高胆固醇', '7', 'sys_health_status', '', 'warning', 'N', '0', 'admin', sysdate(), '', null, '用户胆固醇水平偏高');
insert into sys_dict_data values(38, 8, '低血压', '8', 'sys_health_status', '', 'warning', 'N', '0', 'admin', sysdate(), '', null, '用户血压偏低');
insert into sys_dict_data values(39, 9, '正常', '9', 'sys_health_status', '', 'success', 'N', '0', 'admin', sysdate(), '', null, '用户健康状况良好');
insert into sys_dict_data values(40, 10, '高血糖', '10', 'sys_health_status', '', 'danger', 'N', '0', 'admin', sysdate(), '', null, '用户血糖水平偏高');
insert into sys_dict_data values(41, 11, '血脂正常', '11', 'sys_health_status', '', 'success', 'N', '0', 'admin', sysdate(), '', null, '用户血脂水平正常');
insert into sys_dict_data values(42, 12, '尿酸正常', '12', 'sys_health_status', '', 'success', 'N', '0', 'admin', sysdate(), '', null, '用户尿酸水平正常');
insert into sys_dict_data values(43, 13, '心率偏高', '13', 'sys_health_status', '', 'warning', 'N', '0', 'admin', sysdate(), '', null, '用户心率偏高');
insert into sys_dict_data values(44, 14, '心率偏低', '14', 'sys_health_status', '', 'warning', 'N', '0', 'admin', sysdate(), '', null, '用户心率偏低');
-- 健康标签

-- 数据状态 @formatter:off
insert into sys_dict_data values(50, 0, '有效', '0', 'sys_data_status', '', 'success', 'N', '0', 'admin', sysdate(), '', null, '有效状态');
insert into sys_dict_data values(51, 1, '无效', '1', 'sys_data_status', '', 'warning', 'N', '0', 'admin', sysdate(), '', null, '无效状态');
-- 数据状态

-- 体检类型 @formatter:off
insert into sys_dict_data values(60, 0, '血脂', 'BF', 'sys_health_check_type', '', 'success', 'N', '0', 'admin', sysdate(), '', null, '血压');
insert into sys_dict_data values(61, 1, '血氧', 'BO', 'sys_health_check_type', '', 'success', 'N', '0', 'admin', sysdate(), '', null, '血糖');
insert into sys_dict_data values(63, 2, '血压', 'BP', 'sys_health_check_type', '', 'success', 'N', '0', 'admin', sysdate(), '', null, '心率');
insert into sys_dict_data values(64, 3, '体温', 'AH', 'sys_health_check_type', '', 'success', 'N', '0', 'admin', sysdate(), '', null, '体温');
insert into sys_dict_data values(65, 4, '尿常规', 'UE', 'sys_health_check_type', '', 'success', 'N', '0', 'admin', sysdate(), '', null, '尿常规');
insert into sys_dict_data values(66, 5, '视力', 'VISION', 'sys_health_check_type', '', 'success', 'N', '0', 'admin', sysdate(), '', null, '视力');
insert into sys_dict_data values(67, 6, '腰臀比', 'WAIST', 'sys_health_check_type', '', 'success', 'N', '0', 'admin', sysdate(), '', null, '腰臀比');
insert into sys_dict_data values(70, 7, '人体成分', 'RTCF', 'sys_health_check_type', '', 'success', 'N', '0', 'admin', sysdate(), '', null, '人体成分');
insert into sys_dict_data values(72, 8, '血红蛋白', 'XHDB', 'sys_health_check_type', '', 'success', 'N', '0', 'admin', sysdate(), '', null, '血红蛋白');
insert into sys_dict_data values(73, 9, '血糖', 'BG', 'sys_health_check_type', '', 'success', 'N', '0', 'admin', sysdate(), '', null, '血糖');
insert into sys_dict_data values(74, 10, '尿酸', 'UA', 'sys_health_check_type', '', 'success', 'N', '0', 'admin', sysdate(), '', null, '尿酸');
insert into sys_dict_data values(75, 11, '胆固醇', 'CHO', 'sys_health_check_type', '', 'success', 'N', '0', 'admin', sysdate(), '', null, '胆固醇');
insert into sys_dict_data values(76, 12, '心电图', 'ECG', 'sys_health_check_type', '', 'success', 'N', '0', 'admin', sysdate(), '', null, '心电图');
insert into sys_dict_data values(77, 13, 'Scl90', 'SCL90', 'sys_health_check_type', '', 'success', 'N', '0', 'admin', sysdate(), '', null, 'Scl90');
insert into sys_dict_data values(78, 14, '中医体质辨识', 'ZYTZBS', 'sys_health_check_type', '', 'success', 'N', '0', 'admin', sysdate(), '', null, '中医体质辨识');
insert into sys_dict_data values(79, 15, 'AI望颜观舌', 'DIAGNOSIS', 'sys_health_check_type', '', 'success', 'N', '0', 'admin', sysdate(), '', null, 'AI望颜观舌');
-- 体检类型

-- 健康标签 @formatter:off
insert into sys_dict_data values(90, 0, '高血压', '0', 'sys_health_tag', '', 'success', 'N', '0', 'admin', sysdate(), '', null, '');
insert into sys_dict_data values(91, 0, '高血脂', '1', 'sys_health_tag', '', 'success', 'N', '0', 'admin', sysdate(), '', null, '');
insert into sys_dict_data values(92, 0, '高血糖', '2', 'sys_health_tag', '', 'success', 'N', '0', 'admin', sysdate(), '', null, '');
insert into sys_dict_data values(93, 0, '语言补偿', '3', 'sys_health_tag', '', 'success', 'N', '0', 'admin', sysdate(), '', null, '');
insert into sys_dict_data values(94, 0, '卧床', '4', 'sys_health_tag', '', 'success', 'N', '0', 'admin', sysdate(), '', null, '');
insert into sys_dict_data values(95, 0, '半身不遂', '5', 'sys_health_tag', '', 'success', 'N', '0', 'admin', sysdate(), '', null, '');
insert into sys_dict_data values(96, 0, '精神疾病', '6', 'sys_health_tag', '', 'success', 'N', '0', 'admin', sysdate(), '', null, '');
insert into sys_dict_data values(97, 0, '行动不便', '7', 'sys_health_tag', '', 'success', 'N', '0', 'admin', sysdate(), '', null, '');
insert into sys_dict_data values(98, 0, '高尿酸', '8', 'sys_health_tag', '', 'success', 'N', '0', 'admin', sysdate(), '', null, '');
insert into sys_dict_data values(99, 0, '其他', '9', 'sys_health_tag', '', 'success', 'N', '0', 'admin', sysdate(), '', null, '');

-- 设备类型
insert into sys_dict_data values(120, 0, '便携式健康一体机', '0', 'sys_device_type', '', 'success', 'N', '0', 'admin', sysdate(), '', null, '');
insert into sys_dict_data values(121, 0, '分体式健康一体机', '1', 'sys_device_type', '', 'success', 'N', '0', 'admin', sysdate(), '', null, '');
insert into sys_dict_data values(122, 0, '健康小站', '2', 'sys_device_type', '', 'success', 'N', '0', 'admin', sysdate(), '', null, '');
insert into sys_dict_data values(123, 0, '健康小屋', '3', 'sys_device_type', '', 'success', 'N', '0', 'admin', sysdate(), '', null, '');
insert into sys_dict_data values(124, 0, '血压计', '4', 'sys_device_type', '', 'success', 'N', '0', 'admin', sysdate(), '', null, '');
insert into sys_dict_data values(125, 0, '血糖仪', '5', 'sys_device_type', '', 'success', 'N', '0', 'admin', sysdate(), '', null, '');
insert into sys_dict_data values(126, 0, '云手表', '6', 'sys_device_type', '', 'success', 'N', '0', 'admin', sysdate(), '', null, '');


insert into sys_dict_type values(11, '健康标签', 'sys_health_status',   '0', 'admin', sysdate(), '', null, '健康标签');
insert into sys_dict_type values(12, '记录状态', 'sys_data_status',   '0', 'admin', sysdate(), '', null, '记录状态');
insert into sys_dict_type values(13, '体检类型', 'sys_health_check_type',   '0', 'admin', sysdate(), '', null, '体检类型');
insert into sys_dict_type values(14, '个人标签', 'sys_health_tag',   '0', 'admin', sysdate(), '', null, '个人标签');
insert into sys_dict_type values(15, '设备类型', 'sys_device_type',   '0', 'admin', sysdate(), '', null, '设备类型');


# CheckupStatisticsMapper 的优化版本
# SELECT
#     COUNT(IF(check_type = 'BF', 1, NULL)) AS bf_count,
#     COUNT(IF(check_type = 'BO', 1, NULL)) AS bo_count,
#     COUNT(IF(check_type = 'BP', 1, NULL)) AS bp_count,
#     COUNT(IF(check_type = 'AH', 1, NULL)) AS ah_count,
#     COUNT(IF(check_type = 'UE', 1, NULL)) AS ue_count,
#     COUNT(IF(check_type = 'VISION', 1, NULL)) AS vision_count,
#     COUNT(IF(check_type = 'WAIST', 1, NULL )) AS waist_count,
#     COUNT(IF(check_type = 'RTCF', 1, NULL)) AS rtcf_count,
#     COUNT(IF(check_type = 'XHDB', 1, NULL)) AS xhdb_count,
#     COUNT(IF(check_type = 'BG', 1, NULL)) AS bg_count,
#     COUNT(IF(check_type = 'UA', 1, NULL)) AS ua_count,
#     COUNT(IF(check_type = 'CHO', 1, NULL)) AS cho_count,
#     COUNT(IF(check_type = 'ECG', 1, NULL)) AS ecg_count,
#     COUNT(IF(check_type = 'SCL90', 1, NULL)) AS scl90_count,
#     COUNT(IF(check_type = 'ZYTZBS', 1, NULL)) AS zytzbs_count,
#     COUNT(*) AS checkup_count
# FROM t_medical_checkups MedicalCheckups

# SELECT
#     IFNULL(SUM(CASE WHEN check_type = 'BF' THEN 1 ELSE 0 END), 0) AS bf_count,
#     IFNULL(SUM(CASE WHEN check_type = 'BO' THEN 1 ELSE 0 END), 0) AS bo_count,
#     IFNULL(SUM(CASE WHEN check_type = 'BP' THEN 1 ELSE 0 END), 0) AS bp_count,
#     IFNULL(SUM(CASE WHEN check_type = 'AH' THEN 1 ELSE 0 END), 0) AS ah_count,
#     IFNULL(SUM(CASE WHEN check_type = 'UE' THEN 1 ELSE 0 END), 0) AS ue_count,
#     IFNULL(SUM(CASE WHEN check_type = 'VISION' THEN 1 ELSE 0 END), 0) AS vision_count,
#     IFNULL(SUM(CASE WHEN check_type = 'WAIST' THEN 1 ELSE 0 END), 0) AS waist_count,
#     IFNULL(SUM(CASE WHEN check_type = 'RTCF' THEN 1 ELSE 0 END), 0) AS rtcf_count,
#     IFNULL(SUM(CASE WHEN check_type = 'XHDB' THEN 1 ELSE 0 END), 0) AS xhdb_count,
#     IFNULL(SUM(CASE WHEN check_type = 'BG' THEN 1 ELSE 0 END), 0) AS bg_count,
#     IFNULL(SUM(CASE WHEN check_type = 'UA' THEN 1 ELSE 0 END), 0) AS ua_count,
#     IFNULL(SUM(CASE WHEN check_type = 'CHO' THEN 1 ELSE 0 END), 0) AS cho_count,
#     IFNULL(SUM(CASE WHEN check_type = 'ECG' THEN 1 ELSE 0 END), 0) AS ecg_count,
#     IFNULL(SUM(CASE WHEN check_type = 'SCL90' THEN 1 ELSE 0 END), 0) AS scl90_count,
#     IFNULL(SUM(CASE WHEN check_type = 'ZYTZBS' THEN 1 ELSE 0 END), 0) AS zytzbs_count,
#             COUNT(*) AS checkup_count
# FROM t_medical_checkups MedicalCheckups