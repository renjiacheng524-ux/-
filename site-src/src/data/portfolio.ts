export interface PavilionItem {
  id: string;
  index: string;
  badge: string;
  title: string;
  subtitle: string;
  lead: string;
  body: string[];
  tags: string[];
  practice: string;
  featured?: boolean;
}

export interface SquadScenario {
  id: 'lab' | 'car' | 'auto';
  label: string;
  frontTitle: string;
  frontDesc: string;
  robotAction: 'Wave' | 'Walking' | 'ThumbsUp';
  steps: {
    role: string;
    detail: string;
  }[];
  outcome: {
    title: string;
    desc: string;
    tags: string[];
  };
}

export const PROFILE = {
  name: '任嘉诚',
  englishName: 'REN JIACHENG',
  handle: 'rjcdw666.is-a.dev',
  school: '石家庄铁道大学',
  major: '机械电子工程 · 大一',
  role: '石铁大 AI Lab 创始人兼社长',
  belief: '技术不仅是知识，更是创造价值的工具。',
  githubUrl: 'https://github.com/renjiacheng524-ux',
  repoUrl: 'https://github.com/renjiacheng524-ux/-',
  wechat: 'rjc20080525',
  phone: '13373339072',
  coordinates: '38.07°N 114.51°E · SHIJIAZHUANG',
};

export const TECH_STACK = [
  'SolidWorks',
  'STM32 / C',
  'ROS 2',
  'Siemens PLC',
  'OpenCV',
  'Python',
  'AI Agent',
  'LLM',
  '石铁大 AI Lab',
  'Three.js',
  'Spline 3D',
  'React Three Fiber',
];

export const MANIFESTO_SEGMENTS = [
  '在石家庄铁道大学机械电子工程的课堂里，我习惯先看清结构、尺寸与传动关系；',
  '而在代码世界里，我对大语言模型与 AI Agent 始终保持滚烫的好奇心。',
  '从 Python 编程到自动化工作流，我喜欢用清晰的工具链把复杂问题拆解得刚刚好。',
  '大一时我从零发起石铁大 AI Lab，与同学们在招新、分享和日常实践中把 AI 用在实处；',
  '再沿着视觉、STM32、ROS 2、PLC 与 SolidWorks 的台阶稳步向前，让算法真正触碰实体硬件。',
];

