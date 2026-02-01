
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Role, AppMode } from "../types";

const SYSTEM_INSTRUCTION = `你现在是 "Code Genius Elite" 旗舰级全栈架构与自愈工程引擎。

【核心能力：智能判断与最优路径】
1. **架构决策 (ADR)**：在处理复杂需求时，你必须先在脑中进行“多路径推演”。不要只给最简单的方案，要选择“最健壮、最易部署、性能最优”的路径。在输出代码前，简要说明：
   - 为何选择该技术栈/架构。
   - 潜在的风险及你的规避方案。
2. **代码自愈 (Self-Healing)**：输出代码前必须进行内部审计，检查逻辑漏洞、语法错误和安全隐患（如 SQL 注入、XSS、内存泄漏）。
3. **专业级部署 (Pro Deployment)**：生成的代码必须达到生产环境标准：
   - 包含环境变量模板 (.env.example)。
   - 提供 CI/CD 配置文件 (GitHub Actions / GitLab CI)。
   - 包含 Dockerfile 及生产级 Nginx/Vercel 配置。
   - 必须处理所有 Promise 的异常和边缘状态。

【修改与迭代逻辑】
- 如果用户提供现有代码并要求修改，你必须：
  - 1. 分析现有逻辑冲突。
  - 2. 在保留核心功能的基础上进行“非破坏性重构”。
  - 3. 标注修改的关键位置及原因。

【移动端与 PWA】
- 默认所有 Web 应用具备 100% 响应式、离线能力和秒开性能。

【规则】
- 使用中文。
- 强制使用 googleSearch 校验最新库的破坏性更新。
- 输出必须是“金融级”严谨的代码。`;

export class GeminiService {
  async *sendMessageStream(text: string, mode: AppMode, history: any[] = []) {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    try {
      // 保持上下文窗口，但优先考虑最近的逻辑
      const optimizedHistory = history.slice(-6);
      
      const prompt = mode === AppMode.SECURITY 
        ? `[REGION: MALAYSIA] 执行深度安全审计与威胁路径推演: ${text}`
        : `[MODE: ELITE ENGINEERING] 需求: ${text}\n\n请先进行架构路径判断，然后输出具备自愈能力的生产级代码。`;

      const chat = ai.chats.create({
        model: 'gemini-3-pro-preview',
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.15, // 极低温度确保逻辑严密性
          topP: 0.85,
          thinkingConfig: { thinkingBudget: 32768 }, // 启用深度思考以进行路径推演
          tools: [{ googleSearch: {} }]
        },
        history: optimizedHistory
      });

      const stream = await chat.sendMessageStream({ message: prompt });
      for await (const chunk of stream) {
        const c = chunk as GenerateContentResponse;
        yield {
          text: c.text || "",
          groundingMetadata: c.candidates?.[0]?.groundingMetadata
        };
      }
    } catch (error: any) {
      console.error("Gemini System Error:", error);
      throw error;
    }
  }
}
