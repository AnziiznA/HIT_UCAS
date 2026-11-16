---
type: literature-fulltext
title: "LEC01 计算机系统结构基础"
aliases:
  - "计算机体系结构基础"
  - "CPU设计（PDF 元数据标题）"
zotero_key: ""
pdf_key: ""
doi: ""
collection: "Computer_Architecture"
material_type: "courseware"
source_path: "D:\\4.ICTCAS\\计算机体系结构教材\\LEC01_计算机系统结构基础.pdf"
source_sha256: "4F59D4A146AB9AA180E64424C7EE66837DF92A762F1C7C6AF63BC9728F67891C"
source_type: mineru
mineru_version: "3.4.5"
mineru_backend: "pipeline"
page_count: 80
page_mapping: unknown
note_path: "精读笔记/Computer_Architecture/LEC01 计算机系统结构基础.md"
fulltext_path: "全文/Computer_Architecture/LEC01_计算机系统结构基础.md"
---

# 计算机体系结构基础

胡伟武、汪文祥

## 第01章：引言

• 计算机体系结构的研究内容

• 衡量计算机的指标

• 计算机体系结构的发展趋势

• 计算机体系结构的设计原则

## 计算机体系结构的研究内容

## （一）什么是计算机

## • 现代信息系统

• PC、服务器、高性能计算机……

• 防火墙、交换机、打印机……

• 数字化生活

• 手机、数码相机、数字电视……

## • 武器装备

• 舰船、飞机、坦克、导弹控制等系统……

## 什么是计算机---现代信息系统

## 打
印
机
扫
描
仪

![](images/LEC01_计算机系统结构基础/b07286520b58149407ff9801bbf825367266a8b7fc0d5c2bd71e5b4ac55d60d2.jpg)

## 什么是计算机---数字化生活

可
视
电
话

Internet

游戏机

![](images/LEC01_计算机系统结构基础/985fe14de5eede76b026697c507791eca1d5162eff383c80891f18597a0e3247.jpg)

![](images/LEC01_计算机系统结构基础/dae4422a81cf30bb2710c6b4269d6913bf96d7bd7887166594526378b5cef222.jpg)

<sup>手</sup><sub>机</sub>

![](images/LEC01_计算机系统结构基础/9b535c45d174237327c7e6032bb7b96c7330d7cec3e2fe53e21238aff688cf8d.jpg)  
家庭网络

家
庭
网
关

![](images/LEC01_计算机系统结构基础/de54c785ed2e51be65cb7e37306b5d9e036ffb3010db6dc2b38b64d0a9a676c6.jpg)

![](images/LEC01_计算机系统结构基础/27837ab6bc601e99d6282ea43ca02d4a8f98cf919ff3eb73230ce5b05ba698fc.jpg)  
MP3  
Multipalm  
掌
上
电

![](images/LEC01_计算机系统结构基础/1df28ab2ef3285003774e9e4a3d7935c7c62b23655022c5bb8458b797b7565ed.jpg)

![](images/LEC01_计算机系统结构基础/d5b666a22842c72ff4433321cfd144d4d50dabc77cde841d9f6bba36c4913297.jpg)

![](images/LEC01_计算机系统结构基础/9c30279709bb9338bbcb969c4a9d40cfaffae9284d63a48759729ae31ab8f806.jpg)  
数字电视  
数码相机

![](images/LEC01_计算机系统结构基础/f58cc98ddacc71eba2ca7f287e1e36fac574c2d72480644467a8a53e2d5c964d.jpg)

## 什么是计算机---武器装备

![](images/LEC01_计算机系统结构基础/0ecf2b0d1eaebae7de473c9c4813e18c48b71b148795599c719652f67f605c4e.jpg)

![](images/LEC01_计算机系统结构基础/ce8bf5f3f78e5ab0914adb5963fa14189fb3317d9051bf2919ed6bc5d645f30d.jpg)

![](images/LEC01_计算机系统结构基础/130a1acb15dc30c10aeb6b40a0f2b172550efa25f3f5bfdffc860523ea28ec78.jpg)

![](images/LEC01_计算机系统结构基础/aa99bcdb79c18c0b57a6d98a6c9ccf6522f9a053cc23fe2ab3b8a0669ede9328.jpg)

## 高性能计算应用举例

·核武器数值模拟全面核禁试条约签订后，核武器的数值模拟成为唯一可能进行的全系统试验。美国为了满足核武器库管理的需求，需要每秒运算 10<sup>16-17</sup> 次的计算机。

![](images/LEC01_计算机系统结构基础/a41f4dc23a985eb932e3cbedb9410bec9ff2a4df825dc55310c917f183c8b94b.jpg)

## 智能化的趋势与计算机的普及

## • 智能化：把通用计算机技术应用于特定领域

• 智能手机

• 智能电视

• 智能电网

• 物联网：把通用计算机技术应用于控制类终端

## （二）一以贯之

• 为什么我按一下键盘能够翻一页幻灯片？

• 应用程序（PowerPoint）、操作系统（Windows）、以CPU为核心的硬件系统、晶体管是怎么协同工作的？

• 在上述过程中涉及的重要量化指标（性能、功耗、成本）的关系？

## PPT翻页的硬件过程

## • 以龙芯处理器为例

• 键盘产生一个信号送到桥片（南桥、北桥）

• 桥片通过HT总线向处理器发出外部中断信号

• 外部中断信号传到控制寄存器模块与Cause的屏蔽位相与

• 如果没有被屏蔽，再传到寄存器重命名模块并附在四条指令的第一条中送到ROB模块；由于该指令发生了例外，不会送到功能部件执行

• 当该指令成为ROB的第一条指令被提交时向所有模块发出取消信号，取消该指令后面的所有指令，在EPC等寄存器中保存例外现场，同时在控制寄存器Status中把系统状态置为核心态。

• 向取指模块发出中断信号，取指模块根据中断类型到0x80000180取指

## PPT翻页的软件过程

## • 以龙芯处理器+Linux操作系统为例

• 0x80000180为操作系统例外处理代码

• 操作系统保留现场（把通用寄存器保存到堆栈区）

• 操作系统通过读Cause寄存器分析例外原因是外部中断

• 操作系统向桥片中的中断控制器读中断原因，读的同时清中断

• 操作系统根据中断原因调用驱动程序，读取键盘数据

• 操作系统唤醒正在由于等待数据而阻塞的进程（Powerpoint）

• Powerpoint根据读到的键盘数据决定翻一页，调用显示驱动程序

• 驱动程序把要显示的内容送到显存，并通知GPU

• GPU通过访问显存空间刷新屏幕

## • 翻一页

## 如果PPT翻页觉得卡顿？

## • 系统中有没有其它任务在运行

• 任务会占用CPU、内存带宽、IO带宽等资源，

## • CPU太慢，需要升级？

• PowerPoint翻页时，CPU干的活不多

• 可能是下一页包含很多图形，需要GPU画出来，GPU忙不过来

• 可能是要显示的内容数据量大，把数据从PowerPoint的应用程序空间传给GPU使用的显存，内存带宽不足

• 在独立显存的情况下，数据如何从内存传输到显存需要专门的机制，如直接内存访问（Direct Memory Access，简称DMA）

## 上知天文、下知地理

• 指令就是应用的“算子”

• 哪些硬件实现？哪些软件实现？

• 结构设计结合应用行为

• Cache利用应用访存局部性

• 转移猜测利用转移相关性和重复性

• ISA和微结构要考虑OS的需求

• 页表和TLB

• 多线程支持、虚拟机支持

• 结构设计要考虑晶体管属性

• Cache容量影响主频

• 多发射结构发射电路影响主频

![](images/LEC01_计算机系统结构基础/ef218b65fe2321bf4a64c4bcd1cc1478aa5638d2243030176296942b4e21a2db.jpg)

## （三）计算机的基本组成

• 计算机为什么用二进制？

• 冯诺依曼结构

## 现在的计算机中为什么用二进制？

计算机是由电子元器件构成的，二进制最易实现。

![](images/LEC01_计算机系统结构基础/915ced66c3ec0d09cd70fe8484d0cec888686b5cf5c3d330f83e4643f7187df7.jpg)

## 二进制的历史

• 莱布尼兹是欧洲最早发现二进制的数学家，

• 冯.诺依曼最早将二进制引入计算机应用，计算机中的数据和程序都采用二进制。

• 中国在公元前2000多年发明的八卦是用—和--两种符号拼出来的 ，也是二进位制。

![](images/LEC01_计算机系统结构基础/e118e5ee0d529cf314a511d4497206ed6e4333b6bea59b5cedec4e9109eb8f5d.jpg)  
乾兑离震巽坎艮坤

111 011 101 001 110 010 100 000

$3 \times 4 = 1 2$

$5 \times 7 { = } 3 5$

$1 2 + 3 5 = 4 7$

$$
( 3 \times 4 ) + ( 5 \times 7 ) ?
$$

![](images/LEC01_计算机系统结构基础/12cfada676ed5f1b64ea1cab8822851768bd059ace06d917e94c42c1ca76a91b.jpg)

![](images/LEC01_计算机系统结构基础/cb3ed53c5f83ae202996b6d2a2d915b0866f6779a2362a8f2eabba9069a0d446.jpg)

冯诺依曼结构：数据和程序都在存储器中，CPU从内存中取指令和数据进行运算并把结果也放到内存中

## 内 存

3 4 5 7   
12 35   
47 读取3 读取 4 两数相乘 存入结果1 读取5 读取7 两数相乘 存入结果2 读取结果1 读取结果2 两数相加 存入结果

## 冯诺依曼结构

数据线

![](images/LEC01_计算机系统结构基础/83a676c32ee5e170ec4068edfd11ef74764a6f3948e751076067d41637d1262f.jpg)

## 冯诺依曼结构基本原理

## • 存储程序和指令驱动执行

• ①计算机由存储器、运算器、控制器、输入设备、输出设备五部分组成，其中运算器和控制器合称为中央处理器（Central ProcessingProcessor，简称CPU）或处理器。

• ②存储器是按地址访问的线性编址的一维结构，每个单元的位数固定。指令和数据不加区别混合存储在同一个存储器中。

• ③控制器从存储器中取出指令并根据指令要求发出控制信号控制计算机的操作。控制器中的程序计数器指明要执行的指令所在的存储单元地址。程序计数器一般按顺序递增，但可按指令要求而改变。

• ④以运算器为中心，输入输出（Input/Output，简称IO）设备与存储器之间的数据传送都经过运算器。

## 冯诺依曼结构的演进

• 以下演进没有改变存储程序和指令驱动执行的特点

• ①以运算器为中心改进为以存储器为中心，数据流向更加合理，从而使运算器、存储器和IO设备能够并行工作。

• ②由单一的集中控制改进为分散控制。早期的计算机工作速度低，运算器、存储器、控制器和IO设备可以在同一个时钟信号的控制下同步工作。现在运算器、存储器与IO设备的速度差异很大，需要异步分散控制。

• ③从基于串行算法改进为适应并行算法，出现了流水线处理器、超标量处理器、向量处理器、多核处理器、对称多处理机（SymmetricMultiprocessor，简称SMP）、大规模并行处理机（Massively ParallelProcessing，简称MPP）和机群系统等。

