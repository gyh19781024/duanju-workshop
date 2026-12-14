"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Film,
  Download,
  Loader2,
  Sparkles,
  BookOpen,
  Target,
  FileText,
  Layers,
  Upload,
  Search,
  TrendingUp,
  RotateCcw,
  Users,
  CheckCircle2,
  ArrowRight,
  Lightbulb,
  Flame,
  Fish,
  Clock,
  Coins,
  Mic,
  Star,
  AlertTriangle,
  AlertCircle,
  CheckCircle,
  Zap,
} from "lucide-react";

type TabType = "create" | "iterate" | "review";
type CreateSubTab = "new" | "analyze" | "recreate";

interface AnalysisData {
  summary: string;
  cores: string[];
  characters: { name: string; tags: string[]; empathy: string }[];
  payoffs: string[];
  hooks: string[];
  rhythm: string;
  paywall: string;
  dialogue_style: string;
  golden_lines: string[];
  visual_style: string;
  anti_cliche: string;
  score: number;
  potential: string;
  improvements: string[];
}

interface ReviewData {
  overall_score: number;
  overall_comment: string;
  critical_issues: {
    type: string;
    location: string;
    description: string;
    severity: string;
    suggestion: string;
  }[];
  episode_scores: {
    episode: number;
    hook_score: number;
    progress_score: number;
    payoff_score: number;
    cliffhanger_score: number;
    total_score: number;
    issues: string[];
  }[];
  character_issues: { character: string; issue: string; suggestion: string }[];
  logic_holes: { location: string; problem: string; fix: string }[];
  dialogue_issues: {
    location: string;
    original: string;
    problem: string;
    suggestion: string;
  }[];
  strengths: string[];
  improvements: string[];
  priority_actions: { priority: number; action: string }[];
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>("create");
  const [createSubTab, setCreateSubTab] = useState<CreateSubTab>("new");

  // ========== 创作 - 新生成 ==========
  const [theme, setTheme] = useState("");
  const [genre, setGenre] = useState("甜宠");
  const [episodes, setEpisodes] = useState(80);
  const [duration, setDuration] = useState(2);
  const [targetPlatform, setTargetPlatform] = useState("抖音");
  const [hookType, setHookType] = useState("冲突开场");
  const [paywallEpisode, setPaywallEpisode] = useState(3);
  const [pacing, setPacing] = useState("快节奏爽文");
  const [outputFormat, setOutputFormat] = useState("script");
  const [characterSetting, setCharacterSetting] = useState("");
  const [styleRequirement, setStyleRequirement] = useState("");
  const [scriptStyle, setScriptStyle] = useState("爽文");
  const [dialogueStyle, setDialogueStyle] = useState("犀利毒舌");
  const [isGenerating, setIsGenerating] = useState(false);
  const [script, setScript] = useState("");
  const [isComplete, setIsComplete] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const scriptEndRef = useRef<HTMLDivElement>(null);

