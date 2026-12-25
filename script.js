/**
 * 作品集页面脚本
 *
 * 内容：项目详情数据与弹窗（含浏览器不支持 <dialog>.showModal() 时的降级）、
 *       移动端菜单、顶栏滚动状态、滚动显现动画、年份刷新。
 * 对应关系：index.html 提供结构与 data-* 钩子，样式在 styles.css；
 *           下方 projects 的键 = 卡片按钮的 data-project 值，卡片顺序以 index.html 为准。
 */

/* ---------- 项目详情数据：点击"查看项目"后填入弹窗 ---------- */
const projects = {
  rcnn: {
    kicker: "DEEP LEARNING · OBJECT DETECTION",
    title: "Faster R-CNN / 目标检测实验",
    lead: "用一次小规模训练，跑通 Faster R-CNN 从标注转换、训练到推理的完整流程。",
    background: "项目基于 Torchvision 官方 fasterrcnn_resnet50_fpn，把分类头替换为 21 类（20 个 VOC 类别加背景），在 PASCAL VOC2012 上组织目标检测训练与推理实验。",
    solution: "训练脚本从 VOC2012 训练集随机采样 100 张图，以 batch 2、Adam、学习率 0.001 训练 2 个 epoch，每轮保存检查点：训练损失从 1.84 降到 0.64；在 50 张验证图上，置信度阈值 0.5 时两轮都没有检出目标（检测数与真实框数之比为 0），项目未做 mAP 评测。配套脚本完成 VOC 标注转换与单图／批量推理。",
    type: "目标检测实验",
    stack: "Python / PyTorch / Torchvision / ResNet-50 FPN",
    capabilities: "标注转换 / 模型训练 / 单图与批量推理"
  },
  counting: {
    kicker: "MACHINE VISION · ORIENTED DETECTION",
    title: "零件计数平台 / 旋转框检测与计数",
    lead: "把散放的零件逐个检出并计数，接进一个可以实际操作的桌面界面。",
    background: "毕业设计课题“基于计算机视觉的工业零件计数平台设计”。数据集包含 27 类零件、2616 张图和 18082 个标注框，模型输出 27 个细类，界面按映射归并为螺钉、螺栓、螺母、垫片等 7 个大类。",
    solution: "默认模型为 YOLOv8s-obb。在 303 张验证集上（置信度 0.25、IoU 0.7、跨类 NMS），基线的计数平均绝对误差（MAE）为 0.1254 件，按枚统计的计数准确率为 98.35%；加入 CBAM 模块的变体为 MAE 0.0990 件、按枚计准确率 98.69%，整图计数完全正确的比例为 91.75%。以上均为验证集上的开发结果，尚未在独立测试集上评测。PyQt5 界面支持摄像头、视频与图片源，连续、手动、定时、稳定四种触发方式，可选 ByteTrack 跟踪与过线计数，检测记录写入 SQLite 并可导出 Excel / CSV / HTML 报表。",
    type: "毕业设计 · 计算机视觉应用",
    stack: "YOLOv8s-obb / Ultralytics / PyQt5 / SQLite",
    capabilities: "旋转框检测 / 实时与过线计数 / 记录与报表"
  },
  jobdesk: {
    kicker: "NODE.JS · LOCAL-FIRST TOOL",
    title: "求职台 JobDesk / 本地求职工作台",
    lead: "把看岗位、判断值不值得投、写话术、记投递串成一条本地流水线。",
    background: "JobDesk 是一个纯本地、零依赖的求职工作台：服务端只使用 Node.js 内置模块，前端是原生 JS 单页，全部数据保存在本机的 JSON 文件里，不联网，也不接管招聘平台账号。",
    solution: "粘贴一段岗位描述后，按 6 个求职方向的关键词词典打分排序，给出“值得投 / 可以试 / 谨慎 / 别投”的结论、命中的技能和硬门槛提醒；话术页从用户自己填写的经历库里挑选条目，生成打招呼短句或邮件正文；再配合公司池、投递记录、进度看板和简历版本管理，覆盖从筛选到跟进的整个过程。",
    type: "本地效率工具",
    stack: "Node.js / 原生 JS / JSON 文件存储",
    capabilities: "岗位匹配 / 话术生成 / 投递跟踪"
  },
  mrzh: {
    kicker: "C# · WIN32 · DESKTOP TOOL",
    title: "MRZH Multibox / 客户端多开与窗口排版",
    lead: "把多开、拖窗、对齐、调音量这些重复操作收进一个按钮。",
    background: "MRZH Multibox 是面向《明日之后》PC 端的 Windows 多开工具。源码是单个 C# 文件，WinForms 界面，没有第三方依赖，用系统自带的 .NET Framework 4.0 编译器就能生成 EXE。",
    solution: "通过 Win32 API 依次拉起 1–8 个客户端并等待真实窗口出现，再按网格、并排、上下、主次、跟随五种版式排好；窗口画面按 16:9 等比缩放，不会被格子压扁。另支持多显示器、窗口透明度、焦点降噪（走 Core Audio 按进程调节音量）、全局热键、布局守护和防休眠。全程不注入进程、不读写游戏内存、不修改游戏文件。",
    type: "Windows 桌面工具",
    stack: "C# / WinForms / Win32 API / Core Audio",
    capabilities: "一键多开 / 窗口排版 / 音量与热键"
  }
};