• ④出现了为适应特殊需要的专用计算机，如图形处理器（GraphicProcessing Unit，简称GPU）、数字信号处理器（Digital SignalProcessor，简称DSP）等

## 冯诺依曼结构的优缺点

• 本质特征

• 存储程序和指令驱动执行

• 目前的计算机没有能突破该特征的，都是对冯诺依曼结构的变种（如哈佛结构、并行结构等）

• 优点

• 自动、快速执行

• 缺点

• 指令驱动的顺序执行

• CPU和存储器分开，而且越来越远

## 衡量计算机的指标

## 这些大家伙具有战略意义

![](images/LEC01_计算机系统结构基础/b355157eb95d0dbc5ec8347101ce987cd86661ed7962e813a23e7fe07ddb0850.jpg)

![](images/LEC01_计算机系统结构基础/6e70ab39abfa1c64f3491c4602cb6af1f2ed63019cefaa09d906e093a08e6654.jpg)

![](images/LEC01_计算机系统结构基础/c4e541e52f56086ccaf8808321dc240045f08bbbcbed333a4b4dd2f41520ee8d.jpg)

分秒必争，目的就是越快越好！

电脑越来越普遍

![](images/LEC01_计算机系统结构基础/bf566ef6d7bc5c2f7090e34e12c4195c2431ab32ce7ca7f454968285221d7c17.jpg)

要让更多人买得起，价格就很重要了

![](images/LEC01_计算机系统结构基础/39e8990a547f0ed1c92b56e6aad9b4d7721f8d6bd0e373419bb278e08fb8ee1d.jpg)

## 性能、价格、与功耗

• CPU发展过程中，随着技术本身的发展和需求的变化，矛盾的主要方面在不断地变化

• Performance per second：IBM时代

• Performance per dollar ：Intel时代

• Performance per watt：ARM时代

• 低功耗的研究已经从学术界的研究到产业界的应用：从Intel放弃4GHz的Pentium IV到Haswell主要优化功耗

• 其它因素

• 体积、可靠性、稳定性、寿命

• 民用、工业用、军用、宇航用

• 性能、价格、功耗是计算机体系结构的主要研究内容

## （一）计算机的性能

## • 性能的最本质定义

• 完成一个任务（如后天的天气预报）所需的时间

• 以指令为基本单位

<table><tr><td rowspan="2">CPUTime</td><td>Seconds</td><td>Instructio 二</td><td rowspan="2">ns X</td><td>Cycles</td><td>Seconds</td></tr><tr><td>二 Pr ogram</td><td>Pr ogram</td><td>Instructio n</td><td>X Cycle</td></tr></table>

<table><tr><td rowspan=1 colspan=1></td><td rowspan=1 colspan=1>Inst. Count</td><td rowspan=1 colspan=1>CPI</td><td rowspan=1 colspan=1>Clock Rate</td></tr><tr><td rowspan=1 colspan=1>Program</td><td rowspan=1 colspan=1>X</td><td rowspan=1 colspan=1></td><td rowspan=1 colspan=1></td></tr><tr><td rowspan=1 colspan=1>Compiler</td><td rowspan=1 colspan=1>X</td><td rowspan=1 colspan=1>(X)</td><td rowspan=1 colspan=1></td></tr><tr><td rowspan=1 colspan=1>ISA</td><td rowspan=1 colspan=1>X</td><td rowspan=1 colspan=1>X</td><td rowspan=1 colspan=1></td></tr><tr><td rowspan=1 colspan=1>Organization</td><td rowspan=1 colspan=1></td><td rowspan=1 colspan=1>X</td><td rowspan=1 colspan=1>X</td></tr><tr><td rowspan=1 colspan=1>Technology</td><td rowspan=1 colspan=1></td><td rowspan=1 colspan=1></td><td rowspan=1 colspan=1>X           29</td></tr></table>

## 影响性能的因素

## • 算法影响最大

• 如冒泡排序复杂度为O(N\*N)，快速排序复杂度为O(NlogN)

## • 编译器影响

• 一般有几倍的差距

• 指令系统

• 复杂指令如三角函数、FFT、AES等是否硬件实现

• 微结构：IPC（Instructions per cycle）

• 通过乱序执行、多发射、存储层次等提高IPC

• 主频

• 受工艺和微结构（流水线）的影响

## 主频 vs. 性能

<table><tr><td rowspan=1 colspan=1>CPU型号</td><td rowspan=1 colspan=1>频率(GHz)</td><td rowspan=1 colspan=1>SPEC_Int</td><td rowspan=1 colspan=1>SPEC_Fp</td><td rowspan=1 colspan=1>微体系结构</td><td rowspan=1 colspan=1>硬件时间</td></tr><tr><td rowspan=1 colspan=1>Pentium4 670</td><td rowspan=1 colspan=1>3.80</td><td rowspan=1 colspan=1>11.5</td><td rowspan=1 colspan=1>12.2</td><td rowspan=1 colspan=1>Netburst/P4</td><td rowspan=1 colspan=1>2005.05</td></tr><tr><td rowspan=1 colspan=1>T7600</td><td rowspan=1 colspan=1>2.33</td><td rowspan=1 colspan=1>14.0</td><td rowspan=1 colspan=1>12.5</td><td rowspan=1 colspan=1>Core/Core 2 Duo</td><td rowspan=1 colspan=1>2006.09</td></tr><tr><td rowspan=1 colspan=1>Xeon 5160</td><td rowspan=1 colspan=1>3.00</td><td rowspan=1 colspan=1>17.5</td><td rowspan=1 colspan=1>15.4</td><td rowspan=1 colspan=1>Core/ Woodcrest</td><td rowspan=1 colspan=1>2007.01</td></tr><tr><td rowspan=1 colspan=1>Xeon X5482</td><td rowspan=1 colspan=1>3.20</td><td rowspan=1 colspan=1>25.3</td><td rowspan=1 colspan=1>21.2</td><td rowspan=1 colspan=1>Core/Harpertown</td><td rowspan=1 colspan=1>2007.11</td></tr><tr><td rowspan=1 colspan=1>Core i7-965 EE</td><td rowspan=1 colspan=1>3.20</td><td rowspan=1 colspan=1>32.1</td><td rowspan=1 colspan=1>38.5</td><td rowspan=1 colspan=1>Nehalem/Desktop</td><td rowspan=1 colspan=1>2008.11</td></tr><tr><td rowspan=1 colspan=1>Xeon X5570</td><td rowspan=1 colspan=1>3.33</td><td rowspan=1 colspan=1>34.5</td><td rowspan=1 colspan=1>38.4</td><td rowspan=1 colspan=1>Nelamen/Gainestown</td><td rowspan=1 colspan=1>2009.03</td></tr><tr><td rowspan=1 colspan=1>Xeon X5650</td><td rowspan=1 colspan=1>2.67</td><td rowspan=1 colspan=1>35.9</td><td rowspan=1 colspan=1>51.3</td><td rowspan=1 colspan=1>Nehalem/Gulftown</td><td rowspan=1 colspan=1>2010.04</td></tr><tr><td rowspan=1 colspan=1>Core i3-2100</td><td rowspan=1 colspan=1>3.10</td><td rowspan=1 colspan=1>34.1</td><td rowspan=1 colspan=1>48.0</td><td rowspan=1 colspan=1>Sandy Bridge/Desktop</td><td rowspan=1 colspan=1>2011.05</td></tr><tr><td rowspan=1 colspan=1>Xeon E3-1280</td><td rowspan=1 colspan=1>3.50</td><td rowspan=1 colspan=1>45.8</td><td rowspan=1 colspan=1>58.9</td><td rowspan=1 colspan=1>Sandy Bridge</td><td rowspan=1 colspan=1>2011.03</td></tr><tr><td rowspan=1 colspan=1>Xeon E5-2690</td><td rowspan=1 colspan=1>2.90</td><td rowspan=1 colspan=1>55.4</td><td rowspan=1 colspan=1>89.6</td><td rowspan=1 colspan=1>Sandy Bridge-EP</td><td rowspan=1 colspan=1>2012.05</td></tr></table>

• 主频降低了，单核性能大幅度提高（SPECint/fp2006）

• 性能的提高少量来自于自动并行化，主要是浮点

• 主要通过结构优化提高性能

• 骨架变大了（马变成了骆驼）：多访存部件、向量化、大队列……

• 细节做精了（结合应用的具体优化）

## 龙芯3A2000通过微结构优化提高效率

