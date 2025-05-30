-- 用户档案表
drop table if exists t_archive;
CREATE TABLE t_archive
(
    id          BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
    address     VARCHAR(255) NOT NULL COMMENT '地址',
    birthday    DATE         NOT NULL COMMENT '生日',
    gender      INT          NOT NULL COMMENT '性别',
    id_card     VARCHAR(50)  NOT NULL UNIQUE COMMENT '身份证',
    macdz       VARCHAR(50) COMMENT '设备号',
    name        VARCHAR(100) NOT NULL COMMENT '姓名',
    dept_id     INT COMMENT '部门ID',
    user_id     INT COMMENT '用户ID',
    self_phone  VARCHAR(20)  NOT NULL UNIQUE COMMENT '手机号',
    create_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_user_archive (birthday, id_card)
) COMMENT '用户档案表';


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
    create_time  TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_archive_date (archive_id, checkup_date),
    FOREIGN KEY (archive_id) REFERENCES t_archive (id)
) COMMENT ='体检记录主表';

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
    record_id             BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
    checkup_id            BIGINT   NOT NULL COMMENT '体检记录ID',
    archive_id            BIGINT   NOT NULL COMMENT '档案ID',
    systolic_pressure     INT      NOT NULL COMMENT '收缩压',
    diastolic_pressure    INT      NOT NULL COMMENT '舒张压',
    heart_rate            INT      NOT NULL COMMENT '心率',
    ai_suggestion         TEXT COMMENT 'AI建议',
    ai_suggestion_time    DATETIME COMMENT 'AI建议时间',
    dept_id               INT COMMENT '部门ID',
    user_id               INT COMMENT '用户ID',
    reserved_1            VARCHAR(20) COMMENT '预留1',
    reserved_2            VARCHAR(50) COMMENT '预留2',
    measured_at           DATETIME NOT NULL COMMENT '测量时间',
    create_time           TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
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
    checkup_id         BIGINT      NOT NULL COMMENT '体检记录ID',
    archive_id         BIGINT      NOT NULL COMMENT '档案ID',
    ua                 DOUBLE NOT NULL COMMENT ' 尿酸',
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
) COMMENT ='尿酸表';

-- 胆固醇
drop table if exists t_cholesterol;
CREATE TABLE t_cholesterol
(
    record_id          BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
    checkup_id         BIGINT      NOT NULL COMMENT '体检记录ID',
    archive_id         INT         NOT NULL COMMENT '档案ID',
    cholesterol        DOUBLE NOT NULL COMMENT ' 胆固醇',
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