  // ========== 创作 - 扒皮分析 ==========
  const [analyzeText, setAnalyzeText] = useState("");
  const [analysisData, setAnalysisData] = useState<AnalysisData | null>(null);
  const [analysisRaw, setAnalysisRaw] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isAnalysisComplete, setIsAnalysisComplete] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ========== 创作 - 要素重组 ==========
  const [selectedCore, setSelectedCore] = useState("");
  const [selectedPayoffs, setSelectedPayoffs] = useState<string[]>([]);
  const [selectedHooks, setSelectedHooks] = useState<string[]>([]);
  const [selectedGoldenLines, setSelectedGoldenLines] = useState<string[]>([]);
  const [recreateTheme, setRecreateTheme] = useState("");
  const [recreateGenre, setRecreateGenre] = useState("甜宠");
  const [recreateEpisodes, setRecreateEpisodes] = useState(80);
  const [recreateDuration, setRecreateDuration] = useState(2);
  const [recreatePlatform, setRecreatePlatform] = useState("抖音");
  const [recreateOutput, setRecreateOutput] = useState("script");
  const [recreateScript, setRecreateScript] = useState("");
  const [isRecreating, setIsRecreating] = useState(false);
  const [isRecreateComplete, setIsRecreateComplete] = useState(false);
  const [isUpgradeMode, setIsUpgradeMode] = useState(false);
  const recreateAbortRef = useRef<AbortController | null>(null);
  const recreateEndRef = useRef<HTMLDivElement>(null);

  // ========== 迭代 ==========
  const [iterateText, setIterateText] = useState("");
  const [iterateRound, setIterateRound] = useState(1);
  const [iterateReport, setIterateReport] = useState("");
  const [isIterating, setIsIterating] = useState(false);
  const [isIterateComplete, setIsIterateComplete] = useState(false);
  const iterateAbortRef = useRef<AbortController | null>(null);
  const iterateEndRef = useRef<HTMLDivElement>(null);

  // ========== 检索剧本 ==========
  const [reviewText, setReviewText] = useState("");
  const [reviewData, setReviewData] = useState<ReviewData | null>(null);
  const [reviewRaw, setReviewRaw] = useState("");
  const [isReviewing, setIsReviewing] = useState(false);
  const [isReviewComplete, setIsReviewComplete] = useState(false);
  const reviewFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scriptEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [script]);

  useEffect(() => {
    recreateEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [recreateScript]);

  // ========== 创作 - 生成剧本 ==========
  const handleGenerate = async () => {
    if (!theme.trim()) {
      alert("请输入短剧主题/方向");
      return;
    }

    setIsGenerating(true);
    setScript("");
    setIsComplete(false);

    abortControllerRef.current = new AbortController();

    try {
      const response = await fetch("/api/generate-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          theme,
          genre,
          episodes,
          duration,
          targetPlatform,
          hookType,
          paywallEpisode,
          pacing,
          outputFormat,
          characterSetting,
          styleRequirement,
          scriptStyle,
          dialogueStyle,
        }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "生成失败");
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error("无法读取响应");

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.content) {
                setScript((prev) => prev + data.content);
              }
              if (data.error) {
                throw new Error(data.error);
              }
            } catch {
              // ignore parse errors
            }
          }
        }
      }

      setIsComplete(true);
    } catch (error: unknown) {
      if (error instanceof Error && error.name === "AbortError") {
        setScript((prev) => prev + "\n\n[已停止生成]");
      } else {
        setScript(
          (prev) =>
            prev +
            `\n\n[错误: ${error instanceof Error ? error.message : "未知错误"}]`
        );
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleStopGenerate = () => {
    abortControllerRef.current?.abort();
  };

  const handleExportScript = () => {
    if (!script.trim()) return;
    const blob = new Blob([script], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `短剧剧本_${new Date().toLocaleDateString()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleContinueGenerate = async () => {
    if (!script.trim()) return;

    setIsGenerating(true);
    setIsComplete(false);

    abortControllerRef.current = new AbortController();

    try {
      const response = await fetch("/api/generate-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          theme,
          genre,
          episodes,
          duration,
          targetPlatform,
          hookType,
          paywallEpisode,
          pacing,
          outputFormat,
          characterSetting,
          styleRequirement,
          scriptStyle,
          dialogueStyle,
          previousContent: script,
        }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "续写失败");
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error("无法读取响应");

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.content) {
                setScript((prev) => prev + data.content);
              }
              if (data.error) {
                throw new Error(data.error);
              }
            } catch {
              // ignore
            }
          }
        }
      }

      setIsComplete(true);
    } catch (error: unknown) {
      if (error instanceof Error && error.name === "AbortError") {
        setScript((prev) => prev + "\n\n[已停止生成]");
      } else {
        setScript(
          (prev) =>
            prev +
            `\n\n[错误: ${error instanceof Error ? error.message : "未知错误"}]`
        );
      }
    } finally {
      setIsGenerating(false);
    }
  };

  // ========== 创作 - 扒皮分析 ==========
  const handleAnalyze = async () => {
    if (!analyzeText.trim() || analyzeText.trim().length < 100) {
      alert("请输入完整的剧本文本（至少100字）");
      return;
    }

    setIsAnalyzing(true);
    setAnalysisData(null);
    setAnalysisRaw("");
    setIsAnalysisComplete(false);

    try {
      const response = await fetch("/api/analyze-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scriptText: analyzeText }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "分析失败");
      }

      const result = await response.json();

      if (result.success && result.data) {
        setAnalysisData(result.data);
        setIsAnalysisComplete(true);
      } else {
        setAnalysisRaw(result.rawContent || "");
        setIsAnalysisComplete(true);
      }
    } catch (error) {
      setAnalysisRaw(
        `分析出错: ${error instanceof Error ? error.message : "未知错误"}`
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setAnalyzeText(ev.target?.result as string);
    };
    reader.readAsText(file);
  };

  const handleGoToRecreate = () => {
    if (!analysisData) return;
    setCreateSubTab("recreate");
    setSelectedCore(analysisData.cores?.[0] || "");
    setSelectedPayoffs(analysisData.payoffs?.slice(0, 3) || []);
    setSelectedHooks(analysisData.hooks?.slice(0, 2) || []);
    setSelectedGoldenLines(analysisData.golden_lines?.slice(0, 3) || []);
  };

  const togglePayoff = (p: string) => {
    setSelectedPayoffs((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]
    );
  };

  const toggleHook = (h: string) => {
    setSelectedHooks((prev) =>
      prev.includes(h) ? prev.filter((x) => x !== h) : [...prev, h]
    );
  };

  const toggleGoldenLine = (g: string) => {
    setSelectedGoldenLines((prev) =>
      prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]
    );
  };

  const handleRecreate = async () => {
    if (!selectedCore) {
      alert("请至少选择一个内核方向");
      return;
    }

    setIsRecreating(true);
    setRecreateScript("");
    setIsRecreateComplete(false);

    recreateAbortRef.current = new AbortController();

    try {
      const response = await fetch("/api/generate-from-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          selectedCore,
          selectedPayoffs,
          selectedHooks,
          rhythm: analysisData?.rhythm,
          paywall: analysisData?.paywall,
          dialogueStyle: analysisData?.dialogue_style,
          selectedGoldenLines,
          visualStyle: analysisData?.visual_style,
          antiCliche: analysisData?.anti_cliche,
          theme: recreateTheme,
          genre: recreateGenre,
          episodes: recreateEpisodes,
          duration: recreateDuration,
          targetPlatform: recreatePlatform,
          outputFormat: recreateOutput,
          upgradeMode: isUpgradeMode,
        }),
        signal: recreateAbortRef.current.signal,
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "生成失败");
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error("无法读取响应");

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.content) {
                setRecreateScript((prev) => prev + data.content);
              }
              if (data.error) {
                throw new Error(data.error);
              }
            } catch {
              // ignore
            }
          }
        }
      }

      setIsRecreateComplete(true);
    } catch (error: unknown) {
      if (error instanceof Error && error.name === "AbortError") {
        setRecreateScript((prev) => prev + "\n\n[已停止生成]");
      } else {
        setRecreateScript(
          (prev) =>
            prev +
            `\n\n[错误: ${error instanceof Error ? error.message : "未知错误"}]`
        );
      }
    } finally {
      setIsRecreating(false);
    }
  };

  const handleStopRecreate = () => {
    recreateAbortRef.current?.abort();
  };

  const handleExportRecreate = () => {
    if (!recreateScript.trim()) return;
    const blob = new Blob([recreateScript], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `新剧本_${new Date().toLocaleDateString()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleContinueRecreate = async () => {
    if (!recreateScript.trim()) return;

    setIsRecreating(true);
    setIsRecreateComplete(false);

    recreateAbortRef.current = new AbortController();

    try {
      const response = await fetch("/api/generate-from-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          selectedCore,
          selectedPayoffs,
          selectedHooks,
          rhythm: analysisData?.rhythm,
          paywall: analysisData?.paywall,
          dialogueStyle: analysisData?.dialogue_style,
          selectedGoldenLines,
          visualStyle: analysisData?.visual_style,
          antiCliche: analysisData?.anti_cliche,
          theme: recreateTheme,
          genre: recreateGenre,
          episodes: recreateEpisodes,
          duration: recreateDuration,
          targetPlatform: recreatePlatform,
          outputFormat: recreateOutput,
          previousContent: recreateScript,
        }),
        signal: recreateAbortRef.current.signal,
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "续写失败");
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error("无法读取响应");

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.content) {
                setRecreateScript((prev) => prev + data.content);
              }
              if (data.error) {
                throw new Error(data.error);
              }
            } catch {
              // ignore
            }
          }
        }
      }

      setIsRecreateComplete(true);
    } catch (error: unknown) {
      if (error instanceof Error && error.name === "AbortError") {
        setRecreateScript((prev) => prev + "\n\n[已停止生成]");
      } else {
        setRecreateScript(
          (prev) =>
            prev +
            `\n\n[错误: ${error instanceof Error ? error.message : "未知错误"}]`
        );
      }
    } finally {
      setIsRecreating(false);
    }
  };

  // ========== 迭代 ==========
  const ITERATION_ROUNDS = [
    { id: 1, name: "主线锁定", desc: "提取 300 字主线简纲，作为后续迭代的宪法" },
    { id: 2, name: "结构对标", desc: "对标同赛道爆款，比较节奏刻度和情绪密度" },
    { id: 3, name: "逐集体检", desc: "给每集打四科分（钩子/推进/爽点/卡点）" },
    { id: 4, name: "人设校准", desc: "检查人设一致性，防止 OOC" },
    { id: 5, name: "逻辑排查", desc: "专项排查逻辑漏洞，只问为什么" },
    { id: 6, name: "台词精修", desc: "台词去水 + 动作化，短狠带情绪" },
    { id: 7, name: "冷读测试", desc: "模拟冷读测试，预判观众反应" },
  ];

  const handleIterate = async () => {
    if (!iterateText.trim()) {
      alert("请输入剧本文本");
      return;
    }

    setIsIterating(true);
    setIterateReport("");
    setIsIterateComplete(false);

    iterateAbortRef.current = new AbortController();

    try {
      const response = await fetch("/api/iterate-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scriptText: iterateText,
          round: iterateRound,
        }),
        signal: iterateAbortRef.current.signal,
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "迭代失败");
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error("响应流不可用");

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6);
            if (data === "[DONE]") continue;
            try {
              const parsed = JSON.parse(data);
              if (parsed.content) {
                setIterateReport((prev) => prev + parsed.content);
              }
            } catch {}
          }
        }
      }

      setIsIterateComplete(true);
    } catch (error: unknown) {
      if (error instanceof Error && error.name === "AbortError") {
        setIterateReport((prev) => prev + "\n\n[已停止生成]");
      } else {
        const msg = error instanceof Error ? error.message : "迭代失败";
        setIterateReport((prev) => prev + `\n\n[错误] ${msg}`);
      }
    } finally {
      setIsIterating(false);
    }
  };

  const handleStopIterate = () => {
    iterateAbortRef.current?.abort();
  };

  const handleContinueIterate = async () => {
    if (!iterateReport.trim()) return;

    setIsIterating(true);
    setIsIterateComplete(false);

    iterateAbortRef.current = new AbortController();

    try {
      const response = await fetch("/api/iterate-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scriptText: iterateText,
          round: iterateRound,
          previousContent: iterateReport,
        }),
        signal: iterateAbortRef.current.signal,
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "继续迭代失败");
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error("响应流不可用");

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6);
            if (data === "[DONE]") continue;
            try {
              const parsed = JSON.parse(data);
              if (parsed.content) {
                setIterateReport((prev) => prev + parsed.content);
              }
            } catch {}
          }
        }
      }

      setIsIterateComplete(true);
    } catch (error: unknown) {
      if (error instanceof Error && error.name === "AbortError") {
        setIterateReport((prev) => prev + "\n\n[已停止生成]");
      } else {
        const msg = error instanceof Error ? error.message : "继续迭代失败";
        setIterateReport((prev) => prev + `\n\n[错误] ${msg}`);
      }
    } finally {
      setIsIterating(false);
    }
  };

  const handleExportIterate = () => {
    if (!iterateReport.trim()) return;
    const blob = new Blob([iterateReport], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `迭代报告_第${iterateRound}轮_${new Date().toLocaleDateString()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // ========== 检索剧本 ==========
  const handleReview = async () => {
    if (!reviewText.trim() || reviewText.trim().length < 100) {
      alert("请输入完整的剧本文本（至少100字）");
      return;
    }

    setIsReviewing(true);
    setReviewData(null);
    setReviewRaw("");
    setIsReviewComplete(false);

    try {
      const response = await fetch("/api/review-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scriptText: reviewText }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "检索失败");
      }

      const result = await response.json();

      if (result.success && result.data) {
        setReviewData(result.data);
        setIsReviewComplete(true);
      } else {
        setReviewRaw(result.rawContent || "");
        setIsReviewComplete(true);
      }
    } catch (error) {
      setReviewRaw(
        `检索出错: ${error instanceof Error ? error.message : "未知错误"}`
      );
    } finally {
      setIsReviewing(false);
    }
  };

  const handleReviewFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setReviewText(ev.target?.result as string);
    };
    reader.readAsText(file);
  };

  const handleExportReview = () => {
    if (!reviewData) return;
    const content = JSON.stringify(reviewData, null, 2);
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `剧本体检报告_${new Date().toLocaleDateString()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tabs = [
    { id: "create" as TabType, label: "创作", icon: Sparkles, desc: "细纲/剧本正文" },
    { id: "iterate" as TabType, label: "迭代", icon: RotateCcw, desc: "7轮迭代优化" },
    { id: "review" as TabType, label: "检索剧本", icon: Search, desc: "全面体检" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50">
      {/* Header */}
      <header className="border-b border-amber-200/60 bg-white/70 backdrop-blur-sm">
        <div className="mx-auto max-w-6xl px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-rose-500 text-white">
              <Film className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-amber-900">
                竖屏短剧剧本工坊
              </h1>
              <p className="text-xs text-amber-600">
                创作 · 迭代 · 检索
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Tabs */}
      <div className="mx-auto max-w-6xl px-4 pt-4">
        <div className="grid grid-cols-3 gap-3">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center gap-1 rounded-t-xl px-4 py-3 text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? "bg-white text-amber-900 shadow-sm border border-amber-200 border-b-white"
                  : "text-amber-600 hover:bg-amber-100/50"
              }`}
            >
              <tab.icon className="h-5 w-5" />
              <span className="font-bold">{tab.label}</span>
              <span className="text-xs opacity-70">{tab.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <main className="mx-auto max-w-6xl px-4 pb-8">
        {/* ===== 创作 Tab ===== */}
        {activeTab === "create" && (
          <div className="space-y-4">
            {/* Sub Tabs */}
            <div className="flex gap-2 border-b border-amber-200 pb-2">
              <button
                onClick={() => setCreateSubTab("new")}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
                  createSubTab === "new"
                    ? "bg-amber-100 text-amber-900"
                    : "text-amber-600 hover:bg-amber-50"
                }`}
              >
                <Sparkles className="mr-1 inline h-4 w-4" />
                从零创作
              </button>
              <button
                onClick={() => setCreateSubTab("analyze")}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
                  createSubTab === "analyze"
                    ? "bg-amber-100 text-amber-900"
                    : "text-amber-600 hover:bg-amber-50"
                }`}
              >
                <Search className="mr-1 inline h-4 w-4" />
                扒皮分析
              </button>
              <button
                onClick={() => setCreateSubTab("recreate")}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
                  createSubTab === "recreate"
                    ? "bg-amber-100 text-amber-900"
                    : "text-amber-600 hover:bg-amber-50"
                }`}
              >
                <Layers className="mr-1 inline h-4 w-4" />
                要素重组
              </button>
            </div>

            {/* 从零创作 */}
            {createSubTab === "new" && (
              <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
                <Card className="border-amber-200/60">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-amber-900">
                      <Target className="h-5 w-5" />
                      创作参数
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label>剧本主题 *</Label>
                      <Textarea
                        value={theme}
                        onChange={(e) => setTheme(e.target.value)}
                        placeholder="如：霸道总裁爱上保洁员"
                        className="mt-1 border-amber-200 focus:border-amber-400"
                        rows={2}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label>类型</Label>
                        <Select value={genre} onValueChange={setGenre}>
                          <SelectTrigger className="mt-1 border-amber-200">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {["甜宠", "复仇", "穿越", "悬疑", "都市", "古装", "虐恋", "爽文", "逆袭", "豪门", "重生", "玄幻", "战神", "萌宝", "闪婚", "替嫁"].map(
                              (g) => (
                                <SelectItem key={g} value={g}>
                                  {g}
                                </SelectItem>
                              )
                            )}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>集数</Label>
                        <Input
                          type="number"
                          min={1}
                          max={100}
                          value={episodes}
                          onChange={(e) => setEpisodes(Number(e.target.value))}
                          className="mt-1 border-amber-200"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label>每集时长(分钟)</Label>
                        <Input
                          type="number"
                          min={1}
                          max={10}
                          value={duration}
                          onChange={(e) => setDuration(Number(e.target.value))}
                          className="mt-1 border-amber-200"
                        />
                      </div>
                      <div>
                        <Label>目标平台</Label>
                        <Select value={targetPlatform} onValueChange={setTargetPlatform}>
                          <SelectTrigger className="mt-1 border-amber-200">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {["抖音", "快手", "微信视频号", "小红书", "B站"].map((p) => (
                              <SelectItem key={p} value={p}>
                                {p}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label>开头钩子</Label>
                        <Select value={hookType} onValueChange={setHookType}>
                          <SelectTrigger className="mt-1 border-amber-200">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {[
                              "冲突开场",
                              "悬念开场",
                              "反转开场",
                              "情绪开场",
                              "动作开场",
                            ].map((h) => (
                              <SelectItem key={h} value={h}>
                                {h}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>付费墙(第几集)</Label>
                        <Input
                          type="number"
                          min={1}
                          max={100}
                          value={paywallEpisode}
                          onChange={(e) => setPaywallEpisode(Number(e.target.value))}
                          className="mt-1 border-amber-200"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label>节奏风格</Label>
                        <Select value={pacing} onValueChange={setPacing}>
                          <SelectTrigger className="mt-1 border-amber-200">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {["快节奏爽文", "情感递进", "悬疑烧脑", "虐恋催泪", "搞笑轻松", "暗黑压抑", "热血燃向", "温馨治愈"].map((p) => (
                              <SelectItem key={p} value={p}>
                                {p}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>剧本风格</Label>
                        <Select value={scriptStyle} onValueChange={setScriptStyle}>
                          <SelectTrigger className="mt-1 border-amber-200">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {["爽文", "甜宠", "虐恋", "悬疑", "搞笑", "暗黑", "文艺", "写实"].map((s) => (
                              <SelectItem key={s} value={s}>
                                {s}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label>台词风格</Label>
                        <Select value={dialogueStyle} onValueChange={setDialogueStyle}>
                          <SelectTrigger className="mt-1 border-amber-200">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {["犀利毒舌", "温柔细腻", "搞笑接地气", "文艺诗意", "霸气侧漏", "撒娇卖萌", "冷酷简约", "市井烟火"].map((d) => (
                              <SelectItem key={d} value={d}>
                                {d}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>输出格式</Label>
                        <Select value={outputFormat} onValueChange={setOutputFormat}>
                          <SelectTrigger className="mt-1 border-amber-200">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="script">完整剧本</SelectItem>
                            <SelectItem value="outline">细纲</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div>
                      <Label>角色设定（可选）</Label>
                      <Textarea
                        value={characterSetting}
                        onChange={(e) => setCharacterSetting(e.target.value)}
                        placeholder="如：女主是隐藏身份的千金大小姐..."
                        className="mt-1 border-amber-200"
                        rows={2}
                      />
                    </div>
                    <div>
                      <Label>风格要求（可选）</Label>
                      <Textarea
                        value={styleRequirement}
                        onChange={(e) => setStyleRequirement(e.target.value)}
                        placeholder="如：台词要狠辣，节奏要快..."
                        className="mt-1 border-amber-200"
                        rows={2}
                      />
                    </div>
                    <Button
                      onClick={isGenerating ? handleStopGenerate : handleGenerate}
                      className="w-full bg-gradient-to-r from-amber-500 to-rose-500 text-white hover:from-amber-600 hover:to-rose-600"
                      disabled={!theme.trim()}
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          停止生成
                        </>
                      ) : (
                        <>
                          <Sparkles className="mr-2 h-4 w-4" />
                          生成剧本
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>

                <Card className="border-amber-200/60">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-amber-900">
                      <FileText className="h-5 w-5" />
                      剧本内容
                    </CardTitle>
                    <div className="flex gap-2">
                      {isComplete && script.trim() && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={handleContinueGenerate}
                            className="border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                          >
                            <ArrowRight className="mr-1 h-4 w-4" />
                            继续生成
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={handleExportScript}
                            className="border-amber-300 text-amber-700 hover:bg-amber-50"
                          >
                            <Download className="mr-1 h-4 w-4" />
                            导出 TXT
                          </Button>
                        </>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="min-h-[600px] rounded-lg border border-amber-100 bg-amber-50/30 p-4 font-mono text-sm leading-relaxed whitespace-pre-wrap text-amber-950">
                      {script || (
                        <span className="text-amber-400">
                          填写参数后点击「生成剧本」...
                        </span>
                      )}
                      {isGenerating && (
                        <span className="ml-1 inline-block h-4 w-2 animate-pulse bg-amber-500" />
                      )}
                      <div ref={scriptEndRef} />
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* 扒皮分析 */}
            {createSubTab === "analyze" && (
              <div className="space-y-6">
                <Card className="border-amber-200/60">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-amber-900">
                      <Search className="h-5 w-5" />
                      输入剧本文本
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-3">
                      <Button
                        variant="outline"
                        onClick={() => fileInputRef.current?.click()}
                        className="border-amber-300 text-amber-700 hover:bg-amber-50"
                      >
                        <Upload className="mr-2 h-4 w-4" />
                        上传 TXT 文件
                      </Button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".txt"
                        className="hidden"
                        onChange={handleFileUpload}
                      />
                      <span className="text-sm text-amber-600">
                        或直接在下方粘贴剧本文本（至少100字）
                      </span>
                    </div>
                    <Textarea
                      value={analyzeText}
                      onChange={(e) => setAnalyzeText(e.target.value)}
                      placeholder="在此粘贴完整的剧本文本..."
                      className="min-h-[200px] border-amber-200 focus:border-amber-400"
                      rows={10}
                    />
                    <Button
                      onClick={handleAnalyze}
                      disabled={isAnalyzing || analyzeText.trim().length < 100}
                      className="bg-gradient-to-r from-amber-500 to-rose-500 text-white hover:from-amber-600 hover:to-rose-600"
                    >
                      {isAnalyzing ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          分析中...
                        </>
                      ) : (
                        <>
                          <Search className="mr-2 h-4 w-4" />
                          开始扒皮分析
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>

                {isAnalysisComplete && (
                  <div className="space-y-4">
                    {analysisData ? (
                      <>
                        <Card className="border-amber-200/60">
                          <CardHeader>
                            <CardTitle className="text-amber-900">
                              📋 分析总览
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <p className="text-amber-800">{analysisData.summary}</p>
                            <div className="mt-3 flex flex-wrap gap-3">
                              <span className="rounded-full bg-amber-100 px-3 py-1 text-sm text-amber-800">
                                评分: {analysisData.score}/10
                              </span>
                              <span className="rounded-full bg-rose-100 px-3 py-1 text-sm text-rose-800">
                                潜力: {analysisData.potential}级
                              </span>
                            </div>
                          </CardContent>
                        </Card>

                        <Card className="border-amber-200/60">
                          <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-amber-900">
                              <Lightbulb className="h-5 w-5" />
                              内核方向
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-2">
                              {analysisData.cores?.map((core, i) => (
                                <div
                                  key={i}
                                  className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-amber-900"
                                >
                                  <span className="font-bold text-amber-600">
                                    选项{i + 1}:
                                  </span>{" "}
                                  {core}
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        </Card>

                        <div className="flex justify-center gap-3 pt-4">
                          <Button
                            onClick={() => {
                              if (analysisData.cores?.[0]) setSelectedCore(analysisData.cores[0]);
                              if (analysisData.payoffs) setSelectedPayoffs(analysisData.payoffs);
                              if (analysisData.hooks) setSelectedHooks(analysisData.hooks);
                              if (analysisData.golden_lines) setSelectedGoldenLines(analysisData.golden_lines);
                              setIsUpgradeMode(true);
                              setCreateSubTab("recreate");
                            }}
                            className="bg-gradient-to-r from-red-500 to-pink-500 text-white hover:from-red-600 hover:to-pink-600"
                          >
                            <Flame className="mr-2 h-5 w-5" />
                            🔥 爆款升级
                          </Button>
                          <Button
                            onClick={handleGoToRecreate}
                            variant="outline"
                            className="border-amber-300 text-amber-700 hover:bg-amber-50"
                          >
                            <Layers className="mr-2 h-4 w-4" />
                            手动选择要素重组
                          </Button>
                        </div>
                      </>
                    ) : (
                      <Card className="border-amber-200/60">
                        <CardContent className="py-8 text-center text-amber-600">
                          {analysisRaw || "分析完成，但格式异常"}
                        </CardContent>
                      </Card>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* 要素重组 */}
            {createSubTab === "recreate" && (
              <div className="space-y-6">
                {!analysisData ? (
                  <Card className="border-amber-200/60">
                    <CardContent className="py-12 text-center">
                      <Layers className="mx-auto mb-4 h-12 w-12 text-amber-300" />
                      <p className="text-lg text-amber-700">
                        请先在「扒皮分析」中分析一个剧本
                      </p>
                      <Button
                        onClick={() => setCreateSubTab("analyze")}
                        className="mt-4 bg-gradient-to-r from-amber-500 to-rose-500 text-white"
                      >
                        去扒皮分析
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  <>
                    <Card className="border-amber-200/60">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-amber-900">
                          <Layers className="h-5 w-5" />
                          选择借鉴要素
                          {isUpgradeMode && (
                            <span className="ml-2 rounded-full bg-gradient-to-r from-red-500 to-pink-500 px-3 py-1 text-xs text-white">
                              🔥 爆款升级模式
                            </span>
                          )}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        <div>
                          <Label className="text-amber-800">📌 内核方向（单选）</Label>
                          <div className="mt-2 space-y-2">
                            {analysisData.cores?.map((core, i) => (
                              <button
                                key={i}
                                onClick={() => setSelectedCore(core)}
                                className={`w-full rounded-lg border p-3 text-left text-sm transition-all ${
                                  selectedCore === core
                                    ? "border-amber-500 bg-amber-100 text-amber-900 ring-2 ring-amber-300"
                                    : "border-amber-200 bg-amber-50 text-amber-700 hover:border-amber-300"
                                }`}
                              >
                                <span className="font-bold">选项{i + 1}: </span>
                                {core}
                                {selectedCore === core && (
                                  <CheckCircle2 className="ml-2 inline h-4 w-4 text-amber-600" />
                                )}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <Label className="text-amber-800">⚡ 爽点设计（多选）</Label>
                          <div className="mt-2 space-y-2">
                            {analysisData.payoffs?.map((p, i) => (
                              <button
                                key={i}
                                onClick={() => togglePayoff(p)}
                                className={`w-full rounded-lg border p-3 text-left text-sm transition-all ${
                                  selectedPayoffs.includes(p)
                                    ? "border-rose-400 bg-rose-50 text-rose-900 ring-2 ring-rose-200"
                                    : "border-amber-200 bg-amber-50 text-amber-700 hover:border-amber-300"
                                }`}
                              >
                                <span className="font-bold">爽点{i + 1}: </span>
                                {p}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="grid gap-3 md:grid-cols-2">
                          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
                            <div className="text-xs font-bold text-amber-600">📊 节奏</div>
                            <div className="mt-1 text-sm text-amber-800">{analysisData.rhythm}</div>
                          </div>
                          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
                            <div className="text-xs font-bold text-amber-600">💰 付费卡点</div>
                            <div className="mt-1 text-sm text-amber-800">{analysisData.paywall}</div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="border-amber-200/60">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-amber-900">
                          <Sparkles className="h-5 w-5" />
                          新剧本参数
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <Label>新剧本主题（可选）</Label>
                          <Textarea
                            value={recreateTheme}
                            onChange={(e) => setRecreateTheme(e.target.value)}
                            placeholder="如：想写一个类似的但背景换成古代..."
                            className="mt-1 border-amber-200"
                            rows={2}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                          <div>
                            <Label>类型</Label>
                            <Select value={recreateGenre} onValueChange={setRecreateGenre}>
                              <SelectTrigger className="mt-1 border-amber-200">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {["甜宠", "复仇", "穿越", "悬疑", "都市", "古装", "虐恋", "爽文"].map((g) => (
                                  <SelectItem key={g} value={g}>{g}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label>集数</Label>
                            <Input
                              type="number"
                              min={1}
                              max={100}
                              value={recreateEpisodes}
                              onChange={(e) => setRecreateEpisodes(Number(e.target.value))}
                              className="mt-1 border-amber-200"
                            />
                          </div>
                          <div>
                            <Label>时长(分钟)</Label>
                            <Input
                              type="number"
                              min={1}
                              max={10}
                              value={recreateDuration}
                              onChange={(e) => setRecreateDuration(Number(e.target.value))}
                              className="mt-1 border-amber-200"
                            />
                          </div>
                          <div>
                            <Label>平台</Label>
                            <Select value={recreatePlatform} onValueChange={setRecreatePlatform}>
                              <SelectTrigger className="mt-1 border-amber-200">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {["抖音", "快手", "微信视频号", "小红书", "B站"].map((p) => (
                                  <SelectItem key={p} value={p}>{p}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div>
                          <Label>输出格式</Label>
                          <Select value={recreateOutput} onValueChange={setRecreateOutput}>
                            <SelectTrigger className="mt-1 border-amber-200">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="script">完整剧本</SelectItem>
                              <SelectItem value="outline">细纲</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <Button
                          onClick={isRecreating ? handleStopRecreate : handleRecreate}
                          disabled={!selectedCore}
                          className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600"
                        >
                          {isRecreating ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              生成中...
                            </>
                          ) : (
                            <>
                              <Sparkles className="mr-2 h-4 w-4" />
                              基于选中要素，生成新剧本
                            </>
                          )}
                        </Button>
                      </CardContent>
                    </Card>

                    <Card className="border-amber-200/60">
                      <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="flex items-center gap-2 text-amber-900">
                          <FileText className="h-5 w-5" />
                          新剧本内容
                        </CardTitle>
                        <div className="flex gap-2">
                          {isRecreateComplete && recreateScript.trim() && (
                            <>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={handleContinueRecreate}
                                className="border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                              >
                                <ArrowRight className="mr-1 h-4 w-4" />
                                继续生成
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={handleExportRecreate}
                                className="border-amber-300 text-amber-700 hover:bg-amber-50"
                              >
                                <Download className="mr-1 h-4 w-4" />
                                导出 TXT
                              </Button>
                            </>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="min-h-[400px] rounded-lg border border-amber-100 bg-amber-50/30 p-4 font-mono text-sm leading-relaxed whitespace-pre-wrap text-amber-950">
                          {recreateScript || (
                            <span className="text-amber-400">
                              选择要素后点击「基于选中要素，生成新剧本」...
                            </span>
                          )}
                          {isRecreating && (
                            <span className="ml-1 inline-block h-4 w-2 animate-pulse bg-emerald-500" />
                          )}
                          <div ref={recreateEndRef} />
                        </div>
                      </CardContent>
                    </Card>
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {/* ===== 迭代 Tab ===== */}
        {activeTab === "iterate" && (
          <div className="space-y-6">
            <Card className="border-rose-200/60">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-rose-900">
                  <RotateCcw className="h-5 w-5" />
                  选择迭代轮次
                </CardTitle>
                <p className="text-sm text-rose-600">
                  7轮迭代方法论：主线→结构→逐集→人设→逻辑→台词→测试
                </p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
                  {ITERATION_ROUNDS.map((round) => (
                    <button
                      key={round.id}
                      onClick={() => setIterateRound(round.id)}
                      className={`rounded-lg border-2 p-3 text-left transition-all ${
                        iterateRound === round.id
                          ? "border-rose-500 bg-rose-50 shadow-md"
                          : "border-gray-200 hover:border-rose-300 hover:bg-rose-50/30"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-rose-500 text-xs font-bold text-white">
                          {round.id}
                        </span>
                        <span className="font-semibold text-gray-900">{round.name}</span>
                      </div>
                      <p className="mt-1 text-xs text-gray-600">{round.desc}</p>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-gray-900">
                  <FileText className="h-5 w-5" />
                  输入剧本（第 {iterateRound} 轮迭代）
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={iterateText}
                  onChange={(e) => setIterateText(e.target.value)}
                  placeholder="粘贴你的剧本文本..."
                  className="min-h-[200px] font-mono text-sm"
                />
                <div className="mt-3 flex items-center justify-between">
                  <p className="text-sm text-gray-500">
                    当前轮次：<span className="font-semibold text-rose-600">{ITERATION_ROUNDS[iterateRound - 1]?.name}</span>
                  </p>
                  <Button
                    onClick={handleIterate}
                    disabled={isIterating || !iterateText.trim()}
                    className="bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600"
                  >
                    {isIterating ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        迭代中...
                      </>
                    ) : (
                      <>
                        <Sparkles className="mr-2 h-4 w-4" />
                        开始第 {iterateRound} 轮迭代
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {iterateReport && (
              <Card className="border-rose-200/60">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-rose-900">
                      <Zap className="h-5 w-5" />
                      迭代报告（第 {iterateRound} 轮）
                    </CardTitle>
                    <div className="flex gap-2">
                      {isIterateComplete && iterateReport.trim() && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={handleContinueIterate}
                            className="border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                          >
                            <ArrowRight className="mr-1 h-4 w-4" />
                            继续迭代
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={handleExportIterate}
                            className="border-rose-300 text-rose-700 hover:bg-rose-50"
                          >
                            <Download className="mr-1 h-4 w-4" />
                            导出报告
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="min-h-[400px] rounded-lg border border-rose-100 bg-rose-50/30 p-4 font-mono text-sm leading-relaxed whitespace-pre-wrap text-rose-950">
                    {iterateReport}
                    {isIterating && (
                      <span className="ml-1 inline-block h-4 w-2 animate-pulse bg-rose-500" />
                    )}
                    <div ref={iterateEndRef} />
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* ===== 检索剧本 Tab ===== */}
        {activeTab === "review" && (
          <div className="space-y-6">
            <Card className="border-blue-200/60">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-900">
                  <Search className="h-5 w-5" />
                  输入剧本文本
                </CardTitle>
                <p className="text-sm text-blue-600">
                  对剧本进行全面体检，找出主线、结构、人设、逻辑、台词等所有问题
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    onClick={() => reviewFileRef.current?.click()}
                    className="border-blue-300 text-blue-700 hover:bg-blue-50"
                  >
                    <Upload className="mr-2 h-4 w-4" />
                    上传 TXT 文件
                  </Button>
                  <input
                    ref={reviewFileRef}
                    type="file"
                    accept=".txt"
                    className="hidden"
                    onChange={handleReviewFileUpload}
                  />
                  <span className="text-sm text-blue-600">
                    或直接在下方粘贴剧本文本（至少100字）
                  </span>
                </div>
                <Textarea
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="在此粘贴完整的剧本文本..."
                  className="min-h-[200px] border-blue-200 focus:border-blue-400"
                  rows={10}
                />
                <Button
                  onClick={handleReview}
                  disabled={isReviewing || reviewText.trim().length < 100}
                  className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white hover:from-blue-600 hover:to-cyan-600"
                >
                  {isReviewing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      检索中...
                    </>
                  ) : (
                    <>
                      <Search className="mr-2 h-4 w-4" />
                      开始检索剧本
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {isReviewComplete && (
              <div className="space-y-4">
                {reviewData ? (
                  <>
                    {/* 总览 */}
                    <Card className="border-blue-200/60">
                      <CardHeader>
                        <CardTitle className="text-blue-900">
                          📋 体检总览
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center gap-4">
                          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 text-2xl font-bold text-white">
                            {reviewData.overall_score}
                          </div>
                          <div>
                            <p className="text-lg font-semibold text-blue-900">
                              {reviewData.overall_comment}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* 严重问题 */}
                    {reviewData.critical_issues?.length > 0 && (
                      <Card className="border-red-200/60">
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2 text-red-900">
                            <AlertTriangle className="h-5 w-5" />
                            严重问题 ({reviewData.critical_issues.length})
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3">
                            {reviewData.critical_issues.map((issue, i) => (
                              <div
                                key={i}
                                className={`rounded-lg border p-3 ${
                                  issue.severity === "严重"
                                    ? "border-red-300 bg-red-50"
                                    : issue.severity === "中等"
                                    ? "border-orange-300 bg-orange-50"
                                    : "border-yellow-300 bg-yellow-50"
                                }`}
                              >
                                <div className="flex items-center gap-2">
                                  <span className={`rounded px-2 py-0.5 text-xs font-bold ${
                                    issue.severity === "严重"
                                      ? "bg-red-200 text-red-800"
                                      : issue.severity === "中等"
                                      ? "bg-orange-200 text-orange-800"
                                      : "bg-yellow-200 text-yellow-800"
                                  }`}>
                                    {issue.severity}
                                  </span>
                                  <span className="font-semibold">{issue.type}</span>
                                  <span className="text-sm text-gray-600">{issue.location}</span>
                                </div>
                                <p className="mt-1 text-sm">{issue.description}</p>
                                <p className="mt-1 text-sm text-blue-700">
                                  💡 建议：{issue.suggestion}
                                </p>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {/* 逐集评分 */}
                    {reviewData.episode_scores?.length > 0 && (
                      <Card className="border-blue-200/60">
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2 text-blue-900">
                            <BookOpen className="h-5 w-5" />
                            逐集评分
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                              <thead>
                                <tr className="border-b border-blue-200">
                                  <th className="px-2 py-2 text-left">集数</th>
                                  <th className="px-2 py-2 text-center">钩子</th>
                                  <th className="px-2 py-2 text-center">推进</th>
                                  <th className="px-2 py-2 text-center">爽点</th>
                                  <th className="px-2 py-2 text-center">卡点</th>
                                  <th className="px-2 py-2 text-center">总分</th>
                                </tr>
                              </thead>
                              <tbody>
                                {reviewData.episode_scores.map((ep) => (
                                  <tr key={ep.episode} className="border-b border-blue-100">
                                    <td className="px-2 py-2 font-semibold">第{ep.episode}集</td>
                                    <td className="px-2 py-2 text-center">{ep.hook_score}/5</td>
                                    <td className="px-2 py-2 text-center">{ep.progress_score}/5</td>
                                    <td className="px-2 py-2 text-center">{ep.payoff_score}/5</td>
                                    <td className="px-2 py-2 text-center">{ep.cliffhanger_score}/5</td>
                                    <td className="px-2 py-2 text-center font-bold">
                                      {ep.total_score}/20
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {/* 人设问题 */}
                    {reviewData.character_issues?.length > 0 && (
                      <Card className="border-purple-200/60">
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2 text-purple-900">
                            <Users className="h-5 w-5" />
                            人设问题
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2">
                            {reviewData.character_issues.map((issue, i) => (
                              <div key={i} className="rounded-lg border border-purple-200 bg-purple-50 p-3">
                                <div className="font-semibold text-purple-900">{issue.character}</div>
                                <p className="text-sm text-purple-800">{issue.issue}</p>
                                <p className="mt-1 text-sm text-blue-700">💡 {issue.suggestion}</p>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {/* 逻辑漏洞 */}
                    {reviewData.logic_holes?.length > 0 && (
                      <Card className="border-orange-200/60">
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2 text-orange-900">
                            <AlertCircle className="h-5 w-5" />
                            逻辑漏洞
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2">
                            {reviewData.logic_holes.map((hole, i) => (
                              <div key={i} className="rounded-lg border border-orange-200 bg-orange-50 p-3">
                                <div className="text-sm font-semibold text-orange-900">{hole.location}</div>
                                <p className="text-sm text-orange-800">{hole.problem}</p>
                                <p className="mt-1 text-sm text-blue-700">💡 修补：{hole.fix}</p>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {/* 优点 */}
                    {reviewData.strengths?.length > 0 && (
                      <Card className="border-green-200/60">
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2 text-green-900">
                            <CheckCircle className="h-5 w-5" />
                            优点
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <ul className="space-y-1">
                            {reviewData.strengths.map((s, i) => (
                              <li key={i} className="flex items-start gap-2 text-green-800">
                                <span className="mt-1 h-1.5 w-1.5 rounded-full bg-green-400" />
                                {s}
                              </li>
                            ))}
                          </ul>
                        </CardContent>
                      </Card>
                    )}

                    {/* 优先行动 */}
                    {reviewData.priority_actions?.length > 0 && (
                      <Card className="border-indigo-200/60">
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2 text-indigo-900">
                            <TrendingUp className="h-5 w-5" />
                            优先行动
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2">
                            {reviewData.priority_actions.map((action, i) => (
                              <div key={i} className="flex items-center gap-3 rounded-lg border border-indigo-200 bg-indigo-50 p-3">
                                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-500 text-sm font-bold text-white">
                                  {action.priority}
                                </span>
                                <span className="text-indigo-900">{action.action}</span>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {/* 导出按钮 */}
                    <div className="flex justify-center pt-4">
                      <Button
                        onClick={handleExportReview}
                        className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white hover:from-blue-600 hover:to-cyan-600"
                      >
                        <Download className="mr-2 h-4 w-4" />
                        导出体检报告
                      </Button>
                    </div>
                  </>
                ) : (
                  <Card className="border-blue-200/60">
                    <CardContent className="py-8 text-center text-blue-600">
                      {reviewRaw || "检索完成，但格式异常"}
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