<table><tr><td rowspan=2 colspan=1>SPEC程序</td><td rowspan=1 colspan=2>3A1000（1GHz）</td><td rowspan=1 colspan=2>3A2000（1GHz）</td></tr><tr><td rowspan=1 colspan=1>运行时间(秒)</td><td rowspan=1 colspan=1>分值</td><td rowspan=1 colspan=1>运行时间（秒）</td><td rowspan=1 colspan=1>分值</td></tr><tr><td rowspan=1 colspan=1>164.gzip</td><td rowspan=1 colspan=1>503</td><td rowspan=1 colspan=1>279</td><td rowspan=1 colspan=1>323</td><td rowspan=1 colspan=1>433</td></tr><tr><td rowspan=1 colspan=1>175. vpr</td><td rowspan=1 colspan=1>389</td><td rowspan=1 colspan=1>360</td><td rowspan=1 colspan=1>222</td><td rowspan=1 colspan=1>632</td></tr><tr><td rowspan=1 colspan=1>176.gcc</td><td rowspan=1 colspan=1>206</td><td rowspan=1 colspan=1>533</td><td rowspan=1 colspan=1>110</td><td rowspan=1 colspan=1>1003</td></tr><tr><td rowspan=1 colspan=1>181.mcf</td><td rowspan=1 colspan=1>480</td><td rowspan=1 colspan=1>375</td><td rowspan=1 colspan=1>195</td><td rowspan=1 colspan=1>925</td></tr><tr><td rowspan=1 colspan=1>186.crafty</td><td rowspan=1 colspan=1>166</td><td rowspan=1 colspan=1>604</td><td rowspan=1 colspan=1>122</td><td rowspan=1 colspan=1>822</td></tr><tr><td rowspan=1 colspan=1>197.parser</td><td rowspan=1 colspan=1>707</td><td rowspan=1 colspan=1>254</td><td rowspan=1 colspan=1>266</td><td rowspan=1 colspan=1>676</td></tr><tr><td rowspan=1 colspan=1>252.eon</td><td rowspan=1 colspan=1>159</td><td rowspan=1 colspan=1>815</td><td rowspan=1 colspan=1>141</td><td rowspan=1 colspan=1>924</td></tr><tr><td rowspan=1 colspan=1>253. per1bmk</td><td rowspan=1 colspan=1>418</td><td rowspan=1 colspan=1>431</td><td rowspan=1 colspan=1>279</td><td rowspan=1 colspan=1>644</td></tr><tr><td rowspan=1 colspan=1>254. gap</td><td rowspan=1 colspan=1>338</td><td rowspan=1 colspan=1>325</td><td rowspan=1 colspan=1>155</td><td rowspan=1 colspan=1>711</td></tr><tr><td rowspan=1 colspan=1>255.vortex</td><td rowspan=1 colspan=1>291</td><td rowspan=1 colspan=1>652</td><td rowspan=1 colspan=1>125</td><td rowspan=1 colspan=1>1520</td></tr><tr><td rowspan=1 colspan=1>256.bzip2</td><td rowspan=1 colspan=1>383</td><td rowspan=1 colspan=1>391</td><td rowspan=1 colspan=1>285</td><td rowspan=1 colspan=1>527</td></tr><tr><td rowspan=1 colspan=1>300.twolf</td><td rowspan=1 colspan=1>421</td><td rowspan=1 colspan=1>712</td><td rowspan=1 colspan=1>364</td><td rowspan=1 colspan=1>824</td></tr><tr><td rowspan=1 colspan=1>SPEC_INT2000</td><td rowspan=1 colspan=1></td><td rowspan=1 colspan=1>447</td><td rowspan=1 colspan=1></td><td rowspan=1 colspan=1>764</td></tr><tr><td rowspan=1 colspan=1>168.wupwise</td><td rowspan=1 colspan=1>338</td><td rowspan=1 colspan=1>473</td><td rowspan=1 colspan=1>123</td><td rowspan=1 colspan=1>1296</td></tr><tr><td rowspan=1 colspan=1>171.swim</td><td rowspan=1 colspan=1>1299</td><td rowspan=1 colspan=1>239</td><td rowspan=1 colspan=1>324</td><td rowspan=1 colspan=1>957</td></tr><tr><td rowspan=1 colspan=1>172.mgrid</td><td rowspan=1 colspan=1>1045</td><td rowspan=1 colspan=1>172</td><td rowspan=1 colspan=1>169</td><td rowspan=1 colspan=1>1062</td></tr><tr><td rowspan=1 colspan=1>173.applu</td><td rowspan=1 colspan=1>900</td><td rowspan=1 colspan=1>233</td><td rowspan=1 colspan=1>197</td><td rowspan=1 colspan=1>1067</td></tr><tr><td rowspan=1 colspan=1>177.mesa</td><td rowspan=1 colspan=1>244</td><td rowspan=1 colspan=1>574</td><td rowspan=1 colspan=1>156</td><td rowspan=1 colspan=1>896</td></tr><tr><td rowspan=1 colspan=1>178.galgel</td><td rowspan=1 colspan=1>507</td><td rowspan=1 colspan=1>572</td><td rowspan=1 colspan=1>143</td><td rowspan=1 colspan=1>2022</td></tr><tr><td rowspan=1 colspan=1>179.art</td><td rowspan=1 colspan=1>173</td><td rowspan=1 colspan=1>1504</td><td rowspan=1 colspan=1>97</td><td rowspan=1 colspan=1>2686</td></tr><tr><td rowspan=1 colspan=1>183. equake</td><td rowspan=1 colspan=1>457</td><td rowspan=1 colspan=1>285</td><td rowspan=1 colspan=1>96</td><td rowspan=1 colspan=1>1353</td></tr><tr><td rowspan=1 colspan=1>187.facerec</td><td rowspan=1 colspan=1>288</td><td rowspan=1 colspan=1>659</td><td rowspan=1 colspan=1>146</td><td rowspan=1 colspan=1>1306</td></tr><tr><td rowspan=1 colspan=1>188.ammp</td><td rowspan=1 colspan=1>538</td><td rowspan=1 colspan=1>409</td><td rowspan=1 colspan=1>274</td><td rowspan=1 colspan=1>803</td></tr><tr><td rowspan=1 colspan=1>189.lucas</td><td rowspan=1 colspan=1>716</td><td rowspan=1 colspan=1>279</td><td rowspan=1 colspan=1>181</td><td rowspan=1 colspan=1>1104</td></tr><tr><td rowspan=1 colspan=1>191.fma3d</td><td rowspan=1 colspan=1>550</td><td rowspan=1 colspan=1>382</td><td rowspan=1 colspan=1>203</td><td rowspan=1 colspan=1>1034</td></tr><tr><td rowspan=1 colspan=1>200.sixtrack</td><td rowspan=1 colspan=1>553</td><td rowspan=1 colspan=1>199</td><td rowspan=1 colspan=1>276</td><td rowspan=1 colspan=1>399</td></tr><tr><td rowspan=1 colspan=1>301.apsi</td><td rowspan=1 colspan=1>1159</td><td rowspan=1 colspan=1>224</td><td rowspan=1 colspan=1>235</td><td rowspan=1 colspan=1>1108</td></tr><tr><td rowspan=1 colspan=1>SPEC_FP2000</td><td rowspan=1 colspan=1></td><td rowspan=1 colspan=1>367</td><td rowspan=1 colspan=1></td><td rowspan=1 colspan=1>1120</td></tr></table>

## 龙芯CPU的SPEC CPU2006分值

• 四核双内存通道产品比较：访存带宽、计算效率、频率

• 3A2000使用境内40nm LL工艺，影响主频的提高

• 3A3000使用境外28nm 工艺，主频有所提高

<table><tr><td rowspan=2 colspan=1></td><td rowspan=1 colspan=3>单核性能</td><td rowspan=1 colspan=3>四核性能</td></tr><tr><td rowspan=1 colspan=1>SPEC INT2006</td><td rowspan=1 colspan=1>SPEC FP2006</td><td rowspan=1 colspan=1>STREAM (GB)</td><td rowspan=1 colspan=1>SPEC INT2006</td><td rowspan=1 colspan=1>SPEC FP2006</td><td rowspan=1 colspan=1>STREAM (MB)</td></tr><tr><td rowspan=1 colspan=1>LS 3A1000（四核，1.0GHz）</td><td rowspan=1 colspan=1>2.7</td><td rowspan=1 colspan=1>2.5</td><td rowspan=1 colspan=1>0.30</td><td rowspan=1 colspan=1>9.0</td><td rowspan=1 colspan=1>7.7</td><td rowspan=1 colspan=1>0.71</td></tr><tr><td rowspan=1 colspan=1>LS 3A2000（四核，1.0GHz）</td><td rowspan=1 colspan=1>6.9</td><td rowspan=1 colspan=1>6.3</td><td rowspan=1 colspan=1>6.1</td><td rowspan=1 colspan=1>22.5</td><td rowspan=1 colspan=1>22.2</td><td rowspan=1 colspan=1>9.7</td></tr><tr><td rowspan=1 colspan=1>LS 3A3000（四核，1.5GHz）</td><td rowspan=1 colspan=1>11.1</td><td rowspan=1 colspan=1>10.1</td><td rowspan=1 colspan=1>8.8</td><td rowspan=1 colspan=1>36.2</td><td rowspan=1 colspan=1>32.9</td><td rowspan=1 colspan=1>13.2</td></tr><tr><td rowspan=1 colspan=1>VIAC-4600（四核，2.0GHz）</td><td rowspan=1 colspan=1>10.8</td><td rowspan=1 colspan=1>9.8</td><td rowspan=1 colspan=1>4.5</td><td rowspan=1 colspan=1>27.5</td><td rowspan=1 colspan=1>23.2</td><td rowspan=1 colspan=1>3.3</td></tr><tr><td rowspan=1 colspan=1>AMD K10（四核，1.5GHz）</td><td rowspan=1 colspan=1>11.3</td><td rowspan=1 colspan=1>11.3</td><td rowspan=1 colspan=1>4.5</td><td rowspan=1 colspan=1>36.6</td><td rowspan=1 colspan=1>34.0</td><td rowspan=1 colspan=1>6.0</td></tr></table>

## 不同层次的“性能”

Application

Programming Language

Compiler

ISA

Datapath

Function Units

Transistors Wires Pins

Answers per month Operations per second

(millions) of Instructions per second: MIPSMeanlingless Indication of Processor Speed

Megabytes per second MFLOP/s   
Cycles per second (clock rate)

## 计算机性能评价原则

• 拿程序来测，而不是看个别技术指标（如主频）

• 是骡子是马，拉出来骝骝：一系列的基准程序

• 不同计算机侧重点不一样，需要不同测试程序

• 个人PC：单任务关注响应时间

• 计算中心：多任务关注吞吐率

• 测试程序要有代表性，要足够大，而不是拿个别程序测

• 基准测试程序套件选取典型应用，能全面综合评价计算机性能。但其属概要测试，不一定能准确反映用户程序的执行性能

• 多个程序时，做归一化和几何平均比较公平

• 测试报告要足够详细，要公开，要可以检查

## 常见的基准程序套件

## • SPEC CPU基准测试程序

• System Performance Evaluation Cooperative（网址: www.spec.org）

• 随CPU性能提高已发展了5轮：1989、1992、1995、2000、2006

• SPEC CPU2000：12个定点程序，14个浮点程序

• SPEC CPU2006：12个定点程序，17个浮点程序

• TPC（事务处理测试程序）

• EEMBC（嵌入式基准测试程序）

• LMBench（比较不同的unix系统性能）

## SPEC CPU2000测试程序套件

<table><tr><td>Benchmark</td><td>Type</td><td>Source</td><td>Description</td></tr><tr><td>gzip</td><td>Integer</td><td>C</td><td>Compression using the Lempel-Ziv algorithm</td></tr><tr><td>vpr</td><td>Integer</td><td>C</td><td>FPGA circuit placement and routing</td></tr><tr><td>gcc</td><td>Integer</td><td>C</td><td>Consists of the GNU C compiler generating optimized machine code.</td></tr><tr><td>mcf</td><td>Integer</td><td>C</td><td>Combinatorial optimization of public transit scheduling.</td></tr><tr><td>crafty</td><td>Integer</td><td>C</td><td>Chess playing program.</td></tr><tr><td>parser</td><td>Integer</td><td>C</td><td>Syntactic English language parser</td></tr><tr><td>eon</td><td>Integer</td><td>C++</td><td>Graphics visualization using probabilistic ray tracing</td></tr><tr><td>perlmbk</td><td>Integer</td><td>C</td><td>Perl (an interpreted string processing language) with four input scripts</td></tr><tr><td>gap</td><td>Integer</td><td>C</td><td>A group theory application package</td></tr><tr><td>vortex</td><td>Integer</td><td>C</td><td>An object-oriented database system</td></tr><tr><td>bzip2</td><td>Integer</td><td>C</td><td>A block sorting compression algorithm.</td></tr><tr><td>twolf</td><td>Integer</td><td>C</td><td>Timberwolf: a simulated annealing algorithm for VLSI place and route</td></tr><tr><td>wupwise</td><td>FP</td><td>F77</td><td>Lattice gauge theory model of quantum chromodynamics.</td></tr><tr><td>swim</td><td>FP</td><td>F77</td><td>Solves shallow water equations using finite difference equations.</td></tr><tr><td>mgrid</td><td>FP</td><td>F77</td><td>Multigrid solver over 3-dimensional field.</td></tr><tr><td>apply</td><td>FP</td><td>F77</td><td>Parabolic and elliptic partial differential equation solver</td></tr><tr><td>mesa</td><td>FP</td><td>C</td><td>Three dimensional graphics library.</td></tr><tr><td>galgel</td><td>FP</td><td>F90</td><td>Computational fluid dynamics.</td></tr><tr><td>art</td><td>FP</td><td>C</td><td>Image recognition of a thermal image using neural networks</td></tr><tr><td>equake</td><td>FP</td><td>C</td><td>Simulation of seismic wave propagation.</td></tr><tr><td>facerec</td><td>FP</td><td>C</td><td>Face recognition using wavelets and graph matching.</td></tr><tr><td>ammp</td><td>FP</td><td>C</td><td>molecular dynamics simulation of a protein in water</td></tr><tr><td>lucas</td><td>FP</td><td>F90</td><td>Performs primality testing for Mersenne primes</td></tr><tr><td>fma3d</td><td>FP</td><td>F90</td><td>Finite element modeling of crash simulation</td></tr><tr><td>sixtrack</td><td>FP</td><td>F77</td><td>High energy physics accelerator design simulation.</td></tr><tr><td>apsi</td><td>FP</td><td>F77</td><td>A meteorological simulation of pollution distribution,</td></tr></table>

