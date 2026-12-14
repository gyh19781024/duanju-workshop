import { NextRequest, NextResponse } from "next/server";
import { LLMClient, Config, HeaderUtils, type Message } from "coze-coding-dev-sdk";
import fs from "fs";
import path from "path";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      theme,
      genre,
      episodes,
      duration,
      targetPlatform,
      hookType,
      paywallEpisode,
      pacing,
      characterSetting,
      styleRequirement,
      outputFormat,
      previousContent,
      scriptStyle,
      dialogueStyle,
    } = body;

    // 验证必填字段
    if (!theme || !genre || !episodes || !duration) {
      return NextResponse.json(
        { error: "请提供完整的剧本信息" },
        { status: 400 }
      );
    }

    // 加载知识库
    const knowledgeDir = path.join(process.cwd(), "src/lib/knowledge");
    const knowledgeFiles = [
      "09-master-spec.md",      // 工作总纲
      "01-core-theories.md",    // 核心理论
      "10-fast-pace.md",        // 快节奏铁律
      "11-outline-master.md",   // 爆款细纲
      "13-opening-hook.md",     // 开头钩子
      "14-paywall-design.md",   // 付费卡点
      "12-dialogue-master.md",  // 台词技巧
      "16-character-empathy.md", // 人物共情
      "17-anti-cliche.md",      // 反套路
    ];

    let knowledgeContent = "";
    for (const file of knowledgeFiles) {
      const filePath = path.join(knowledgeDir, file);
      if (fs.existsSync(filePath)) {
        const content = fs.readFileSync(filePath, "utf-8");
        knowledgeContent += `\n\n---\n${content}`;
      }
    }

    // 构建系统提示词
    const styleGuide = scriptStyle ? `
【剧本风格要求】
当前风格：${scriptStyle}
- ${scriptStyle === "爽文" ? "节奏快、打脸多、主角开挂、观众看得过瘾" : ""}
- ${scriptStyle === "甜宠" ? "撒糖密集、双向奔赴、误会快解、甜到上头" : ""}
- ${scriptStyle === "虐恋" ? "情感拉扯、爱而不得、虐心催泪、BE美学" : ""}
- ${scriptStyle === "悬疑" ? "层层反转、伏笔回收、烧脑推理、真相大白" : ""}
- ${scriptStyle === "搞笑" ? "笑点密集、反差萌、梗多、轻松解压" : ""}
- ${scriptStyle === "暗黑" ? "人性阴暗、复仇爽感、道德灰色、反转惊人" : ""}
- ${scriptStyle === "文艺" ? "画面感强、台词诗意、情绪细腻、留白多" : ""}
- ${scriptStyle === "写实" ? "贴近生活、真实感强、接地气、共鸣感强" : ""}
` : "";

    const dialogueGuide = dialogueStyle ? `
【台词风格要求】
当前风格：${dialogueStyle}
- ${dialogueStyle === "犀利毒舌" ? "台词短、狠、准，一针见血，带刺但精彩" : ""}
- ${dialogueStyle === "温柔细腻" ? "台词柔和、有温度、细腻动人、治愈系" : ""}
- ${dialogueStyle === "搞笑接地气" ? "台词口语化、有梗、接地气、笑点频出" : ""}
- ${dialogueStyle === "文艺诗意" ? "台词有文采、意境美、含蓄隽永" : ""}
- ${dialogueStyle === "霸气侧漏" ? "台词霸气、有气场、震慑力强、王者风范" : ""}
- ${dialogueStyle === "撒娇卖萌" ? "台词可爱、撒娇、卖萌、甜度爆表" : ""}
- ${dialogueStyle === "冷酷简约" ? "台词极简、惜字如金、冷酷、有距离感" : ""}
- ${dialogueStyle === "市井烟火" ? "台词生活化、有烟火气、真实、有地方特色" : ""}
` : "";

    const systemPrompt = `你是一名专业短剧总编、剧本策划和剧本医生。

【核心知识库】
${knowledgeContent}

【创作原则】
1. 严格按照知识库中的专业规则进行创作
2. 每一集都必须遵循"情绪弹簧"理论：要么压弹簧，要么放弹簧
3. 开头必须遵循"第一秒法则"：异常/危险/反差三选一
4. 结尾必须有强钩子：S级或A级卡点
5. 台词必须短、有行动性、有潜台词
6. 付费卡点必须精心设计，避免"诈骗感"
${styleGuide}
${dialogueGuide}

【输出格式】
${outputFormat === "outline" ? `
请按以下格式输出细纲：

# 《剧名》

## 项目控制卡
- 题材：
- 平台与受众：
- 集数与单集时长：
- 一句话方向：
- 核心卖点（不超过3个）：

## 人物小传
（每人不超过150字，包含身份、欲望、伤口、秘密、能力、代价、恐惧、软肋）