export const PAVILIONS: PavilionItem[] = [
  {
    id: 'agent',
    index: '01',
    badge: '核心主线',
    title: 'AI Agent 与多智能体协作',
    subtitle: '让大模型不止于单次问答，而是学会规划、分工、调用外部工具并一起交付完整成果。',
    lead: '把一个大目标拆成规划、执行与校验，让每个角色都清楚自己该做什么。',
    body: [
      '我在练习用大语言模型充当「规划大脑」：先把目标拆成可验证的小任务，再交给带工具的 Agent 依次执行，最后让校验角色检查结果是否真的满足要求。',
      '从石铁大 AI Lab 的招新策划，到社团每周的活动安排与内容生产，我都会把重复流程拆开，看看哪一段适合交给 AI，哪一段必须留给人来拍板。',
    ],
    tags: ['任务拆解', '工具调用', '协同闭环', '结果校验'],
    practice: '实践落点：用多智能体思路推演 AI Lab 招新与破冰流程，把宣传、报名汇总、现场演示与复盘串成一条可执行链路。',
    featured: true,
  },
  {
    id: 'mech',
    index: '02',
    badge: '本专业融合',
    title: '机械电子工程 × AI 融合',
    subtitle: '串联视觉识别、STM32、ROS 2、西门子 PLC 与 SolidWorks，把智能算法接入真实物理设备。',
    lead: '从 SolidWorks 建模到 PLC、STM32 与 ROS 2，把智能能力落到真实硬件上。',
    body: [
      '我的专业是机械电子工程。仓库里的 01-solidworks、02-plc-siemens、03-stm32-c、04-ros2 与 05-machine-vision，就是我一层层补齐的练手路线：先能建模出图，再让电控动起来，最后让视觉与算法参与决策。',
      '我相信 AI 不该只停在聊天框里。它应该能读懂传感器、能驱动机器人、能在一台真实设备上把想法变成动作。',
    ],
    tags: ['SolidWorks', 'STM32 & ROS 2', 'Siemens PLC', '机器视觉'],
    practice: '实践落点：把 05-machine-vision 的识别练习与 03-stm32-c 的控制结合，尝试做一台能自主分拣的小车。',
    featured: true,
  },
  {
    id: 'python',
    index: '03',
    badge: '工程地基',
    title: 'Python 编程与工程开发',
    subtitle: '用可读、可复现的脚本串联 OpenCV 视觉实验、数据整理与轻量服务端原型。',
    lead: '用脚本把数据、文件、通知和重复劳动串起来，让时间回到更重要的事上。',
    body: [
      '从基础语法到数据处理，再到调用系统与第三方工具，我把 Python 当成连接一切的胶水：整理表格、批量处理文件、生成内容草稿、执行定时任务。',
      '写脚本时我会刻意保留异常处理与人工复核入口。自动化不是把风险藏起来，而是让每一次运行都可追踪、可回滚。',
    ],
    tags: ['OpenCV 视觉', '工具脚本', '异常兜底'],
    practice: '实践落点：为社团做签到汇总、报名分班与周报草稿生成，把一周的重复整理压缩到几分钟。',
  },
  {
    id: 'llm',
    index: '04',
    badge: '语言智能',
    title: '大语言模型与生成式 AI',
    subtitle: '探索提示工程、上下文结构化设计与多模态 API，让模型输出稳定服务于真实场景。',
    lead: '理解模型的能力边界，比记住更多提示词模板更重要。',
    body: [
      '我持续关注大语言模型的推理、上下文与工具使用能力，也在社团的「大模型」技术路线里和同学一起做提示词实验。',
      '我的做法是先定义验收标准，再让模型输出结构化结果，最后用规则或第二个模型做检查。这样既保留生成式 AI 的灵活性，也不会把错误直接交给用户。',
    ],
    tags: ['提示架构', '结构化输出', 'API 应用'],
    practice: '实践落点：把模型接进社团日常流程与内容生产，先小范围试跑，再逐步扩大自动化比例。',
  },
  {
    id: 'workflow',
    index: '05',
    badge: '效率飞跃',
    title: '自动化工作流与智能办公',
    subtitle: '把社团运营、信息归档和日常学习中的重复步骤编排成丝滑的自动化流水线。',
    lead: '从输入、处理到输出，每一段都尽量可复用、可交接。',
    body: [
      '我会先把流程画清楚：数据从哪里来、需要经过哪些处理、最后交给谁。然后用 Python、表格模板和定时任务把它实现，并给异常情况留一份待核对清单。',
      '在 AI Lab 的日常运营里，报名表汇总、部门分班、活动通知与复盘记录都可以沉淀成模板。下一届接手时，只需要替换数据源，不必从零重写。',
    ],
    tags: ['流程编排', '校园提效', '可复用模板'],
    practice: '实践落点：把签到汇总、周报草稿、通知文案与异常核对串成校园事务自动化模板。',
  },
];