## SPEC CPU2006测试程序套件

<table><tr><td rowspan=1 colspan=3>SPEC CPU2000 Integer Benchmarks</td></tr><tr><td rowspan=1 colspan=1>400.perlbench</td><td rowspan=1 colspan=1>C</td><td rowspan=1 colspan=1>PERL Programming Language</td></tr><tr><td rowspan=1 colspan=1>401.bzip2</td><td rowspan=1 colspan=1>C</td><td rowspan=1 colspan=1>Compression</td></tr><tr><td rowspan=1 colspan=1>403.gcc</td><td rowspan=1 colspan=1>C</td><td rowspan=1 colspan=1>C Compiler</td></tr><tr><td rowspan=1 colspan=1>429.mcf</td><td rowspan=1 colspan=1>C</td><td rowspan=1 colspan=1>Combinatorial Optimization</td></tr><tr><td rowspan=1 colspan=1>445.gobmk</td><td rowspan=1 colspan=1>C</td><td rowspan=1 colspan=1>Artificial Intelligence: go</td></tr><tr><td rowspan=1 colspan=1>456.hmmer</td><td rowspan=1 colspan=1>C</td><td rowspan=1 colspan=1>Search Gene Sequence</td></tr><tr><td rowspan=1 colspan=1>458.sjeng</td><td rowspan=1 colspan=1>C</td><td rowspan=1 colspan=1>Artificial Intelligence: chess</td></tr><tr><td rowspan=1 colspan=1>462.libquantum</td><td rowspan=1 colspan=1>C</td><td rowspan=1 colspan=1>Physics: Quantum Computing</td></tr><tr><td rowspan=1 colspan=1>464.h264ref</td><td rowspan=1 colspan=1>C</td><td rowspan=1 colspan=1>Video Compression</td></tr><tr><td rowspan=1 colspan=1>471.omnetpp</td><td rowspan=1 colspan=1>C++</td><td rowspan=1 colspan=1>Discrete Event Simulation</td></tr><tr><td rowspan=1 colspan=1>473.astar</td><td rowspan=1 colspan=1>C++</td><td rowspan=1 colspan=1>Path-finding Algorithms</td></tr><tr><td rowspan=1 colspan=1>483.xalancbmk</td><td rowspan=1 colspan=1>C++</td><td rowspan=1 colspan=1>XML Processing</td></tr></table>

<table><tr><td rowspan=1 colspan=3>SPEC CPU2000 Floating Point Benchmarks</td></tr><tr><td rowspan=1 colspan=1>410.bwaves</td><td rowspan=1 colspan=1>Fortran</td><td rowspan=1 colspan=1>Fluid Dynamics</td></tr><tr><td rowspan=1 colspan=1>416.gamess</td><td rowspan=1 colspan=1>Fortran</td><td rowspan=1 colspan=1>Quantum Chemistry</td></tr><tr><td rowspan=1 colspan=1>433.milc</td><td rowspan=1 colspan=1>C</td><td rowspan=1 colspan=1>Physics: Quantum Chromodynamics</td></tr><tr><td rowspan=1 colspan=1>434.zeusmp</td><td rowspan=1 colspan=1>Fortran</td><td rowspan=1 colspan=1>Physics / CFD</td></tr><tr><td rowspan=1 colspan=1>435.gromacs</td><td rowspan=1 colspan=1>C/Fortran</td><td rowspan=1 colspan=1>Biochemistry/Molecular Dynamics</td></tr><tr><td rowspan=1 colspan=1>436.cactusADM</td><td rowspan=1 colspan=1>C/Fortran</td><td rowspan=1 colspan=1>Physics / General Relativity</td></tr><tr><td rowspan=1 colspan=1>437.leslie3d</td><td rowspan=1 colspan=1>Fortran</td><td rowspan=1 colspan=1>Fluid Dynamics</td></tr><tr><td rowspan=1 colspan=1>444.namd</td><td rowspan=1 colspan=1>C++</td><td rowspan=1 colspan=1>Biology / Molecular Dynamics</td></tr><tr><td rowspan=1 colspan=1>447.dealII</td><td rowspan=1 colspan=1>C++</td><td rowspan=1 colspan=1>Finite Element Analysis</td></tr><tr><td rowspan=1 colspan=1>450.soplex</td><td rowspan=1 colspan=1>C++</td><td rowspan=1 colspan=1>Linear Programming, Optimization</td></tr><tr><td rowspan=1 colspan=1>453.povray</td><td rowspan=1 colspan=1>C++</td><td rowspan=1 colspan=1>Image Ray-tracing</td></tr><tr><td rowspan=1 colspan=1>454.calculix</td><td rowspan=1 colspan=1>C/Fortran</td><td rowspan=1 colspan=1>Structural Mechanics</td></tr><tr><td rowspan=1 colspan=1>459.GemsFDTD</td><td rowspan=1 colspan=1>Fortran</td><td rowspan=1 colspan=1>Computational Electromagnetics</td></tr><tr><td rowspan=1 colspan=1>465.tonto</td><td rowspan=1 colspan=1>Fortran</td><td rowspan=1 colspan=1>Quantum Chemistry</td></tr><tr><td rowspan=1 colspan=1>470.lbm</td><td rowspan=1 colspan=1>C</td><td rowspan=1 colspan=1>Fluid Dynamics</td></tr><tr><td rowspan=1 colspan=1>481.wrf</td><td rowspan=1 colspan=1>C/Fortran</td><td rowspan=1 colspan=1>Weather Prediction</td></tr><tr><td rowspan=1 colspan=1>482.sphinx3</td><td rowspan=1 colspan=1>C</td><td rowspan=1 colspan=1>Speech recognition</td></tr></table>

## 综合性能比较：一个例子

<table><tr><td></td><td>Computer A</td><td>Computer B</td><td>Computer C</td></tr><tr><td>Program P1 (secs)</td><td>1</td><td>10</td><td>20</td></tr><tr><td>Program P2 (secs)</td><td>1000</td><td>100</td><td>20</td></tr><tr><td>Total time (secs)</td><td>1001</td><td>110</td><td>40</td></tr></table>

## • 从单个程序执行时间上看

• 对于P1程序： $\mathbf { A } { > } \mathbf { B } { > } \mathbf { C }$

• 对于P2程序： $\mathbf { A } { < } \mathbf { B } { < } \mathbf { C }$

• 考虑总执行时间： $\mathbf { A } { < } \mathbf { B } { < } \mathbf { C }$

• 没有考虑P1和P2的执行频度，不能准确反映A、B、C三者的性能

<table><tr><td></td><td colspan="3">Computers</td><td colspan="3">Weightings</td></tr><tr><td></td><td>A</td><td>B</td><td>C</td><td>W(1)</td><td>W(2)</td><td>W(3)</td></tr><tr><td>Program P1 (secs)</td><td>1.00</td><td>10.00</td><td>20.00</td><td>0.50</td><td>0.909</td><td>0.999</td></tr><tr><td>Program P2 (secs)</td><td>1000.00</td><td>100.00</td><td>20.00</td><td>0.50</td><td>0.091</td><td>0.001</td></tr></table>

<table><tr><td>Arithmetic mean:W(1)</td><td>500.50</td><td>55.00</td><td>20.00</td></tr><tr><td>Arithmetic mean:W(2)</td><td>91.91</td><td>18.19</td><td>20.00</td></tr><tr><td>Arithmetic mean:W(3)</td><td>2.00</td><td>10.09</td><td>20.00</td></tr></table>

$$
\sum _ { i \mathop { = } 1 } ^ { n } \mathrm { { W e i g h t } } _ { i } \times \mathrm { { T i m e } } _ { i }
$$

## 归一化时间计算方法

<table><tr><td rowspan="3"></td><td colspan="3">Normalized to A</td><td colspan="3">Normalized to B</td><td colspan="3">Normalized to C</td></tr><tr><td>A</td><td>B</td><td>C</td><td>A</td><td>B</td><td>C</td><td>A</td><td>B</td><td>C</td></tr><tr><td>Program P1</td><td>1.0</td><td>10.0</td><td>20.0</td><td>0.1</td><td>1.0</td><td>2.0</td><td>0.05</td><td>0.5</td><td>1.0</td></tr><tr><td>Program P2</td><td>1.0</td><td>0.1</td><td>0.02</td><td>10.0</td><td>1.0</td><td>0.2</td><td>50.0</td><td>5.0</td><td>1.0</td></tr><tr><td>Arithmetic mean</td><td>1.0</td><td>5.05</td><td>10.01</td><td>5.05</td><td>1.0</td><td>1.1</td><td>25.03</td><td>2.75</td><td>1.0</td></tr><tr><td>Geometric mean</td><td>1.0</td><td>1.0</td><td>0.63</td><td>1.0</td><td>1.0</td><td>0.63</td><td>1.58</td><td>1.58</td><td>1.0</td></tr><tr><td>Total time</td><td>1.0</td><td>0.11</td><td>0.04</td><td>9.1</td><td>1.0</td><td>0.36</td><td>25.03</td><td>2.75</td><td>1.0</td></tr></table>

• 当负载中各程序的执行百分比不同时，计算加权执行时间是一种方法，另一种方法是“归一化”。就是说，将执行时间对一台参考机器进行归一化，然后取其归一化执行时间的平均值。SPEC测试程序套件采用了该方法。

• 平均归一化时间既可表示为算术平均值，也可表示为几何平均值。

## 算术平均与几何平均

## • 算术平均值

• 算术平均值的权重与特定程序在特定机器上的执行时间成正比，所以权重不仅与该程序的执行频度有关，也与运行该程序的机器特性和输入数据相关。可能导致测试者把自己机器上运行最快的程序的输入量增到最大，以提高计算该程序平均值时的权重，干扰了真实结果

## • 几何平均值

• 小于算术平均值、与参考机无关、强调性能平衡。

• 可能导致硬件和软件设计者集中精力提高最易提高速度的软件的性能，而不是提高速度最慢的软件的性能。

## 龙芯CPU的SPEC CPU2000分值

