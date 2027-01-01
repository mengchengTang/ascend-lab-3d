# 看懂抽屉、端口和带宽

## 从链路定位到同一只抽屉

在 [Atlas 850E 64 卡](https://mengchengtang.github.io/ascend-lab-3d/?v=44#850e-64) 的「链路查看」中选择「柜内总线」，切到 R01、N01、上 05、P2。橙线落在上层 A2 抽屉前面板第 02 口。点击终点查看插座，改选 P3 后从拆解页点回同一张卡，端口仍为 P3。

每个节点有上下两个四卡抽屉，A1 为 01–04，A2 为 05–08。P1–P4 是组内示例编号。32、64 卡配置的 P4 保留插座，示例中未分配路径。通信演示将两个抽屉展开，便于追踪跨层通信。

在 [850E 768 卡](https://mengchengtang.github.io/ascend-lab-3d/?v=44#850e-768) 中，先看计算节点到 Box B 的 ACC 接入，再看 Box B 到 Box C 的光纤汇聚。柜位、逐口配对和流量均为教学示例。

[查看 950 互联刀片的四口分组](pic.md)

## 在 Atlas 650E 上追踪跨机对端

打开 [Atlas 650E 双机](https://mengchengtang.github.io/ascend-lab-3d/?v=44#650e-16)，点「双机直连」，选择 N01 卡 08 和 N02 卡 01。橙线从 N01 上层 A2 连接到 N02 下层 A1。四个抽屉各有一条逻辑对端数字条，64 组跨机配对与每台服务器的 32 个 UB 接口分开显示。示意线的数量和路径不能用来推断物理接线。

点击 N01 或 N02 单独查看面板，返回概览时保留 A、B 两组线束的开关状态。在「拆解设备」中单独查看 NPU 或 CPU 抽屉，切换俯视和正视可查看对应的部件标注。板件相对位置参考[华为 Atlas 650E 三维展示](https://info.support.huawei.com/computing/tools/server-3d/enterprise/detail?domainId=2&zipUrl=portal/display/atlas650e/atlas650e.gltf)中的 UB8 示例，选件以实际配置为准。混合硬盘的 RAID 卡要求见[昇腾产品规格](https://www.hiascend.com/cn/hardware/ai-server/650e)。

## 三种容易混淆的读数

| 界面 | 读法 |
| --- | --- |
| 芯片拆解 | UB0 和 UB1 表示向量计算单元的本地存储 Unified Buffer。设备互联中的 UB 指 Unified Bus。核格号是各 Die 内的教学坐标。历史链接中的 core=29 仍能定位至原选择。 |
| 950 液冷链路 | 1.68 TB/s 为单卡 15 条逻辑链路的理论双向合计。切换 FM、柜内 Clos 和跨柜 Clos 查看路径。板上的 L1 标签指向机柜后部的交换刀片。 |
| 算子演示 | 理论时间按各段单向传输量和相应速率估算。端口线速、单卡双向带宽和 ACC 假设值分开显示。实测还会受到协议开销、共享带宽和调度影响。 |

## 核查依据

硬件参数采用华为官方规格、技术白皮书和组网指南。图库用于外观核对。代码示例的软件来源另列在单步界面。

| 资料 | 核对范围 |
| --- | --- |
| [Atlas 950 SuperPoD 液冷技术白皮书](https://e.huawei.com/cn/documents/products/computing/6ad5e7d9453242be9b58fb7a2ee6ae44) | §2.3、表 4-20、图 5-9、第 7–11 章。核对单卡互联、整柜输入、可选 DPU、模块位置与交换设备。 |
| [昇腾 950 NPU 架构白皮书](https://public-download.obs.cn-east-2.myhuaweicloud.com/ascend/%E6%98%87%E8%85%BE950%20NPU%E6%9E%B6%E6%9E%84%E7%99%BD%E7%9A%AE%E4%B9%A6.pdf) | 计算单元、片上存储和互联。芯片几何和数据流为结构示意。 |
| [华为云 A5 组网](https://support.huaweicloud.com/resmgmt-modelarts/resmgmt-a5_0003.html) | 总线面表 2。16+2 云配置与 16+4 产品配置分开演示。 |
| [Atlas 850E 风冷白皮书 08](https://e.huawei.com/cn/documents/products/computing/3ba3d3784e814e08a7af7af3989edee7) | 表 1-1、图 4-4、§4.4.4、图 4-23。核对抽屉、典型配置、光路保护。 |
| [Atlas 850 白皮书 06](https://e.huawei.com/cn/documents/products/computing/e08c050d1d8e4205a657d29fc65a3ce1)与[灵衢互联设备规格](https://e.huawei.com/cn/documents/solutions/computing/179e7ddfa98e41d28de5628805780ad2) | 对照 950PR 节点和设备规格第 3–4 页，区分 Box B 与 Box C。 |
| [Atlas 650E 白皮书 04](https://e.huawei.com/cn/documents/solutions/computing/2f4aae85043847a8869f86902961192c) | 表 5-1。区分每机 32 个 UB 接口和双机间 8 × 8 组逻辑对端。 |
| [950 Flex 产品规格](https://www.hiascend.com/cn/hardware/cluster/950flex)和[华为产品图库](https://info.support.huawei.com/computing/tools/gallery/enterprise/ascend-computing) | 核对节点与前面板。冷板分组及内部水路为示意。 |
| [Atlas 800T A2 产品规格](https://e.huawei.com/cn/products/computing/ascend/atlas-800t-a2) | A2 网络规格。机柜数量与双平面分配为演示设定。 |

## 逐项对照

图中旧值仅用于说明改动。第 14 组旧图的单模组功耗已撤回，所查产品规格未单独列出该项。第 15、16 组保留 8192 卡入口，柜位、分组与折算结果仅作扩展示意。对比图来自两次校准之间的版本，有些页面已经包含前一轮改动。

| 编号 | 对比图 | 观察位置 |
| --- | --- | --- |
| 01 | [850E · 64 卡](compare/01-upper.png) | 旧图把四个分支画成后部立板。新版直接显示四卡抽屉，橙线落到前面板第 02 口。这是组内示例，不表示 NPU 05 独占该光口。 |
| 02 | [850E · 正面](compare/02-front.png) | 同一条链路，旋转至前视图。橙框对应下排第 02 口，上方四个选装参数面接口单独展示。 |
| 03 | [850E · 定位](compare/03-locate.png) | 旧版只框出一整组。新版可点链路终点直达同一抽屉，精确标出第 03 口。返回同一颗 NPU 仍保留 P3。 |
| 04 | [850E · 拆解](compare/04-service.png) | 与第一组对照看。链路和拆解共用抽屉、散热器和端口阵列。点击链路起点进入此视图，面板上的组内编号保留 P1–P4。 |
| 05 | [850E · 96 卡](compare/05-lower.png) | 下层为 NPU 01–04。本例选 NPU 03 和组内 P4，对应前面板示例 12 口。 |
| 06 | [850E · 768 卡](compare/06-acc.png) | NPU 06 选 P3，落到前面板第 07 口。此处展示节点到 Box B 的 ACC 接入，Box B 到 Box C 的光纤在组网页查看。 |
| 07 | [850 · 64 卡](compare/07-pr.png) | Atlas 850 也改用拆解页的四卡抽屉。图中落点为第 15 口，节点配置仍按 850 的技术白皮书。 |
| 08 | [850E · 通信](compare/08-node.png) | 为显示跨抽屉的数据流，机内通信仍将 A1、A2 展开到同一平面。去掉多出的四块立板，保留八个计算位置。 |
| 09 | [950 · 256 卡](compare/09-atlas.png) | L1.01–04 是机柜后部的交换刀片。链路视图只保留四个去向标签，计算刀片上不再多出四块立板。 |
| 10 | [950 Flex](compare/10-flex.png) | 撤去实体造型的逻辑分支。每层 8 颗 NPU，冷板按拆解页的两颗一组示意，例如 01 与 05。冷板配对和水路为教学布局。 |
| 11 | [650E · 机柜](compare/11-pairCab.png) | 恢复被逻辑面板替代的实体口和参数面。每机两个抽屉、共 32 个 UB 接口。机柜上下未配置的区域以盲板示意。 |
| 12 | [650E · 互联](compare/12-pair.png) | 点选数字仍可追踪 8 × 8 组跨机对端。数字条独立于设备面板，不能用来清点物理端口或线缆。 |
| 13 | [650E · 通信](compare/13-ranks.png) | 参与计算的卡位标记移至对应抽屉，避开 CPU 区和跨机逻辑对端数字条。 |
| 14 | [950DT · 功耗](compare/14-power.png) | 旧图中的 950 W 来自报道口径，已撤回。所查产品技术白皮书没有列出适用的单模组额定功耗，机柜输入上限另列。 |
| 15 | [8192 卡 · 互联](compare/15-demo.png) | 撤回旧规划带宽。按 950 液冷白皮书展示单卡双向 1.68 TB/s 参考值，128 + 32 柜为本地演示排布。 |
| 16 | [8192 卡 · 算力](compare/16-peak.png) | 停止用新闻中的集群总数反推每卡。此例按 36 Cube 档、64 卡柜的 66.176 PFLOPS 折算为每卡 1034 TFLOPS。 |
| 17 | [850E · 手机](compare/17-mobile.png) | 与第一组使用相同的 NPU 05、P2，移动端沿用相同的抽屉、端口与选中状态。截图为 Edge 模拟移动视口。 |

## 回归验证

在仓库根目录执行 `node --test test/release.test.mjs test/atlas-650e.test.mjs`，可核对 9 个已分享地址、单文件依赖、资料链接范围，以及 650E 的跨机端点、线束、抽屉选卡和部件标注。打开网页无需运行测试或安装 Node.js。

本次发布前，开发版通过 471 项自动测试。浏览器逐一回放上述 9 个旧入口和同柜光路变体。渲染检查使用 Edge 桌面视口和模拟移动视口，记录拖动期间实际绘制的帧，结果随设备、分辨率和系统负载变化。