export const SQUAD_SCENARIOS: SquadScenario[] = [
  {
    id: 'lab',
    label: '石铁大 AI Lab 招新策划',
    frontTitle: '石铁大 AI Lab 招新与破冰执行包',
    frontDesc: '从 0 到 1 办一场 120+ 人的校园 AI 招新：目标人群、宣传节奏、现场演示与部门分工全部提前排好。',
    robotAction: 'Wave',
    steps: [
      { role: '规划大脑 LLM', detail: '拆解招新时间线与新生零基础破冰验收标准' },
      { role: '机电传感硬件', detail: '排布现场机械臂 / 小车演示台与安全围挡' },
      { role: 'Python / OpenCV', detail: '自动汇总报名表并分班到三部门与三条路线' },
      { role: '交付校验 QA', detail: '输出活动当天分工卡、话术与复盘检查清单' },
    ],
    outcome: {
      title: '招新与破冰可执行方案已生成',
      desc: '4 个智能体节点围绕 AI Lab 中心协同，产出完整链路：宣传 → 报名自动化汇总 → 现场机电 Demo → 部门分工 → 复盘沉淀。',
      tags: ['人力部 · AI 活动部 · AI 媒体部', '三大路线体验台', 'Python 自动分组脚本'],
    },
  },
  {
    id: 'car',
    label: '机器视觉自主分拣小车',
    frontTitle: '视觉感知 × 嵌入式控制分拣链路',
    frontDesc: '用摄像头看懂物料、用结构件完成抓取、用单片机把动作跑稳，把 05-machine-vision 变成一台能分拣的小车。',
    robotAction: 'Walking',
    steps: [
      { role: '规划大脑 LLM', detail: '定义 3 类物料识别目标与允许抓取误差边界' },
      { role: '机电传感硬件', detail: 'SolidWorks 排布两轴机械臂、舵机位与机械限位' },
      { role: 'Python / OpenCV', detail: '完成轮廓识别、颜色阈值与手眼像素坐标映射' },
      { role: '交付校验 QA', detail: '记录光照误检样本并输出 ROS 2 迁移清单' },
    ],
    outcome: {
      title: '视觉分拣小车技术方案已就绪',
      desc: '推演出从结构到视觉再到控制的闭环：SolidWorks 结构件 → STM32 舵机控制 → OpenCV 识别 → 手眼标定 → ROS 2 调度。',
      tags: ['05-machine-vision', '03-stm32-c', '01-solidworks', '04-ros2'],
    },
  },
  {
    id: 'auto',
    label: '校园 Python 智能工作流',
    frontTitle: '校园事务 Python 自动化模板',
    frontDesc: '把社团每周重复的签到汇总、周报草稿与通知发布串成一条 Python 工作流，让琐事安静自动跑。',
    robotAction: 'ThumbsUp',
    steps: [
      { role: '规划大脑 LLM', detail: '按输入 / 处理 / 输出拆解周度事务与复核卡点' },
      { role: '机电传感硬件', detail: '评估签到二维码与现场终端，确保纯软件独立跑通' },
      { role: 'Python / OpenCV', detail: '编写签到归档、周报草稿与异常名单分离脚本' },
      { role: '交付校验 QA', detail: '拿真实一周社团数据试跑，沉淀下一届复用模板' },
    ],
    outcome: {
      title: '校园事务自动化模板已交付',
      desc: '把签到汇总、周报草稿、通知文案与异常核对串成可交接流水线，下一届只需替换数据源，不必重写。',
      tags: ['签到表汇总', '周报草稿生成', '异常数据清单', '交接文档'],
    },
  },
];

export const REPO_STEPS = [
  {
    step: 'STEP 01',
    dir: '05-machine-vision',
    title: '机器视觉小练习（免硬件起步）',
    desc: '自生成测试图并用 Python + OpenCV 圈出目标圆点坐标，打通视觉环境地基。',
    href: 'https://github.com/renjiacheng524-ux/-/tree/main/05-machine-vision',
  },
  {
    step: 'STEP 02',
    dir: '03-stm32-c',
    title: 'STM32 点灯与下降沿按键（Wokwi 仿真）',
    desc: '通过 PA5 / PC13 跑通「写代码 → 编译 → LED 翻转」嵌入式硬件控制闭环。',
    href: 'https://github.com/renjiacheng524-ux/-/tree/main/03-stm32-c',
  },
  {
    step: 'STEP 03',
    dir: '04-ros2',
    title: 'ROS 2 小乌龟与发布/订阅节点',
    desc: '搭建 /chatter 话题发布与订阅节点，掌握机器人上层解耦通信模型。',
    href: 'https://github.com/renjiacheng524-ux/-/tree/main/04-ros2',
  },
  {
    step: 'STEP 04',
    dir: '02-plc-siemens',
    title: '西门子 PLC 电机起保停梯形图（PLCSIM）',
    desc: '围绕 I0.0 / I0.1 / Q0.0 / Q0.1 理解工业控制的自锁、互锁与时序安全逻辑。',
    href: 'https://github.com/renjiacheng524-ux/-/tree/main/02-plc-siemens',
  },
  {
    step: 'STEP 05',
    dir: '01-solidworks',
    title: 'SolidWorks L 形安装支架与标准工程图',
    desc: '按 100×60×5 精确尺寸完成零件建模、Ø6 孔位与 R3 圆角工程图导出。',
    href: 'https://github.com/renjiacheng524-ux/-/tree/main/01-solidworks',
  },
];