## 分集细纲
### 第X集
- 本集目标：
- 核心阻力：
- 信息增量：
- 主动行动：
- 局势变化：
- 情绪兑现：
- 结果代价：
- 结尾钩子：
` : `
请按以下格式输出完整剧本正文：

# 《剧名》

## 类型：
## 集数：
## 每集时长：

## 角色介绍
（每人包含：身份、性格特点、口头禅、标志性动作、软肋）

---

## 第X集

### 场景一：[场景名称]
【场景】时间/地点/氛围
【人物】出场人物

【镜头】特写/中景/远景/推拉摇移
【BGM】背景音乐风格
【音效】环境音/动作音

▲动作描述（用▲开头，描述人物动作、表情、场景变化）

角色名：台词
（台词要求：单句不超过15字，口语化，有潜台词）

▲动作描述

【情绪：角色当前情绪状态】

---

（每集结尾必须有强钩子，用【卡点】标注）

【本集卡点】描述悬念/危机/反转
`}

【特别注意】
1. 不要输出与剧本无关的内容
2. 不要承诺作品一定成为爆款
3. 不要编造平台数据、榜单、热度
4. 直接开始创作，不要反复确认`;

    // 构建用户提示词
    let userPrompt: string;

    if (previousContent) {
      // 续写模式
      userPrompt = `请继续创作上面的剧本。

【已创作的内容】
${previousContent}

【续写要求】
1. 紧接上文继续创作，不要重复已写过的内容
2. 保持人物性格、剧情走向、文风一致
3. 继续完成剩余的集数
4. 每集结尾继续保持强钩子
5. 直接开始续写，不要重复剧名、角色介绍等已写过的内容
6. 如果上文在某一集中间中断，从该集中断处继续

请继续创作。`;
    } else {
      // 全新创作模式
      userPrompt = `请创作一部竖屏短剧剧本：

【基本信息】
- 主题/方向：${theme}
- 题材类型：${genre}
- 集数：${episodes}集
- 单集时长：${duration}分钟
- 目标平台：${targetPlatform || "抖音"}
- 输出格式：${outputFormat === "outline" ? "细纲" : "完整剧本正文"}

【创作要求】
- 开头钩子类型：${hookType || "冲突开场"}
- 付费墙位置：第${paywallEpisode || 3}集（免费集转付费的关键卡点）
- 节奏风格：${pacing || "快节奏爽文"}
- 角色设定：${characterSetting || "无特殊要求"}
- 风格要求：${styleRequirement || "无特殊要求"}

【核心要求】
1. 第一秒必须有异常/危险/反差，让观众来不及划走
2. 前3集是免费集，必须完成3次打脸+1个超级钩子
3. 第${paywallEpisode || 3}集结尾必须是S级或A级卡点
4. 每集结尾必须有强钩子，让观众想继续看
5. 台词要短、有行动性、有潜台词
6. 情绪要有压有放，不能一直平

请开始创作。`;
    }

    // 初始化 LLM 客户端
    const customHeaders = HeaderUtils.extractForwardHeaders(req.headers);
    const config = new Config();
    const client = new LLMClient(config, customHeaders);

    const messages: Message[] = previousContent
      ? [
          { role: "system", content: systemPrompt },
          { role: "user", content: `请创作一部竖屏短剧剧本：

【基本信息】
- 主题/方向：${theme}
- 题材类型：${genre}
- 集数：${episodes}集
- 单集时长：${duration}分钟
- 目标平台：${targetPlatform || "抖音"}
- 输出格式：${outputFormat === "outline" ? "细纲" : "完整剧本正文"}

【创作要求】
- 开头钩子类型：${hookType || "冲突开场"}
- 付费墙位置：第${paywallEpisode || 3}集
- 节奏风格：${pacing || "快节奏爽文"}
- 角色设定：${characterSetting || "无特殊要求"}
- 风格要求：${styleRequirement || "无特殊要求"}

请开始创作。` },
          { role: "assistant", content: previousContent },
          { role: "user", content: userPrompt },
        ]
      : [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ];

    // 调用 LLM 生成剧本（流式）
    const stream = client.stream(messages, {
      model: "doubao-seed-2-0-pro-260215",
      temperature: 0.8,
    });

    // 返回 SSE 流式响应
    const encoder = new TextEncoder();
    const responseStream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            if (chunk.content) {
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ content: chunk.content.toString() })}\n\n`)
              );
            }
          }
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ done: true })}\n\n`)
          );
          controller.close();
        } catch (error) {
          console.error("Stream error:", error);
          controller.error(error);
        }
      },
    });

    return new Response(responseStream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error("Generate script error:", error);
    return NextResponse.json(
      { error: "生成剧本失败，请重试" },
      { status: 500 }
    );
  }
}