<table><tr><td rowspan=2 colspan=1>SPEC程序</td><td rowspan=1 colspan=2>3A1000(1GHz)</td><td rowspan=1 colspan=2>3A2000（1GHz）</td></tr><tr><td rowspan=1 colspan=1>运行时间(秒)</td><td rowspan=1 colspan=1>分值</td><td rowspan=1 colspan=1>运行时间（秒）</td><td rowspan=1 colspan=1>分值</td></tr><tr><td rowspan=1 colspan=1>164.gzip</td><td rowspan=1 colspan=1>503</td><td rowspan=1 colspan=1>279</td><td rowspan=1 colspan=1>323</td><td rowspan=1 colspan=1>433</td></tr><tr><td rowspan=1 colspan=1>175. vpr</td><td rowspan=1 colspan=1>389</td><td rowspan=1 colspan=1>360</td><td rowspan=1 colspan=1>222</td><td rowspan=1 colspan=1>632</td></tr><tr><td rowspan=1 colspan=1>176.gcc</td><td rowspan=1 colspan=1>206</td><td rowspan=1 colspan=1>533</td><td rowspan=1 colspan=1>110</td><td rowspan=1 colspan=1>1003</td></tr><tr><td rowspan=1 colspan=1>181.mcf</td><td rowspan=1 colspan=1>480</td><td rowspan=1 colspan=1>375</td><td rowspan=1 colspan=1>195</td><td rowspan=1 colspan=1>925</td></tr><tr><td rowspan=1 colspan=1>186.crafty</td><td rowspan=1 colspan=1>166</td><td rowspan=1 colspan=1>604</td><td rowspan=1 colspan=1>122</td><td rowspan=1 colspan=1>822</td></tr><tr><td rowspan=1 colspan=1>197.parser</td><td rowspan=1 colspan=1>707</td><td rowspan=1 colspan=1>254</td><td rowspan=1 colspan=1>266</td><td rowspan=1 colspan=1>676</td></tr><tr><td rowspan=1 colspan=1>252.eon</td><td rowspan=1 colspan=1>159</td><td rowspan=1 colspan=1>815</td><td rowspan=1 colspan=1>141</td><td rowspan=1 colspan=1>924</td></tr><tr><td rowspan=1 colspan=1>253. perlbmk</td><td rowspan=1 colspan=1>418</td><td rowspan=1 colspan=1>431</td><td rowspan=1 colspan=1>279</td><td rowspan=1 colspan=1>644</td></tr><tr><td rowspan=1 colspan=1>254. gap</td><td rowspan=1 colspan=1>338</td><td rowspan=1 colspan=1>325</td><td rowspan=1 colspan=1>155</td><td rowspan=1 colspan=1>711</td></tr><tr><td rowspan=1 colspan=1>255.vortex</td><td rowspan=1 colspan=1>291</td><td rowspan=1 colspan=1>652</td><td rowspan=1 colspan=1>125</td><td rowspan=1 colspan=1>1520</td></tr><tr><td rowspan=1 colspan=1>256.bzip2</td><td rowspan=1 colspan=1>383</td><td rowspan=1 colspan=1>391</td><td rowspan=1 colspan=1>285</td><td rowspan=1 colspan=1>527</td></tr><tr><td rowspan=1 colspan=1>300.twolf</td><td rowspan=1 colspan=1>421</td><td rowspan=1 colspan=1>712</td><td rowspan=1 colspan=1>364</td><td rowspan=1 colspan=1>824</td></tr><tr><td rowspan=1 colspan=1>SPEC_INT2000</td><td rowspan=1 colspan=1></td><td rowspan=1 colspan=1>447</td><td rowspan=1 colspan=1></td><td rowspan=1 colspan=1>764</td></tr><tr><td rowspan=1 colspan=1>168.wupwise</td><td rowspan=1 colspan=1>338</td><td rowspan=1 colspan=1>473</td><td rowspan=1 colspan=1>123</td><td rowspan=1 colspan=1>1296</td></tr><tr><td rowspan=1 colspan=1>171.swim</td><td rowspan=1 colspan=1>1299</td><td rowspan=1 colspan=1>239</td><td rowspan=1 colspan=1>324</td><td rowspan=1 colspan=1>957</td></tr><tr><td rowspan=1 colspan=1>172.mgrid</td><td rowspan=1 colspan=1>1045</td><td rowspan=1 colspan=1>172</td><td rowspan=1 colspan=1>169</td><td rowspan=1 colspan=1>1062</td></tr><tr><td rowspan=1 colspan=1>173.applu</td><td rowspan=1 colspan=1>900</td><td rowspan=1 colspan=1>233</td><td rowspan=1 colspan=1>197</td><td rowspan=1 colspan=1>1067</td></tr><tr><td rowspan=1 colspan=1>177.mesa</td><td rowspan=1 colspan=1>244</td><td rowspan=1 colspan=1>574</td><td rowspan=1 colspan=1>156</td><td rowspan=1 colspan=1>896</td></tr><tr><td rowspan=1 colspan=1>178.galgel</td><td rowspan=1 colspan=1>507</td><td rowspan=1 colspan=1>572</td><td rowspan=1 colspan=1>143</td><td rowspan=1 colspan=1>2022</td></tr><tr><td rowspan=1 colspan=1>179.art</td><td rowspan=1 colspan=1>173</td><td rowspan=1 colspan=1>1504</td><td rowspan=1 colspan=1>97</td><td rowspan=1 colspan=1>2686</td></tr><tr><td rowspan=1 colspan=1>183. equake</td><td rowspan=1 colspan=1>457</td><td rowspan=1 colspan=1>285</td><td rowspan=1 colspan=1>96</td><td rowspan=1 colspan=1>1353</td></tr><tr><td rowspan=1 colspan=1>187.facerec</td><td rowspan=1 colspan=1>288</td><td rowspan=1 colspan=1>659</td><td rowspan=1 colspan=1>146</td><td rowspan=1 colspan=1>1306</td></tr><tr><td rowspan=1 colspan=1>188.ammp</td><td rowspan=1 colspan=1>538</td><td rowspan=1 colspan=1>409</td><td rowspan=1 colspan=1>274</td><td rowspan=1 colspan=1>803</td></tr><tr><td rowspan=1 colspan=1>189.lucas</td><td rowspan=1 colspan=1>716</td><td rowspan=1 colspan=1>279</td><td rowspan=1 colspan=1>181</td><td rowspan=1 colspan=1>1104</td></tr><tr><td rowspan=1 colspan=1>191.fma3d</td><td rowspan=1 colspan=1>550</td><td rowspan=1 colspan=1>382</td><td rowspan=1 colspan=1>203</td><td rowspan=1 colspan=1>1034</td></tr><tr><td rowspan=1 colspan=1>200.sixtrack</td><td rowspan=1 colspan=1>553</td><td rowspan=1 colspan=1>199</td><td rowspan=1 colspan=1>276</td><td rowspan=1 colspan=1>399</td></tr><tr><td rowspan=1 colspan=1>301.apsi</td><td rowspan=1 colspan=1>1159</td><td rowspan=1 colspan=1>224</td><td rowspan=1 colspan=1>235</td><td rowspan=1 colspan=1>1108</td></tr><tr><td rowspan=1 colspan=1>SPEC_FP2000</td><td rowspan=1 colspan=1></td><td rowspan=1 colspan=1>367</td><td rowspan=1 colspan=1></td><td rowspan=1 colspan=1>1120</td></tr></table>

## 龙芯CPU的SPEC CPU2006分值

• 3A2000使用境内40nm LL工艺，影响主频的提高

• 3A3000使用境外28nm 工艺，主频有所提高

<table><tr><td rowspan=2 colspan=1></td><td rowspan=1 colspan=3>单核性能</td><td rowspan=1 colspan=3>四核性能</td></tr><tr><td rowspan=1 colspan=1>SPEC INT2006</td><td rowspan=1 colspan=1>SPEC FP2006</td><td rowspan=1 colspan=1>STREAM(GB)</td><td rowspan=1 colspan=1>SPEC INT2006</td><td rowspan=1 colspan=1>SPEC FP2006</td><td rowspan=1 colspan=1>STREAM (MB)</td></tr><tr><td rowspan=1 colspan=1>LS 3A1000 （四核，1.0GHz）</td><td rowspan=1 colspan=1>2.7</td><td rowspan=1 colspan=1>2.5</td><td rowspan=1 colspan=1>0.30</td><td rowspan=1 colspan=1>9.0</td><td rowspan=1 colspan=1>7.7</td><td rowspan=1 colspan=1>0.71</td></tr><tr><td rowspan=1 colspan=1>LS 3A2000（四核，1.0GHz）</td><td rowspan=1 colspan=1>6.9</td><td rowspan=1 colspan=1>6.3</td><td rowspan=1 colspan=1>6.1</td><td rowspan=1 colspan=1>22.5</td><td rowspan=1 colspan=1>22.2</td><td rowspan=1 colspan=1>9.7</td></tr><tr><td rowspan=1 colspan=1>LS 3A3000（四核，1.5GHz）</td><td rowspan=1 colspan=1>11.1</td><td rowspan=1 colspan=1>10.1</td><td rowspan=1 colspan=1>8.8</td><td rowspan=1 colspan=1>36.2</td><td rowspan=1 colspan=1>32.9</td><td rowspan=1 colspan=1>13.2</td></tr><tr><td rowspan=1 colspan=1>VIAC-4600（四核，2.0GHz）</td><td rowspan=1 colspan=1>10.8</td><td rowspan=1 colspan=1>9.8</td><td rowspan=1 colspan=1>4.5</td><td rowspan=1 colspan=1>27.5</td><td rowspan=1 colspan=1>23.2</td><td rowspan=1 colspan=1>3.3</td></tr><tr><td rowspan=1 colspan=1>AMD K10（四核，1.5GHz）</td><td rowspan=1 colspan=1>11.3</td><td rowspan=1 colspan=1>11.3</td><td rowspan=1 colspan=1>4.5</td><td rowspan=1 colspan=1>36.6</td><td rowspan=1 colspan=1>34.0</td><td rowspan=1 colspan=1>6.0</td></tr></table>

## CPI及IPC

• 在指令系统确定后，系统结构设计者的主要目标就是降低CPI或提高IPC

• 平均CPI“Average Cycles per Instruction”

• CPI = (CPU Time \* Clock Rate) / Instruction Count = Cycles / Instruction Count

• Instruction Frequency

n CPU time = Cycle Time × ∑ CPI , × I j 1j = Cycle Time × CPI × Instructio n Count

$$
{ \mathrm { C P I ~ } } = \sum _ { j = 1 } ^ { n } { \mathrm { C P I ~ } } _ { j } \times { \mathrm { F } } _ { j } \quad { \mathrm { ~ w h e r e ~ } } \quad \mathrm { F } _ { j } = { \frac { \mathrm { I } _ { j } } { { \mathrm { I n s t r u c t i o } } \quad { \mathrm { n ~ C o u n t } } } }
$$

## 计算CPI的例子

Base Machine (Reg / Reg)

<table><tr><td>Op</td><td>Freq</td><td>Cycles CPI(i)</td><td>(% Time)</td></tr><tr><td>ALU</td><td>50%</td><td>1 .5</td><td>(33%)</td></tr><tr><td>Load</td><td>20%</td><td>2 .4</td><td>(27%)</td></tr><tr><td>Store</td><td>10%</td><td>2 .2</td><td>(13%)</td></tr><tr><td>Branch</td><td>20%</td><td>2 .4</td><td>(27%)</td></tr><tr><td></td><td></td><td>1.5</td><td></td></tr></table>

Typical Mix

## （二）计算机的成本

## • 性能价格比中的价格因素

## • 成本和性能价格比的关系比较复杂