/* ---------- 顶栏与移动端菜单 ---------- */
const header = document.querySelector("[data-header]");
const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".main-nav");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function updateHeader() {
  header.classList.toggle("is-scrolled", window.scrollY > 24);
}

function closeMenu() {
  document.body.classList.remove("menu-open");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "打开导航菜单");
}

menuButton.addEventListener("click", () => {
  const isOpen = document.body.classList.toggle("menu-open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "关闭导航菜单" : "打开导航菜单");
});

navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeMenu();
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 900) closeMenu();
});

window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

/* ---------- 滚动显现：进入视口时加上 is-visible；不支持 IntersectionObserver 或要求减少动效时直接显示 ---------- */
const revealItems = document.querySelectorAll(".reveal");

if (reduceMotion || !("IntersectionObserver" in window)) {
  revealItems.forEach((item) => item.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -5%" });

  revealItems.forEach((item) => revealObserver.observe(item));
}

/* ---------- 年份：HTML 里写死的年份是无脚本时的兜底，这里按当前年份刷新 ---------- */
const currentYear = String(new Date().getFullYear());

document.querySelectorAll("[data-year]").forEach((element) => {
  element.textContent = element.textContent.replace(/\d{4}/, currentYear);
});

/* ---------- 项目详情弹窗 ---------- */
const dialog = document.querySelector("#project-dialog");
const nativeDialog = typeof dialog.showModal === "function";
let dialogTrigger = null;

// 没有 showModal() 的旧浏览器：给 <html> 打标记，改用 open 属性 + 自绘遮罩模拟模态（样式见 styles.css 的 dialog-fallback 段）
if (!nativeDialog) {
  document.documentElement.classList.add("dialog-fallback");
}

function fillDialog(project) {
  document.querySelector("#dialog-kicker").textContent = project.kicker;
  document.querySelector("#dialog-title").textContent = project.title;
  document.querySelector("#dialog-lead").textContent = project.lead;
  document.querySelector("#dialog-background").textContent = project.background;
  document.querySelector("#dialog-solution").textContent = project.solution;
  document.querySelector("#dialog-type").textContent = project.type;
  document.querySelector("#dialog-stack").textContent = project.stack;
  document.querySelector("#dialog-capabilities").textContent = project.capabilities;
}

function openDialog() {
  if (nativeDialog) {
    dialog.showModal();
    return;
  }

  // 降级：记下触发按钮，关闭后把焦点还回去；原生 showModal() 自带这两步
  dialogTrigger = document.activeElement;
  dialog.setAttribute("open", "");
  dialog.setAttribute("aria-modal", "true");
  document.body.classList.add("dialog-open");
  dialog.querySelector(".dialog-close").focus();
}

function closeDialog() {
  if (nativeDialog) {
    dialog.close();
    return;
  }

  dialog.removeAttribute("open");
  dialog.removeAttribute("aria-modal");
  document.body.classList.remove("dialog-open");
  if (dialogTrigger) dialogTrigger.focus();
}

document.querySelectorAll("[data-project]").forEach((button) => {
  button.addEventListener("click", () => {
    const project = projects[button.dataset.project];
    if (!project) return;
    fillDialog(project);
    openDialog();
  });
});

document.querySelector(".dialog-close").addEventListener("click", closeDialog);

dialog.addEventListener("click", (event) => {
  // 原生模态下点击遮罩时，事件目标也是 dialog 本身，所以用坐标判断是否点在弹窗内容之外
  const bounds = dialog.getBoundingClientRect();
  const outside = event.clientX < bounds.left || event.clientX > bounds.right ||
    event.clientY < bounds.top || event.clientY > bounds.bottom;
  if (outside) closeDialog();
});

if (!nativeDialog) {
  // 降级路径下弹窗不在顶层：点遮罩（body::after）时事件目标是 body；ESC 也没有内建的关闭行为，需要自己监听
  document.addEventListener("click", (event) => {
    if (event.target === document.body && dialog.hasAttribute("open")) closeDialog();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && dialog.hasAttribute("open")) closeDialog();
  });
}
