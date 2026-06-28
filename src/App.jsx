import { useState } from "react";

const NVIDIA_MODELS = [
  { id: "deepseek-ai/deepseek-r1", name: "DeepSeek R1" },
  { id: "meta/llama-3.3-70b-instruct", name: "Llama 3.3 70B" },
  { id: "mistralai/mixtral-8x7b-instruct-v0.1", name: "Mixtral 8x7B" },
  { id: "google/gemma-3-27b-it", name: "Gemma 3 27B" },
  { id: "nvidia/llama-3.1-nemotron-ultra-253b-v1", name: "Nemotron Ultra 253B" },
  { id: "minimax/minimax-01", name: "MiniMax M3" },
];

const PROJECT_TYPES = [
  "تطبيق ويب كامل",
  "لوحة تحكم (Dashboard)",
  "متجر إلكتروني",
  "API Backend",
  "تطبيق موبايل",
  "أداة أمن سيبراني",
  "منصة SaaS",
  "بوت ذكاء اصطناعي",
];

const TECH_STACKS = [
  "React + Node.js + MongoDB",
  "Next.js + Supabase",
  "Vue.js + FastAPI + PostgreSQL",
  "React + Firebase",
  "HTML/CSS/JS (Vanilla)",
  "React + Express + MySQL",
];