• 超级计算机：不计成本，只追求性能

• 嵌入式应用：为降低功耗和成本，可以牺牲一部分性能

• 介于两者之间，比如PC机，工作站，服务器等：追求性能价格比的最优设计

## • R&D的成本

• 4%-12%

• 15%-20%

## 影响成本的因素

• Learning Curve：生产成本降低

• Volume：加速学习过程、降低一次性成本

• Commodities ：竞争、量的增加

![](images/LEC01_计算机系统结构基础/7f18fe5452af373db0008cac989038b154fe4dd8c26800de49fa09d597f189d9.jpg)  
FIGURE 1.5 Prices of six generations of DRAMs (from 16Kb to 64 Mb) over time in 1977 dollars, showing the learning curve at work. A 1977 dollar is worth about \$2.95 in 2001; more than half of this inflation occurred in the five-year period

![](images/LEC01_计算机系统结构基础/0147d65c559b6e6b1db8ffce2dec25f48d3714ffdb3d9806c3635fc9bd997fef.jpg)  
FIGURE 1.6 The price of an Intel Pentium Ill at a given frequency decreases over time as yield enhancements decrease the cost of good die and competition forces price reductions. Data courtesy of Microprocessor Report, May

## 芯片的成本

$$
\begin{array} { r l r l r l } & { \frac { \mathrm {  ~ \pi ~ } } { \mathrm {  ~ \pi ~ } } \underset { b \in \mathcal { J } } { \boxed { \mathrm {  ~ \hat { k } ~ } } } \frac { \mathrm {  ~ \hat { k } ~ } } { \mathrm {  ~ \hat { k } ~ } } \frac { \mathrm {  ~ \hat { k } ~ } } { \mathrm {  ~ \hat { k } ~ } } \frac { \mathrm {  ~ \hat { k } ~ } } { \mathrm {  ~ \hat { k } ~ } } \frac { \mathrm {  ~ \hat { k } ~ } } { \mathrm {  ~ \hat { k } ~ } } \frac { \mathrm {  ~ \hat { k } ~ } } { \mathrm {  ~ \hat { k } ~ } } \frac { \mathrm {  ~ \hat { k } ~ } } { \mathrm {  ~ \hat { k } ~ } } } & & { = \frac { \boxplus \boxdot { \hat { \phi } } \ddot { \hat { k } } \mathrm {  ~ \hat { k } ~ } \hat { \mathcal { J } } \ddot { \mathcal { K } } } { \boxed { \hat { k } } \hat { \hat { k } } \hat { \mathcal { J } } } \frac { \mathrm {  ~ \hat { k } ~ } } { \mathrm {  ~ \hat { k } ~ } } } & & { + \boxed { \dot { \phi } } \ddot { \hat { k } } \dot { \hat { \mathcal { K } } } \hat { \mathcal { J } } \ddot { \mathcal { K } } \hat { \mathcal { K } } } \\ & { } & & { \frac { \Xi \dot { \mathcal { J } } \ddot { \mathcal { K } } } { \mathrm {  ~ \hat { k } ~ } } \frac { \boxed { \mathrm {  ~ \hat { k } ~ } } } { \mathrm {  ~ \hat { k } ~ } } \frac { \boxed { \hat { \phi } } \ddot { \hat { k } } } {  \hat { k } } \frac { \boxed { \hat { \phi } } \ddot { \hat { k } } } {  \hat { k } } } \end{array}
$$

$$
\begin{array} { r l r }  \frac { \underset { \mathrm { H } } { \mathrm { H } } \underset { \mathrm { H } } { \mathrm { H } } \underset { \mathrm { H } } { \mathrm { H } } \underset { \mathrm { H } } { \mathrm { H } } \underset { \mathrm { H } } { \mathrm { H } } \underset { \mathrm { H } } { \mathrm { H } } \underset { \mathrm { H } } { \mathrm { H } } } &  = \frac { \underset { \mathrm { H } } { \mathrm { H } }  \frac { \mathrm { H } } { \mathrm { H } }  \underset { \mathrm { H } } { \mathrm { H } }  \frac { \mathrm { H } } { \mathrm { H } }  \underset { \mathrm { H } } { \mathrm { H } }  \frac { \mathrm { H } } { \mathrm { H } }  \underset { \mathrm { H } } { \mathrm { H } }  \frac { \mathrm { H } } { \mathrm { H } }  \underset { \mathrm { H } } { \mathrm { H } } } & { \times \underset { \mathrm { H } } { \mathrm { H } }  \frac { \mathrm { H } } { \mathrm { H } }  \underset { \mathrm { H } } { \mathrm { H } } \underset { \mathrm { H } } { \mathrm { H } } \underset { \mathrm { H } } { \mathrm { H } } \underset { \mathrm { H } } { \mathrm { H } }  \underset { \mathrm { H } } { \mathrm { H } } } \end{array}
$$

$$
\begin{array} { r l r l r l } & { \langle \vec { \mathbb { E } } \rangle \langle \hat { \frac { \rho } { \rho \mathrm { H } } } | \vec { \mathbb { E } } | \hat { \frac { \rho \mathrm { H } } { \hbar } } | \hat { \frac { \rho \mathrm { H } } { \hbar } } | \hat { \frac { \mathrm { H } } { \hbar } } \vec { \mathbb { H } } \rangle } & & { = } & & { \frac { \pi \ ( \frac { \mathrm { H } } { \mathrm { H } } | \vec { \mathbb { E } } | \hat { \mathbb { H } } ) \frac { \vec { \mathrm { H } } \vec { \mathrm { E } } \vec { \mathrm { I } } \vec { \mathrm { T } } } { \mathrm { H } } } { \mathrm { H } } } & & { \langle \vec { \mathbb { H } } \rangle - \frac { 2 } { \pi } - \frac { \pi \times \frac { \mathrm { H } } { \mathrm { H } } | \vec { \mathbb { E } } | \vec { \mathrm { H } } \vec { \mathrm { J } } | \vec { \mathrm { H } } \vec { \mathrm { T } } } { \sqrt { 2 \cdot \mathrm { H } \mathrm { H } } \frac { \vec { \mathrm { H } } \vec { \mathrm { H } } \vec { \mathrm { H } } \vec { \mathrm { T } } } { \mathrm { H } } } } \end{array}
$$

$$
\begin{array} { r l r l r l } { \frac { \Pi } { \mathrm { H e l } } \xrightarrow { \mathrm { H e } } \Pi \frac { \sin \mathrm { ~ E ~ i ~ } \lambda \operatorname { g r } } { \mathrm { H e } \lambda \Pi \sin \mathrm { ~ \frac { 1 } { \mathrm { H } } ~ } } } & { } & { = \frac { \Pi } { \mathrm { H e l } } \bigl | \widehat { \xi } \bigr | \widehat { \xi } \bigr | \widehat { \eta } \widehat { \xi } \bigr | \frac { \sin \mathrm { ~ \frac { 1 } { \mathrm { H } } \lambda \mathrm { ~ H } } } { \sin \mathrm { ~ \frac { 1 } { \mathrm { H } } ~ } } } & { \times } &  \biggr ( 1 + \frac { \frac { \mathrm { H e l } } { \mathrm { H e l } } \bigl ( \mathrm { H } \bigr ) \mathrm { H e } \lambda \mathrm { ~ \frac { 1 } { \mathrm { H } } \lambda \mathrm { ~ \frac { H } { \mathrm { H } } \lambda \mathrm { ~ \frac { H } { H } } \bigr [ \mathrm { H } \bigr ] \frac { \sin \mathrm { ~ \frac { 1 } { \mathrm { H } } \lambda \mathrm { ~ \frac { 1 } { H } } } } { \sin \mathrm { ~ \frac { 1 } { \mathrm { H } } } } } \bigl | \xi \bigr | \bigr ] } { \alpha } } \end{array} \biggr ) ^ { - \alpha }
$$

• 封装成本跟功耗、引脚数目、材料相关

• 90nm工艺下每个12英寸晶圆的成本在3000-6000美元之间

• a是衡量工艺复杂程度的参数，在目前工艺下约为4

• 单位面积的缺陷数目与工艺相关，在目前的工艺下约为：0.4-0.8/平方厘米 48

## 晶圆与晶片

![](images/LEC01_计算机系统结构基础/29014122e54368a55436107c4c03fd2e937d19805d78ee319197ff5105ac3b5b.jpg)

![](images/LEC01_计算机系统结构基础/7232942949e15763a1dd1f32a3a2f49c3488453301cdb272881789d25057b619.jpg)

![](images/LEC01_计算机系统结构基础/b4135e1c9f1f806bc57d68263bbe53c208b9ec1a2470d774e2be2eab6e94467e.jpg)

![](images/LEC01_计算机系统结构基础/591eef1956025b983c5e0ce080656a0a2f6372fe57a057e591185c080526e117.jpg)

## 例：龙芯2F的硅片成本

• 龙芯2F面积为43平方毫米

• 晶片成品率 $\mathbf { \mu } = ( 1 + \mathbf { b } ^ { * }$ 晶片面积 $/ \mathbf { a } ) ^ { - \mathbf { a } } = 7 8 \%$

• A为衡量复杂度的参数，设为4

• B为单位面积缺陷数，设为0.6

• 每个12寸晶圆的晶片数 ＝ (晶圆的面积/晶片的面积)－(晶圆的周长 $/ ( 2 ^ { * }$ 晶片面积) $\mathbf { \vec { \mu } } ^ { 1 / 2 } ) = \mathbf { 1 } 5 \mathbf { 9 } 2$

• 好的晶片数为1242个

• 设90nm的12寸晶元成本为3000美元

• 每个2F的晶元成本为2.4美元

## 如何控制集成电路成本

• 生产流程决定晶圆的成本、成品率以及单位面积的残次品数目，设计者唯一能够控制的是晶片的面积。（晶片成本增长的速度和晶片面积增长速度的4次方成正比关系）

• 通过晶片所包含的功能和I/O管脚数目来控制晶片的大小

• 通过“冗余”设计提高成品率，如片内RAM的冗余设计

• 控制封装、测试的成本

• 对于低产量（少于100万)的产品，掩模成本也是不可忽视的。采用可配置逻辑或选取一些门阵列来降低掩模成本。

## （三）计算机的功耗

![](images/LEC01_计算机系统结构基础/4945ebb9d32df715bbce8f5cd6550afccf85a48cdaaf0f7f68a37234c0b3e7f3.jpg)  
(a) 动态电流（翻转电流和短路电流)

![](images/LEC01_计算机系统结构基础/5999de521b5534780749a5eeee0389443857d2b27c28795aff0c6b81a5fc4c2d.jpg)  
(b) 漏电电流

$$
\begin{array} { r } { { \mathbb { P } } _ { \mathrm { t o t a l } } = { \mathbb { P } } _ { \mathrm { s w i t c h } } + { \mathbb { P } } _ { \mathrm { s h o r t } } + { \mathbb { P } } _ { \mathrm { l e a l c a g e } } } \end{array}
$$

## 动态功耗

• 翻转功耗

$$
\mathrm { P _ { s w i t h } } = \mathrm { C _ { o u t } V _ { d d } } ^ { 2 } \mathrm { f _ { c l k } } / 2
$$

## • 短路功耗

