import type { NoteNavItem } from '../../notes.config';
import type { Locale } from '../../site.config';

// Keyed by the original public route, independent of navigation order.
const guide: Record<string, [string, string, string]> = {
  '': ['Course notes', '按课程浏览笔记，正文为中文。', 'Notes from my classes at Sun Yat-sen University. The original notes are in Chinese.'],
  'math': ['Mathematics', '信号与系统、最优化理论两门课的笔记。', 'Notes on signals and systems and optimization theory.'],
  'math/signals_and_systems': ['Signals and systems', '从基本信号和系统的性质读起。', 'Start with the properties of signals and systems.'],
  'math/signals_and_systems/chapter1': ['Continuous-time Fourier transform', '周期和非周期信号的频谱，以及与微分方程的联系。', 'Spectra of periodic and aperiodic signals and their connection to differential equations.'],
  'math/signals_and_systems/chapter2': ['Discrete-time Fourier transform', '从离散序列的频谱看到差分方程。', 'The DTFT of sequences and its use in difference equations.'],
  'math/signals_and_systems/chapter3': ['Laplace transform', '傅里叶变换、收敛域与拉普拉斯逆变换。', 'How the region of convergence relates to Fourier transforms and inversion.'],
  'math/signals_and_systems/chapter4': ['Z-transform', '离散时间傅里叶变换与 z 变换的关系。', 'How the Z-transform relates to the DTFT, with regions of convergence and inversion.'],
  'math/signals_and_systems/FFT': ['Fast Fourier transform', '从多项式乘法和卷积看快速傅里叶变换。', 'An introduction to the FFT through polynomial multiplication and convolution.'],
  'math/optimization_theory': ['Optimization theory', '八讲课堂记录，其中第 2、6 讲只留下了标题。', 'Eight lecture entries. Only the headings survive for lectures 2 and 6.'],
  'math/optimization_theory/chapter1': ['Lecture 1 · Affine sets and convexity', '仿射组合、仿射包和凸性。', 'Affine combinations, affine hulls and convexity.'],
  'math/optimization_theory/chapter2': ['Lecture 2 · Heading only', '原笔记只记了讲次，没有正文。', 'The original page contains only the lecture number.'],
  'math/optimization_theory/chapter3': ['Lecture 3 · Second-order conditions', '二阶条件的证明步骤。', 'Steps in the proof of the second-order condition.'],
  'math/optimization_theory/chapter4': ['Lecture 4 · Preserving convexity', '哪些加权和、积分与映射能保持凸性。', 'Weighted sums, integrals and affine maps that preserve convexity.'],
  'math/optimization_theory/chapter5': ['Lecture 5 · Quasiconvex functions', '拟凸函数的课堂记录。', 'Class notes on quasiconvexity.'],
  'math/optimization_theory/chapter6': ['Lecture 6 · Heading only', '原笔记只记了讲次，没有正文。', 'The original page contains only the lecture number.'],
  'math/optimization_theory/chapter7': ['Lecture 7 · Multiple objectives and duality', '从帕累托最优解看多个目标之间的取舍。', 'Pareto optima and trade-offs among objectives.'],
  'math/optimization_theory/chapter8': ['Lecture 8 · Slater’s condition', 'Slater 条件的课堂记录。', 'Class notes on Slater’s condition.'],
  'cs': ['Computer science', '操作系统与人工智能的复习提纲。', 'Revision notes for operating systems and artificial intelligence.'],
  'cs/os': ['Operating systems', '从进程和内存管理到文件与设备。', 'Processes, memory, files and devices.'],
  'cs/os/chapter1': ['Introduction to operating systems', '操作系统的功能和基本特征。', 'What an operating system does and its defining features.'],
  'cs/os/chapter2': ['Processes, threads and CPU scheduling', '进程的操作、线程与调度。', 'Process operations, threads and scheduling decisions.'],
  'cs/os/chapter3': ['Synchronization and deadlocks', '从临界区问题到死锁恢复。', 'From critical sections to deadlock recovery.'],
  'cs/os/chapter4': ['Memory management', '物理内存保护与地址绑定。', 'Protecting physical memory and binding addresses.'],
  'cs/os/chapter5': ['Mass storage', '磁盘的结构与工作原理。', 'The structure and operation of hard drives.'],
  'cs/os/chapter6': ['File systems', '文件的基本概念和逻辑结构。', 'What a file is and how it is organized.'],
  'cs/os/chapter7': ['I/O management', '输入输出设备与硬件结构。', 'Input and output devices and their hardware interfaces.'],
  'cs/ai': ['Artificial intelligence', '知识表示、搜索和机器学习的课程提纲。', 'Knowledge representation, search and machine learning.'],
  'cs/ai/chapter1': ['Knowledge representation and reasoning', '从自然语言到命题逻辑和谓词逻辑。', 'From natural language to propositional and predicate logic.'],
  'cs/ai/chapter2': ['Search techniques', '怎样描述搜索问题，树搜索与图搜索有何区别。', 'Formulating search problems and comparing tree and graph search.'],
  'cs/ai/chapter3': ['Reasoning under uncertainty', '概率基础、贝叶斯推断与朴素贝叶斯分类。', 'Probability, Bayesian inference and naive Bayes classification.'],
  'cs/ai/chapter4': ['Machine learning · Clustering', '聚类和分类的区别，如何确定簇数。', 'Clustering versus classification and choosing the number of clusters.'],
  'cs/ai/chapter5': ['Machine learning · Neural networks', '学习目标和神经元模型。', 'Learning objectives and models of a neuron.'],
  'cs/ai/chapter6': ['Machine learning · Decision trees', '用买电脑的例子理解决策树。', 'A decision tree for deciding whether to buy a computer.'],
  'cs/ai/chapter7': ['Deep learning', '激活函数、网络结构和前向传播。', 'Activation functions, network structure and the forward pass.'],
  'cs/ai/chapter8': ['Transformers', '从独热编码和词嵌入到 Transformer。', 'From one-hot encoding and word embeddings to the Transformer.'],
  'cs/ai/chapter9': ['Reinforcement learning', '马尔可夫性质和马尔可夫决策过程。', 'The Markov property and Markov decision processes.'],
};

export function noteGuide(path: string) {
  const row = guide[path.slice('/notes/'.length, -1)];
  return row && { title: row[0], zh: row[1], en: row[2] };
}

export function noteTree(items: readonly NoteNavItem[], locale: Locale): NoteNavItem[] {
  return items.map(({ title, href, children }) => ({
    title: locale === 'en' ? noteGuide(href).title : title,
    href: locale === 'en' ? '/en' + href : href,
    children: children && noteTree(children, locale),
  }));
}