export default function App() {
  const [form, setForm] = useState({
    projectName: "",
    projectIdea: "",
    projectType: "",
    techStack: "",
    features: "",
    targetUsers: "",
    selectedModel: NVIDIA_MODELS[0].id,
    apiKey: "",
    language: "ar",
  });

  const [generatedPrompt, setGeneratedPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [tab, setTab] = useState("form");

  const update = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const buildUserPrompt = () => {
    return `اسم المشروع: ${form.projectName}
نوع المشروع: ${form.projectType || "تطبيق ويب"}
الفكرة: ${form.projectIdea}
التقنيات: ${form.techStack || "React + Node.js"}
الميزات: ${form.features || "الميزات الأساسية"}
الجمهور المستهدف: ${form.targetUsers || "عام"}
لغة الـ prompt: ${form.language === "ar" ? "العربية" : "English"}

اكتب prompt تفصيلي احترافي جاهز للإرسال لأي AI لبناء هذا المشروع بالكامل. يجب أن يشمل:
1. وصف المشروع الكامل والهدف منه
2. المتطلبات التقنية (Frontend + Backend + Database)
3. هيكل الملفات والمجلدات بالتفصيل
4. كل الصفحات والميزات المطلوبة
5. نظام المصادقة والأمان
6. API endpoints المطلوبة
7. تعليمات النشر خطوة بخطوة
8. أي تفاصيل تقنية مهمة

اجعله طويلاً ودقيقاً ومنظماً حتى يبني الـ AI المشروع بالكامل بدون أسئلة إضافية.`;
  };

  const generatePrompt = async () => {
    if (!form.projectName || !form.projectIdea) {
      alert("يرجى ملء اسم المشروع والفكرة");
      return;
    }
    if (!form.apiKey) {
      alert("يرجى إدخال NVIDIA API Key");
      return;
    }

    setLoading(true);
    setTab("result");
    setGeneratedPrompt("");

    try {
      const response = await fetch(
        "https://integrate.api.nvidia.com/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${form.apiKey}`,
          },
          body: JSON.stringify({
            model: form.selectedModel,
            messages: [
              {
                role: "system",
                content: "أنت خبير مطور برمجيات متخصص في بناء مشاريع كاملة. مهمتك كتابة prompts تفصيلية احترافية لبناء مشاريع برمجية.",
              },
              { role: "user", content: buildUserPrompt() },
            ],
            temperature: 0.7,
            max_tokens: 4096,
            stream: true,
          }),
        }
      );

      if (!response.ok) {
        const err = await response.text();
        throw new Error(`NVIDIA API Error ${response.status}: ${err}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        const lines = chunk.split("\n").filter((l) => l.startsWith("data: "));
        for (const line of lines) {
          const data = line.replace("data: ", "").trim();
          if (data === "[DONE]") break;
          try {
            const json = JSON.parse(data);
            const content = json.choices?.[0]?.delta?.content || "";
            fullText += content;
            setGeneratedPrompt(fullText);
          } catch {}
        }
      }
    } catch (err) {
      setGeneratedPrompt(`❌ خطأ: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const copyPrompt = () => {
    navigator.clipboard.writeText(generatedPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0a0f1a", color: "white", fontFamily: "Segoe UI, Arial, sans-serif", direction: "rtl" }}>
      {/* Header */}
      <div style={{ background: "linear-gradient(135deg, #0f2d1f, #0a0f1a, #0f2d1f)", borderBottom: "1px solid #1a4d30", padding: "16px 24px" }}>
        <div style={{ maxWidth: 860, margin: "0 auto", display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 44, height: 44, background: "#22c55e", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>⚡</div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 700, color: "#4ade80" }}>NVIDIA Prompt Generator</div>
            <div style={{ fontSize: 12, color: "#6b7280" }}>حوّل فكرتك إلى prompt احترافي بالذكاء الاصطناعي</div>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 860, margin: "0 auto", padding: "24px 16px" }}>
        {/* Tabs */}
        <div style={{ display: "flex", gap: 8, marginBottom: 24, background: "#111827", padding: 6, borderRadius: 14 }}>
          {[{ key: "form", label: "📝 بيانات المشروع" }, { key: "result", label: "🚀 الـ Prompt" }].map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)}
              style={{ flex: 1, padding: "10px 0", borderRadius: 10, border: "none", cursor: "pointer", fontWeight: 600, fontSize: 14, transition: "all 0.2s", background: tab === t.key ? "#16a34a" : "transparent", color: tab === t.key ? "white" : "#9ca3af" }}>
              {t.label}
            </button>
          ))}
        </div>

        {tab === "form" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* API Key */}
            <div style={{ background: "#111827", border: "1px solid #854d0e", borderRadius: 14, padding: 16 }}>
              <label style={{ color: "#fbbf24", fontSize: 13, fontWeight: 600, display: "block", marginBottom: 8 }}>🔑 NVIDIA API Key</label>
              <input type="password" value={form.apiKey} onChange={(e) => update("apiKey", e.target.value)}
                placeholder="nvapi-xxxxxxxxxxxxxxxxxxxx"
                style={{ width: "100%", background: "#1f2937", color: "white", border: "1px solid #374151", borderRadius: 10, padding: "10px 14px", fontSize: 13, outline: "none", boxSizing: "border-box" }} />
              <div style={{ fontSize: 11, color: "#6b7280", marginTop: 6 }}>مفتاحك محفوظ في متصفحك فقط ولا يُرسل لأي خادم آخر</div>
            </div>

            {/* Project Name */}
            <div style={{ background: "#111827", border: "1px solid #1f2937", borderRadius: 14, padding: 16 }}>
              <label style={{ color: "#d1d5db", fontSize: 13, fontWeight: 600, display: "block", marginBottom: 8 }}>📌 اسم المشروع</label>
              <input value={form.projectName} onChange={(e) => update("projectName", e.target.value)}
                placeholder="مثال: منصة تعليمية للبرمجة"
                style={{ width: "100%", background: "#1f2937", color: "white", border: "1px solid #374151", borderRadius: 10, padding: "10px 14px", fontSize: 13, outline: "none", boxSizing: "border-box" }} />
            </div>

            {/* Project Idea */}
            <div style={{ background: "#111827", border: "1px solid #1f2937", borderRadius: 14, padding: 16 }}>
              <label style={{ color: "#d1d5db", fontSize: 13, fontWeight: 600, display: "block", marginBottom: 8 }}>💡 فكرة المشروع بالتفصيل</label>
              <textarea value={form.projectIdea} onChange={(e) => update("projectIdea", e.target.value)}
                placeholder="اشرح فكرة مشروعك بالتفصيل... كلما كان أوضح كان الـ prompt أفضل"
                rows={5}
                style={{ width: "100%", background: "#1f2937", color: "white", border: "1px solid #374151", borderRadius: 10, padding: "10px 14px", fontSize: 13, outline: "none", resize: "vertical", boxSizing: "border-box" }} />
            </div>

            {/* Type + Stack */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div style={{ background: "#111827", border: "1px solid #1f2937", borderRadius: 14, padding: 16 }}>
                <label style={{ color: "#d1d5db", fontSize: 13, fontWeight: 600, display: "block", marginBottom: 8 }}>🏷️ نوع المشروع</label>
                <select value={form.projectType} onChange={(e) => update("projectType", e.target.value)}
                  style={{ width: "100%", background: "#1f2937", color: "white", border: "1px solid #374151", borderRadius: 10, padding: "10px 12px", fontSize: 13, outline: "none" }}>
                  <option value="">اختر النوع</option>
                  {PROJECT_TYPES.map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div style={{ background: "#111827", border: "1px solid #1f2937", borderRadius: 14, padding: 16 }}>
                <label style={{ color: "#d1d5db", fontSize: 13, fontWeight: 600, display: "block", marginBottom: 8 }}>⚙️ التقنيات</label>
                <select value={form.techStack} onChange={(e) => update("techStack", e.target.value)}
                  style={{ width: "100%", background: "#1f2937", color: "white", border: "1px solid #374151", borderRadius: 10, padding: "10px 12px", fontSize: 13, outline: "none" }}>
                  <option value="">اختر التقنيات</option>
                  {TECH_STACKS.map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
            </div>

            {/* Features */}
            <div style={{ background: "#111827", border: "1px solid #1f2937", borderRadius: 14, padding: 16 }}>
              <label style={{ color: "#d1d5db", fontSize: 13, fontWeight: 600, display: "block", marginBottom: 8 }}>✨ الميزات المطلوبة</label>
              <textarea value={form.features} onChange={(e) => update("features", e.target.value)}
                placeholder="مثال: تسجيل دخول، لوحة تحكم للمدير، نظام دفع، إشعارات، تقارير..."
                rows={3}
                style={{ width: "100%", background: "#1f2937", color: "white", border: "1px solid #374151", borderRadius: 10, padding: "10px 14px", fontSize: 13, outline: "none", resize: "vertical", boxSizing: "border-box" }} />
            </div>

            {/* Target + Model + Language */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
              <div style={{ background: "#111827", border: "1px solid #1f2937", borderRadius: 14, padding: 16 }}>
                <label style={{ color: "#d1d5db", fontSize: 13, fontWeight: 600, display: "block", marginBottom: 8 }}>👥 الجمهور</label>
                <input value={form.targetUsers} onChange={(e) => update("targetUsers", e.target.value)}
                  placeholder="مثال: مطورين..."
                  style={{ width: "100%", background: "#1f2937", color: "white", border: "1px solid #374151", borderRadius: 10, padding: "10px 12px", fontSize: 12, outline: "none", boxSizing: "border-box" }} />
              </div>
              <div style={{ background: "#111827", border: "1px solid #1f2937", borderRadius: 14, padding: 16 }}>
                <label style={{ color: "#d1d5db", fontSize: 13, fontWeight: 600, display: "block", marginBottom: 8 }}>🤖 النموذج</label>
                <select value={form.selectedModel} onChange={(e) => update("selectedModel", e.target.value)}
                  style={{ width: "100%", background: "#1f2937", color: "white", border: "1px solid #374151", borderRadius: 10, padding: "10px 8px", fontSize: 12, outline: "none" }}>
                  {NVIDIA_MODELS.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
              <div style={{ background: "#111827", border: "1px solid #1f2937", borderRadius: 14, padding: 16 }}>
                <label style={{ color: "#d1d5db", fontSize: 13, fontWeight: 600, display: "block", marginBottom: 8 }}>🌐 لغة الـ Prompt</label>
                <select value={form.language} onChange={(e) => update("language", e.target.value)}
                  style={{ width: "100%", background: "#1f2937", color: "white", border: "1px solid #374151", borderRadius: 10, padding: "10px 8px", fontSize: 12, outline: "none" }}>
                  <option value="ar">العربية</option>
                  <option value="en">English</option>
                </select>
              </div>
            </div>

            {/* Generate Button */}
            <button onClick={generatePrompt} disabled={loading}
              style={{ width: "100%", padding: "16px 0", background: loading ? "#374151" : "#16a34a", color: "white", border: "none", borderRadius: 14, fontSize: 17, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", transition: "all 0.2s", display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
              {loading ? "⏳ جاري التوليد..." : "⚡ ولّد الـ Prompt الاحترافي"}
            </button>
          </div>
        )}

        {tab === "result" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {!generatedPrompt && !loading && (
              <div style={{ textAlign: "center", padding: "80px 0", color: "#6b7280" }}>
                <div style={{ fontSize: 56, marginBottom: 16 }}>🤖</div>
                <p>ارجع لتبويب البيانات واملأ النموذج أولاً</p>
              </div>
            )}

            {loading && (
              <div style={{ background: "#111827", border: "1px solid #166534", borderRadius: 14, padding: 20, textAlign: "center" }}>
                <div style={{ width: 36, height: 36, border: "3px solid #22c55e", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 1s linear infinite", margin: "0 auto 12px" }} />
                <p style={{ color: "#4ade80", fontSize: 14 }}>NVIDIA يولّد الـ prompt... يرجى الانتظار</p>
              </div>
            )}

            {generatedPrompt && (
              <>
                <div style={{ display: "flex", gap: 10 }}>
                  <button onClick={copyPrompt}
                    style={{ flex: 1, padding: "12px 0", background: copied ? "#166534" : "#16a34a", color: "white", border: "none", borderRadius: 12, fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
                    {copied ? "✅ تم النسخ!" : "📋 نسخ الـ Prompt كامل"}
                  </button>
                  <button onClick={() => { setTab("form"); setGeneratedPrompt(""); }}
                    style={{ padding: "12px 20px", background: "#1f2937", color: "#d1d5db", border: "none", borderRadius: 12, fontSize: 14, cursor: "pointer" }}>
                    🔄 مشروع جديد
                  </button>
                </div>

                <div style={{ background: "#111827", border: "1px solid #374151", borderRadius: 14, padding: 20 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14, paddingBottom: 14, borderBottom: "1px solid #374151" }}>
                    <div style={{ width: 8, height: 8, background: "#22c55e", borderRadius: "50%" }} />
                    <span style={{ color: "#4ade80", fontSize: 13, fontWeight: 600 }}>✅ الـ Prompt جاهز — انسخه وأرسله لأي AI</span>
                  </div>
                  <pre style={{ color: "#e5e7eb", fontSize: 13, whiteSpace: "pre-wrap", lineHeight: 1.8, margin: 0, fontFamily: "inherit" }}>
                    {generatedPrompt}
                  </pre>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