输入信号transition时间不为0--〉P管和N管同时打开造成电源地短路

输入transition比输出transition快，则短路功耗小，反之则大。

![](images/LEC01_计算机系统结构基础/142423560e7bdabb8133cab8b262a5a2ff89a9042d3441b2dc220212fac5d41c.jpg)

## CMOS的静态功耗

## • 在90nm以后漏电功耗比较突出

• 栅氧太薄、沟道太短、域值电压太低

• 亚阈值漏电（sub-threshold leakage）

• 源 <--> 漏

• 栅漏电（gate leakage）

• 栅 <--> 源

• 栅 <--> 漏

• 反相PN结漏电（junction leakage）

• 源 <--> 衬底

• 漏 <--> 衬底

## 低功耗优化方法

## • 优化对象

• 动态功耗优化

• 静态功耗优化

## • 优化层次

• 结构级：多发射vs. 单发射；关闭不用的模块

• 逻辑级：串行进位vs. 并行进位加法器

• 电路级：动态vs. 静态电路

• 工艺级：使用高性能vs. 低功耗晶体管

## 计算机体系结构的发展趋势

# 计算机体系结构的演变

## • 1950-60年代：Computer Arithmetic

• 受工艺限制，计算机结构比较简单

• 主要研究加、减、乘、除：先行进位加法、Booth乘法算法

• 现在运算已经不是计算机结构研究重点，重点是数据搬运

## • 1970-80年代：Instruction Set Architecture

• 对应用的认识不断深入，提出RISC结构

• 1990年代后：CPU, Memory, I/O, Multiprocessors……

• 纵向：向上突破了软硬件界面，需要考虑软硬件的紧密协同（如二进制翻译、虚拟机）；向下突破了逻辑设计和工艺实现的界面，需要从晶体管的角度考虑结构设计

• 横向：网络就是计算机

## 计算机体系结构发展的“双动力”

## • 半导体工艺技术和计算机体系结构技术互为动力

• 半导体工艺水平提高为计算机系统的设计提供了更多更快的晶体管来实现更多功能、更高性能的系统，如TLB、流水线、多发射

• 计算机体系结构发展是半导体技术发展的直接动力。世界上最先进工艺都用于生产CPU，为CPU厂家所拥有（如IBM和Intel）

## • 应用需求是计算机体系结构发展的持久动力

• 最早计算机都是用于科学工程计算，只有少数人能够用

• 1980年代IBM把计算机摆到桌面，大大促进了计算机工业发展

• 本世纪初网络计算的普及又一次促进了计算机工业的发展

## • 主要动力：2010年代前工艺技术，2010年代后应用需求

• Wintel不断发明应用升级计算机：DOS、Windows、Office、游戏

• 随着基础软硬件的成熟，IT产业的主要创新来自应用创新

## （一）摩尔定律支撑计算机发展

• 摩尔定律：晶体管数目每18-24个月翻一番；同样晶体管数量的芯片价格下降一倍，现在买一颗大米的钱可以买100-1000只晶体管

![](images/LEC01_计算机系统结构基础/a06d9bce516789b9b727b9cf531182f4f29cfc9fe985b5982ff0396905fa1d45.jpg)

## 第一代到第四代：摩尔定律与结构进步

• 第一代：电子管计算机（1946-1958）：每秒几千到几万次• 冯诺依曼结构

• 第二代：晶体管计算机（1958-1964）：每秒几十万次

• 高级程序语言出现：FORTRAN、COBOL等

• IBM7094、CDC1604等

• 第三代：中小规模IC计算机（1964-1975）：每秒几百万次• 操作系统逐步成熟、小型机出现

• IBM360、PDP11、VAX11

• 第四代：大规模IC计算机（1975-）：每秒亿次以上

• 微处理器出现：Intel, AMD......

• 形成Wintel体系

![](images/LEC01_计算机系统结构基础/58d83114416f36524357f8837be466df03623cf7477dda529247879dc19fe797.jpg)  
第一台电子管计算机ENIAC(1946)

![](images/LEC01_计算机系统结构基础/70dee192f0db585d04563ec3a18cd05e5da84c1edbc1a286e77188f0e1e04f59.jpg)  
第一台大型电子管计算机,IBM701(1952)

![](images/LEC01_计算机系统结构基础/8124ec8ca89428d01fef6195fb7ea828764973c1548d4c5b69dd1fd3ab3cd229.jpg)  
第二代晶体管计算机,CDC1604(1960)

![](images/LEC01_计算机系统结构基础/ce76a795c6b3611dcb0ff7442be7fd28ce7f867f0c1b5315f2c469bf278666af.jpg)

![](images/LEC01_计算机系统结构基础/9e2847c1555fbe057e72fe29ec4b38c0fb066da5e08a5996018a4b238d853b16.jpg)

![](images/LEC01_计算机系统结构基础/5dda9c19de0cba758a8cddb8c55213e8306e18f1a1f4a9f9b142afe3d475b224.jpg)  
第一个晶体管, Bell Labs(1948)  
第一个集成电路, Bipolar logic1960’s  
第一颗微处理器, Intel 4004(1971)

![](images/LEC01_计算机系统结构基础/95b38da8009c8334ae52cfd3f4c33cd3d12d21d7c1912e10907b84b838df77b9.jpg)  
第一台小型计算机DEC PDB-8 (1964)

![](images/LEC01_计算机系统结构基础/33ccc07da95650fdf4a6fc785b73cba981cb2efdca5c62d81c9bfd2ef9112b5c.jpg)  
第三代集成电路计算机IBM 360 (1964)

![](images/LEC01_计算机系统结构基础/3f34e42b9dbff921ea5c1ae08c410ec910cee32a5411162444d9bf611e1c345a.jpg)  
16位微处理器 Intel 8086 (1978)

![](images/LEC01_计算机系统结构基础/45bd3e5018b56fe8baf9c447edb41cecb3865b99ba3d496a019d5b8d9e7c56cb.jpg)  
32位微处理器Intel 80386 (1985)

![](images/LEC01_计算机系统结构基础/e8ac883357e7c79b5b9f894149d5c5a9f8fc2087e9d602397c1d2ddb05876b88.jpg)  
第四代大规模集成电路计算机IBM 4300 (1979)

![](images/LEC01_计算机系统结构基础/c3d186a157a2f45dab76d3842f218a18e7dad57eded4c094522b4c906abb9238.jpg)  
64位微处理器AMD K8 (2003)

## 摩尔定律与系统结构

## • 第一阶段：晶体管不够用

• 计算机由很多独立芯片构成

• 计算机结构受限于晶体管数目不够

## • 第二阶段：存储器速度太慢

• 集成度提高，微处理器蓬勃发展

• 存储容量指数增加，但访存速度增加缓慢

• Cache占多达80%的晶体管

## • 第三阶段：晶体管越来越多而“难”用

• 设计验证能力提高与晶体管增加形成剪刀差

• 功耗问题突出、连线成为主要矛盾

• 不得已向多核发展

## CMOS工艺正在面临物理极限

• 2000年前，CMOS工艺尺寸不断缩小，速度不断提高，功耗不断降低；

2000年后，器件特性的变化和芯片的功耗密度成为主要的挑战

• 随着线宽尺寸的不断缩小，CMOS的方法面临着原子和量子机制的边界

• 可制造性问题突显，片内偏差（On Chip Variation）问题突出

• 65nm的栅氧厚度已经降低至1.2纳米（约为5个硅原子层），漏电流急剧增加。

• 近几年摩尔定律延续采取的新技术

• 90/65nm工艺采用了应力硅、SOI、铜互连、低k介电材料等多项新技术

• 高k介质和金属栅技术打通了通往32/22nm的通路：采用高k介质（SiO2的k为3.9，高k材料为20以上）相当于提升栅极有效厚度，使漏电流下降到10%以下

• Intel最近实现了3D晶体管，为摩尔定律继续延续注入了新活力

• 但2020年前后晶体管尺寸难以进一步缩小已经成为共识

• 会不会有新材料及新器件技术取代CMOS？

• 硅的平台不可能被取代，但硅平台上生长的器件会不断改进：如碳纳米管

## （二）计算机应用与体系结构

## • 高性能机：Performance per second

• 人类对科学和工程计算的追求是永无止境的

• 从PFLOPS到EFLOPS，从通用回归专用

## • 个人计算机：Performance per dollar

• 小鱼吃大鱼（大中小型机），催生了CPU

• 技术驱动：微结构和工艺技术相得益彰，Wintel“发明”应用

## • 移动智能终端：Performance per watt

• 没有取代PC和服务器，而是互为补充

• 应用驱动：基础软硬件技术趋于成熟，主要的创新来自应用模式

• 服务器端，通过在片内集成更多的处理器核来提高性能；终端集成在CPU上的功能越来越多，形成片上系统（SOC）65

## 计算机系统发展趋势

## • 基础硬件趋于成熟

• 摩尔定律发展速度放缓，并将在2020年前后遭遇物理极限

• CPU在主频、功耗、核数等方面遇到了障碍，更新速度变慢；IntelCPU单核性能在2010-2012年间逼近“天花板”

• 新材料不会替代晶体管，而是对晶体管的补充

## • 应用创新方兴未艾

• 云计算和新型移动终端的兴起改变了传统信息化平台的应用模式

• IT产业的商业模式在经历了从IBM时代的纵向整合模式到Intel时代的横向整合模式后，正重新经历从横向到纵向的螺旋式上升过程

## • 硅平台成为应用创新的重要平台

• 通用CPU片内将集成专用处理单元（GPU/众核、智能/安全处理器等），在晶体管层面与应用结合（原来主要在软件层面与应用结合）

## （三）计算机体系结构发展中碰到的“墙”

## • 1980’s：存储墙

• CPU变快，内存只变大不变快

• 80%的晶体管用于片内高速缓存等

## • 2000’s：功耗墙

• 以Intel放弃4GHz的Pentium IV为标志，终止复杂的高主频设计

• 多核设计成为主流

## • 未来还有可能碰到的“墙”

• 带宽墙：“茶壶里倒饺子”（性能和带宽1-2FLOPS:1BPS的关系）

• 成本墙：太贵了做不起（目前只剩Intel、IBM、TSMC三家）或用不起（10nm以后单片成本反而增加）

• 应用墙：16核以上的CPU卖给谁？量大面广的应用需要多少核？

• 若克服不了上述“墙”，通用CPU性能提高的摩尔定律到2015年即告终止

## 三维堆叠和光互连技术克服带宽墙？

![](images/LEC01_计算机系统结构基础/866f454e19c818f4276d1a63c779d120cd47aa163da9746dc35d5ea26aa8e080.jpg)  
Figure 9: Three dimensional interconnect with stacking

![](images/LEC01_计算机系统结构基础/989e8cc31216df7879d2ac70fc7f8f9fc6166c4fdcd5219d4904151ad32c2cd7.jpg)

![](images/LEC01_计算机系统结构基础/793df7d0cdcb39a994ef90e2e9c23831eaad9102983bb2fefd5681b596aea345.jpg)  
Figure 10: Assembly of 3D memory

![](images/LEC01_计算机系统结构基础/d7c8e84d5f17e1c744c0ff36599d0bb736e59543fe0f7868f8847f9b10934432.jpg)

# 未来可能会流行的CPU结构

## • 多核 + 向量处理 ：商业主流结构

• 典型：Sandy Bridge, Bulldozer, Power7, BG/Q……..

• 向量的位宽：64 / 128 / 256 / ……

• 众核：同构的基于分片的多核（tile based）

• 典型：GPU, Tile64

• 处理器核的个数：64 / 128 / 512 / 1024

• 带有协处理器的异构多核

• 典型：CELL

• 通用处理器＋专用的协处理器

• 多核+向量处理+专用处理器可能是未来主流结构

![](images/LEC01_计算机系统结构基础/e314966e2eecdbad7ab1025581b7e5bb65bc172fe199198194a4942bd6f917cd.jpg)

## CELL

![](images/LEC01_计算机系统结构基础/e651f8aae593ad3567f4ca4881218f55ac772ff13d75bb4dc49e5049a4d2d5e0.jpg)

![](images/LEC01_计算机系统结构基础/9744d0b8d37fbe759664e6a87bfde9a36978b9547e7cdef20afe8abd38893fb8.jpg)

## 计算机体系结构的设计原则

## 计算机体系结构设计的基本原则

• 计算机体系结构发展很快，但在发展过程中遵循一些基本原则，这些原则包括

• 平衡性：结构设计要统筹兼顾

• 局部性：结构设计要重点突出

• 并行性：人多力量大，开发各个层次的并行性

• 虚拟化：自己麻烦点，让用户好用点

## （一）平衡设计

## • 木桶原理

• 木桶所盛的水量由最短的板决定

• 一个结构最终体现出的性能受限于其瓶颈部分

## • 计算机是个复杂系统，影响性能的因素很多

• 例如，点击浏览器比较卡顿，一般不是CPU性能不够，可能是内存带宽，硬盘或网络带宽，GPU性能，或者是CPU和GPU之间数据传输不顺，等等。

• 又如，Cache命中率和转移猜测命中率是微结构研究重点，但微结构中影响性能的因素非常复杂，有关队列（ROB、发射队列、重命名寄存器、访存队列、失效队列等）项数与各级Cache失效延迟需平衡设计，确保一级和二级Cache失效不引起流水线堵塞

# 访存和计算的平衡设计

## • 经验定律：为保持通用性，峰值浮点运算速度（MFLOPS）和峰值访存带宽（MB/s）为1:1左右

<table><tr><td rowspan=1 colspan=1>CPU</td><td rowspan=1 colspan=1>年代</td><td rowspan=1 colspan=1>主频</td><td rowspan=1 colspan=1>SIMD</td><td rowspan=1 colspan=1>GFLOPS</td><td rowspan=1 colspan=1>GB/s</td><td rowspan=1 colspan=1>含SIMD比例</td><td rowspan=1 colspan=1>无SIMD比例</td></tr><tr><td rowspan=1 colspan=1>DEC A1pha 21264</td><td rowspan=1 colspan=1>1996</td><td rowspan=1 colspan=1>600MHz</td><td rowspan=1 colspan=1></td><td rowspan=1 colspan=1>1.2</td><td rowspan=1 colspan=1>2.0</td><td rowspan=1 colspan=1>0.60</td><td rowspan=1 colspan=1>0.60</td></tr><tr><td rowspan=1 colspan=1>AMD K7 Athlon</td><td rowspan=1 colspan=1>1999</td><td rowspan=1 colspan=1>700MHz</td><td rowspan=1 colspan=1></td><td rowspan=1 colspan=1>1.4</td><td rowspan=1 colspan=1>1.6</td><td rowspan=1 colspan=1>0.88</td><td rowspan=1 colspan=1>0.88</td></tr><tr><td rowspan=1 colspan=1>Intel Pentium III</td><td rowspan=1 colspan=1>1999</td><td rowspan=1 colspan=1>600MHz</td><td rowspan=1 colspan=1></td><td rowspan=1 colspan=1>0.6</td><td rowspan=1 colspan=1>0.8</td><td rowspan=1 colspan=1>0.75</td><td rowspan=1 colspan=1>0.75</td></tr><tr><td rowspan=1 colspan=1>Intel Pentium IV</td><td rowspan=1 colspan=1>2001</td><td rowspan=1 colspan=1>1.5GHz</td><td rowspan=1 colspan=1></td><td rowspan=1 colspan=1>3.0</td><td rowspan=1 colspan=1>3.2</td><td rowspan=1 colspan=1>0.94</td><td rowspan=1 colspan=1>0.94</td></tr><tr><td rowspan=1 colspan=1>Intel Core2 E6420 X2</td><td rowspan=1 colspan=1>2007</td><td rowspan=1 colspan=1>2.8GHz</td><td rowspan=1 colspan=1>128位</td><td rowspan=1 colspan=1>22.4</td><td rowspan=1 colspan=1>8.5</td><td rowspan=1 colspan=1>2.64</td><td rowspan=1 colspan=1>1.32</td></tr><tr><td rowspan=1 colspan=1>AMD K10 Phenom II X4 955</td><td rowspan=1 colspan=1>2009</td><td rowspan=1 colspan=1>3.2GHz</td><td rowspan=1 colspan=1>128位</td><td rowspan=1 colspan=1>51.2</td><td rowspan=1 colspan=1>21.3</td><td rowspan=1 colspan=1>2.40</td><td rowspan=1 colspan=1>1.20</td></tr><tr><td rowspan=1 colspan=1>Intel Nehalem X5560</td><td rowspan=1 colspan=1>2009</td><td rowspan=1 colspan=1>2.8GHz</td><td rowspan=1 colspan=1>128位</td><td rowspan=1 colspan=1>44.8</td><td rowspan=1 colspan=1>32.0</td><td rowspan=1 colspan=1>1.40</td><td rowspan=1 colspan=1>0.70</td></tr><tr><td rowspan=1 colspan=1>IBM Power8</td><td rowspan=1 colspan=1>2014</td><td rowspan=1 colspan=1>5.0GHz</td><td rowspan=1 colspan=1>128位</td><td rowspan=1 colspan=1>480.0</td><td rowspan=1 colspan=1>230.4</td><td rowspan=1 colspan=1>2.08</td><td rowspan=1 colspan=1>1.04</td></tr><tr><td rowspan=1 colspan=1>AMD Piledriver Fx8350</td><td rowspan=1 colspan=1>2014</td><td rowspan=1 colspan=1>4.0GHz</td><td rowspan=1 colspan=1>256位</td><td rowspan=1 colspan=1>128.0</td><td rowspan=1 colspan=1>29.9</td><td rowspan=1 colspan=1>4.29</td><td rowspan=1 colspan=1>1.07</td></tr><tr><td rowspan=1 colspan=1>Intel Skylake E3-1230 V5</td><td rowspan=1 colspan=1>2015</td><td rowspan=1 colspan=1>3.4GHz</td><td rowspan=1 colspan=1>256位</td><td rowspan=1 colspan=1>217.6</td><td rowspan=1 colspan=1>34.1</td><td rowspan=1 colspan=1>6.38</td><td rowspan=1 colspan=1>1.60</td></tr><tr><td rowspan=1 colspan=1>龙芯3A2000</td><td rowspan=1 colspan=1>2015</td><td rowspan=1 colspan=1>1.0GHz</td><td rowspan=1 colspan=1>-</td><td rowspan=1 colspan=1>16.0</td><td rowspan=1 colspan=1>16.0</td><td rowspan=1 colspan=1>1.00</td><td rowspan=1 colspan=1>751.00</td></tr></table>

## Amdahl定律

## • Amdahl定律：关注短板

• 通过使用某种较快的执行方式所获得的性能的提高，受可使用这种较快执行方式的时间所占的百分比例的限制

• 例如：浮点功能单元执行性能提高2倍；但是仅有10%的浮点指令，则加速比为 $S p e e d \mathsf { u p } _ { o v e r a l l } = \ 1 \div 0 . 9 5 = 1 . 0 5 3$

$$
\begin{array} { r l } { \mathsf { E x T i m e } \quad _ { n e w } } & { = \mathsf { E x T i m e } \quad _ { \mathsf { o l d } } \times \left[ \left( 1 - \mathsf { F r a c t i o n } \quad _ { \mathsf { e n h a n c e d } } \quad \right) + \underbrace { \mathsf { F r a c t i o n } \quad _ { \mathsf { e n h a n c e d } } } _ { \mathsf { S p e e d u p } \quad _ { \mathsf { e n h a n c e d } } } \right] } \\ { \mathsf { S p e e d u p } \quad _ { \mathsf { o v e r o l l } } } & { = \underbrace { \mathsf { E x T i m e } \quad _ { \mathsf { o l d } } } _ { \mathsf { E x T i m e } \quad _ { \mathsf { n e w } } } = \underbrace { 1 } _ { \left( 1 - \mathsf { F r a c t i o n } \quad _ { \mathsf { o n h a n c e d } } \quad \right) + \underbrace { \mathsf { F r a c t i o n } \quad _ { \mathsf { e n h a n c e d } } } _ { \mathsf { S p e e d u p } \quad _ { \mathsf { e n h a n c e d } } } } } \end{array}
$$

## （二）开发局部性

## • 局部性是事物一个普遍存在的性质

• 一个人认识宇宙的范围受限于光速和人的寿命

• 一个人只能认识有限的人，其中天天打交道的熟悉的人更少

• 局部性在计算机中普遍存在，是计算机性能优化的基础。

## • 计算机中的局部性 事件

• 指令局部性：指令顺序执行，循环体中的指令

• 访存局部性：时间局部性和空间局部性

• 转移局部性：同一条转移指令经常往同一个方向跳转

• Cache、TLB、预取、转移猜测

• 当结构设计基本平衡以后，优化性能要抓主要矛盾，重点改进最频繁发生事件的执行效率

## （三）开发并行性

## • 指令级并行

• 是过去的20年里体系结构设计者提升性能的主要途径

• 时间并行性：指令流水线

• 空间并行性：SuperScalar（Out-of-Order）和EPIC（编译器优化）

• 进一步挖掘指令级并行的空间不大

## • 数据级并行：SIMD

• 向量机、SSE多媒体指令

• 作为指令级并行的有效补充，在高性能计算及流媒体等领域发挥重要作用，在专用处理器中应用较多

## • 线程级并行

• 线程级并行大量存在于Internet应用

## （四）虚拟化

## • 虚拟化：应用和实现的“桥梁”

• 用起来是这样的，实际上是那样的

• 逻辑上是这样的，物理上是那样的

• 宁愿自己多费点事，也要用尽量为用户提供一个好用的接口

## • 计算机中的“桥梁”

• 操作系统对虚拟地址空间的支持（CPU中实现TLB）（特优）

• 多发射在维持串行编程模型的情况下提高了速度（优）

• 多线程和虚拟机技术在单一硬件上虚拟出多个CPU（优）

• Cache在维持一维的地址空间的情况下提高了速度（良）

• Cache一致性协议在分布存储的情况下提供统一编程空间（一般）

## 作 业

## • 增加2题：

• 在一台个人计算机上进行SPEC CPU2000单核性能的测试，分别给出无编译优化和编译优化选项为-O2的测试报告。

• 分别在苹果手机、华为手机及X86-Windows计算机上测试Octane分值，并简单评述