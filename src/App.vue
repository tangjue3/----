<script setup>import { ref, onMounted, onUnmounted, computed } from 'vue';
import { Sprout, Cpu, Wind, Droplets, Thermometer, Radio, AlertTriangle, Bug, Activity, MapPin, Zap, CheckCircle, Star, Loader2, FileText, X } from 'lucide-vue-next';
import SoilBarChart from './components/SoilBarChart.vue';
import TranspirationChart from './components/TranspirationChart.vue';
import SpectrumChart from './components/SpectrumChart.vue';
const generateWaveformData = () => {
 return Array.from({ length: 40 }).map((_, i) => ({
 time: i,
 freq1: Math.random() * 50 + 20,
 freq2: Math.random() * 30 + 10,
 freq3: Math.random() * 80 + (Math.random() > 0.9 ? 100 : 0)
 }));
};
const soilData = [
 { name: 'A区', N: 45, P: 30, K: 60, pH: 6.2 },
 { name: 'B区', N: 50, P: 32, K: 55, pH: 6.5 },
 { name: 'C区', N: 42, P: 28, K: 65, pH: 6.1 },
 { name: 'D区', N: 48, P: 35, K: 58, pH: 6.4 },
];
const initialDecisions = [
 { id: 1, time: '10:42:15', text: 'B3地块土壤含水量低，建议执行50ml/株滴灌', type: 'info' },
 { id: 2, time: '10:35:02', text: '监测到A区光照超标，已自动展开遮阳网', type: 'success' },
];
const apiKey = "";
const callGemini = async (prompt, isAlert = false) => {
 const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;
 const systemPrompt = isAlert
 ? "你是慧植本草AI农技专家。请针对该农业预警给出2点精炼、环保的有机农业应对建议。总字数不要超过80字。"
 : "你是慧植本草AI农业数据分析师。请根据提供的传感器和系统状态数据，生成一段100字以内的全局农情简报，指出当前总体运行情况以及一个最值得关注的建议。";
 const payload = {
 contents: [{ parts: [{ text: prompt }] }],
 systemInstruction: { parts: [{ text: systemPrompt }] }
 };
 try {
 const response = await fetch(url, {
 method: "POST",
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify(payload),
 });
 const data = await response.json();
 return data.candidates?.[0]?.content?.parts?.[0]?.text || "暂无AI建议。";
 }
 catch (error) {
 console.error("Gemini API Error:", error);
 return "AI大模型服务连接异常，请稍后重试。";
 }
};
const waveformData = ref(generateWaveformData());
const transpirationData = ref(Array.from({ length: 20 }).map((_, i) => ({ time: `${i}m`, rate: 15 + Math.random() * 5 })));
const alerts = ref([]);
const decisions = ref(initialDecisions);
const activeBlock = ref(null);
const time = ref(new Date().toLocaleTimeString());
const reportModalOpen = ref(false);
const reportData = ref("");
const isGeneratingReport = ref(false);
let clockInterval = null;
let waveInterval = null;
let transInterval = null;
let alertInterval = null;
onMounted(() => {
 clockInterval = setInterval(() => {
 time.value = new Date().toLocaleTimeString();
 }, 1000);
 waveInterval = setInterval(() => {
 waveformData.value = [...waveformData.value.slice(1), {
 time: waveformData.value[waveformData.value.length - 1].time + 1,
 freq1: Math.random() * 50 + 20,
 freq2: Math.random() * 30 + 10,
 freq3: Math.random() * 80 + (Math.random() > 0.95 ? 120 : 0)
 }];
 }, 200);
 transInterval = setInterval(() => {
 transpirationData.value = [...transpirationData.value.slice(1), { time: 'Now', rate: 15 + Math.random() * 5 }];
 }, 2000);
 alertInterval = setInterval(() => {
 if (Math.random() > 0.7) {
 const newAlert = {
 id: Date.now(),
 type: 'danger',
 text: `【声学预警】C2区域识别到疑似根结线虫高频异响，虫口密度预测：中等。`,
 time: new Date().toLocaleTimeString(),
 aiAnalysis: null,
 aiLoading: false
 };
 alerts.value = [newAlert, ...alerts.value].slice(0, 4);
 setTimeout(() => {
 decisions.value = [{
 id: Date.now() + 1,
 time: new Date().toLocaleTimeString(),
 text: 'AI下发决策：C2区域已推送变量施药建议至农户小程序。',
 type: 'warning'
 }, ...decisions.value].slice(0, 5);
 }, 1500);
 }
 }, 8000);
});
onUnmounted(() => {
 clearInterval(clockInterval);
 clearInterval(waveInterval);
 clearInterval(transInterval);
 clearInterval(alertInterval);
});
const handleGenerateReport = async () => {
 reportModalOpen.value = true;
 isGeneratingReport.value = true;
 reportData.value = "";
 const context = `
 当前时间：${new Date().toLocaleTimeString()}
 微气象环境：温度 26.4°C, 湿度 68.2%, 光照强度 4520 Lux, 风速 1.2m/s
 土壤成分概况：A区偏酸(pH 6.2)氮素为45，B区各指标正常。
 近期突发预警事件：${alerts.value.length > 0 ? alerts.value[0].text : '当前无严重预警，声场安全'}
 `;
 const result = await callGemini(`基于以下大屏实时监测数据生成农情简报：\n${context}`, false);
 reportData.value = result;
 isGeneratingReport.value = false;
};
const handleAnalyzeAlert = async (alertId, text) => {
 alerts.value = alerts.value.map(a => a.id === alertId ? { ...a, aiLoading: true } : a);
 const result = await callGemini(`发生了突发预警：${text}`, true);
 alerts.value = alerts.value.map(a => a.id === alertId ? { ...a, aiLoading: false, aiAnalysis: result } : a);
};
const blocks = computed(() => {
 return Array.from({ length: 16 }).map((_, i) => ({
 index: i,
 name: `${String.fromCharCode(65 + Math.floor(i / 4))}${i % 4 + 1}`,
 isAlert: alerts.value.length > 0 && i === 6,
 isActive: activeBlock.value === `${String.fromCharCode(65 + Math.floor(i / 4))}${i % 4 + 1}`
 }));
});
const setActiveBlock = (name) => {
 activeBlock.value = name;
};
const clearActiveBlock = () => {
 activeBlock.value = null;
};
</script>

<template>
  <div class="min-h-screen bg-[#020b0a] text-slate-200 font-sans overflow-hidden relative selection:bg-teal-500/30">
    <div class="absolute inset-0 bg-gradient-to-br from-[#021f1a] via-[#011412] to-[#042423] -z-10" />
    <div class="absolute top-1/4 left-1/4 w-96 h-96 bg-teal-600/10 rounded-full blur-[120px] pointer-events-none" />
    <div class="absolute bottom-1/4 right-1/4 w-[30rem] h-[30rem] bg-emerald-600/10 rounded-full blur-[150px] pointer-events-none" />

    <header class="h-20 w-full flex items-center justify-between px-8 border-b border-teal-900/50 bg-[#020b0a]/60 backdrop-blur-md relative z-10">
      <div class="flex items-center space-x-3">
        <div class="relative">
          <Cpu class="w-8 h-8 text-teal-400 absolute opacity-50" />
          <Sprout class="w-8 h-8 text-emerald-400 relative z-10 transform scale-75 translate-x-1 translate-y-1" />
        </div>
        <h1 class="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-300 to-emerald-400 tracking-wider">
          慧植本草 <span class="text-sm font-normal text-teal-600 ml-2">AI赋能道地药材智慧大屏</span>
        </h1>
      </div>

      <div class="hidden lg:flex flex-1 mx-12 items-center">
        <div class="h-[1px] flex-1 bg-gradient-to-r from-transparent via-teal-500/30 to-transparent" />
        <div class="px-4 text-teal-500/50 flex space-x-1">
           <span class="w-1 h-1 bg-teal-500 rounded-full animate-pulse" />
           <span class="w-1 h-1 bg-teal-500 rounded-full animate-pulse" style="animation-delay: 75ms" />
           <span class="w-1 h-1 bg-teal-500 rounded-full animate-pulse" style="animation-delay: 150ms" />
        </div>
        <div class="h-[1px] flex-1 bg-gradient-to-r from-transparent via-teal-500/30 to-transparent" />
      </div>

      <div class="flex items-center space-x-6 text-sm text-teal-200/80">
        <div class="flex items-center"><MapPin class="w-4 h-4 mr-2 text-teal-500" /> 基地：云南文山三七示范园</div>
        <div class="flex items-center"><Activity class="w-4 h-4 mr-2 text-emerald-500" /> WSS 连线正常</div>

        <button 
          @click="handleGenerateReport"
          class="flex items-center bg-teal-900/50 hover:bg-teal-800/60 border border-teal-500/50 text-teal-300 px-3 py-1.5 rounded transition-all shadow-[0_0_10px_rgba(20,184,166,0.2)] group"
        >
          <Star class="w-4 h-4 mr-1.5 text-amber-300 group-hover:animate-pulse" />
          AI 农情简报
        </button>

        <div class="font-mono text-teal-100 bg-teal-950/50 px-3 py-1 rounded border border-teal-800/50">{{ time }}</div>
      </div>
    </header>

    <main class="p-6 h-[calc(100vh-5rem)] grid grid-cols-12 gap-6 relative z-10">
      <section class="col-span-3 flex flex-col space-y-6">
        <div class="glass-panel p-4 flex-1">
          <div class="flex items-center border-b border-teal-900/50 pb-2 mb-4">
            <Wind class="w-4 h-4 text-teal-400 mr-2 opacity-80" />
            <h3 class="font-semibold text-teal-100 tracking-wide">【天】微气象站感知</h3>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div class="bg-teal-950/30 rounded border border-teal-900/40 p-2 flex flex-col justify-center items-center relative overflow-hidden group hover:border-teal-600/50 transition-colors">
              <div class="text-xs text-teal-500 mb-1">环境温度</div>
              <div class="text-xl font-mono font-bold text-teal-300 drop-shadow-[0_0_5px_rgba(45,212,191,0.5)]">
                26.4 <span class="text-[10px] text-teal-600 font-sans">°C</span>
              </div>
            </div>
            <div class="bg-teal-950/30 rounded border border-teal-900/40 p-2 flex flex-col justify-center items-center relative overflow-hidden group hover:border-teal-600/50 transition-colors">
              <div class="text-xs text-teal-500 mb-1">空气湿度</div>
              <div class="text-xl font-mono font-bold text-teal-300 drop-shadow-[0_0_5px_rgba(45,212,191,0.5)]">
                68.2 <span class="text-[10px] text-teal-600 font-sans">%</span>
              </div>
            </div>
            <div class="bg-teal-950/30 rounded border border-teal-900/40 p-2 flex flex-col justify-center items-center relative overflow-hidden group hover:border-teal-600/50 transition-colors">
              <div class="text-xs text-teal-500 mb-1">光照强度</div>
              <div class="text-xl font-mono font-bold text-amber-400 drop-shadow-[0_0_5px_rgba(45,212,191,0.5)]">
                4520 <span class="text-[10px] text-teal-600 font-sans">Lux</span>
              </div>
            </div>
            <div class="bg-teal-950/30 rounded border border-teal-900/40 p-2 flex flex-col justify-center items-center relative overflow-hidden group hover:border-teal-600/50 transition-colors">
              <div class="text-xs text-teal-500 mb-1">风速</div>
              <div class="text-xl font-mono font-bold text-teal-300 drop-shadow-[0_0_5px_rgba(45,212,191,0.5)]">
                1.2 <span class="text-[10px] text-teal-600 font-sans">m/s</span>
              </div>
            </div>
          </div>
        </div>

        <div class="glass-panel p-4 flex-[1.2]">
          <div class="flex items-center border-b border-teal-900/50 pb-2 mb-3">
            <Radio class="w-4 h-4 text-emerald-400 mr-2 opacity-80" />
            <h3 class="font-semibold text-teal-100 tracking-wide">【空】无人机遥感 (NDVI)</h3>
          </div>
          <div class="relative w-full h-40 rounded-lg overflow-hidden border border-teal-900/50 group">
            <div class="absolute inset-0 bg-gradient-to-br from-red-500/20 via-yellow-400/20 to-emerald-500/40 opacity-80" />
            <div class="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay" />
            <div class="absolute top-0 left-0 w-full h-[2px] bg-emerald-400/50 shadow-[0_0_10px_#34d399] animate-scan" />
            <div class="absolute bottom-2 left-2 text-xs bg-black/60 px-2 py-1 rounded text-teal-200 border border-teal-800/50 backdrop-blur-sm">
              实时扫描中... 平均叶绿素: 正常
            </div>
          </div>
        </div>

        <div class="glass-panel p-4 flex-[1.5] flex flex-col">
          <div class="flex items-center border-b border-teal-900/50 pb-2 mb-2">
            <Sprout class="w-4 h-4 text-green-400 mr-2 opacity-80" />
            <h3 class="font-semibold text-teal-100 tracking-wide">【地】土壤营养与植物生理</h3>
          </div>
          <div class="h-32 mt-2">
            <SoilBarChart :data="soilData" />
          </div>
          <div class="flex-1 mt-2">
            <div class="text-xs text-teal-400/70 mb-1">植物茎流速率 (蒸腾)</div>
            <TranspirationChart :data="transpirationData" />
          </div>
        </div>
      </section>

      <section class="col-span-6 flex flex-col relative rounded-2xl border border-teal-900/30 bg-[#01100e]/40 shadow-[inset_0_0_40px_rgba(13,148,136,0.1)] overflow-hidden">
        <div class="absolute top-6 left-1/2 -translate-x-1/2 z-20 text-center pointer-events-none">
          <h2 class="text-xl font-bold text-white tracking-widest drop-shadow-[0_0_10px_rgba(45,212,191,0.8)]">
            数字孪生全景监测区
          </h2>
          <div class="text-xs text-teal-400 mt-1 flex items-center justify-center space-x-2">
            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>实时映射运行中</span>
          </div>
        </div>

        <div class="flex-1 relative flex items-center justify-center cursor-crosshair" style="perspective: 1200px;">
          <div 
            class="grid grid-cols-4 gap-4 p-8 bg-teal-950/30 border border-teal-600/30 rounded-xl shadow-[0_30px_60px_rgba(0,0,0,0.8)]"
            style="transform: rotateX(60deg) rotateZ(-45deg); transform-style: preserve-3d;"
          >
            <div 
              v-for="block in blocks" 
              :key="block.index"
              @mouseenter="setActiveBlock(block.name)"
              @mouseleave="clearActiveBlock"
              class="w-20 h-20 xl:w-24 xl:h-24 relative transition-all duration-300"
              :class="block.isAlert ? 'bg-red-900/60 border-red-500 border-2 animate-pulse' : 'bg-teal-900/40 border border-teal-500/40'"
              :style="{
                transformStyle: 'preserve-3d',
                transform: block.isActive ? 'translateZ(25px)' : 'translateZ(0)',
                boxShadow: block.isActive ? '0 15px 25px rgba(45,212,191,0.3)' : 'none',
                backgroundColor: block.isActive ? 'rgba(15, 118, 110, 0.6)' : undefined
              }"
            >
              <div class="absolute inset-2 border border-teal-400/20 opacity-30 mix-blend-screen pointer-events-none" />
              <div class="absolute bottom-1 right-1 text-[10px] text-teal-300/60 font-mono pointer-events-none" style="transform: translateZ(1px)">
                {{ block.name }}
              </div>
              <Bug 
                v-if="block.isAlert"
                class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-red-400 pointer-events-none"
                style="transform: translateZ(20px)"
              />
            </div>

            <div 
              class="absolute left-[10%] top-[10%] w-4 h-4 bg-emerald-400 rounded-full shadow-[0_0_20px_#34d399] drone-path-3d z-50 pointer-events-none"
              style="transformStyle: preserve-3d"
            >
              <div class="absolute -inset-2 border border-emerald-400/50 rounded-full animate-ping" />
            </div>
          </div>

          <div 
            v-if="activeBlock"
            class="absolute bottom-6 left-6 p-4 glass-panel border-teal-400/50 animate-fade-in-up z-20"
            style="transform: translateZ(100px)"
          >
            <h3 class="text-teal-300 font-bold border-b border-teal-800 pb-1 mb-2">地块 {{ activeBlock }}</h3>
            <div class="text-xs space-y-1 text-slate-300">
              <p>预测皂苷含量: <span class="text-emerald-400">7.2%</span> (优)</p>
              <p>土壤水分: 45%</p>
              <p>推荐采收期: 12天后</p>
            </div>
          </div>
        </div>
      </section>

      <section class="col-span-3 flex flex-col space-y-6">
        <div class="glass-panel p-4 flex-[1.2] flex flex-col relative overflow-hidden">
          <div class="flex items-center border-b border-teal-900/50 pb-2 mb-6">
            <Activity class="w-4 h-4 text-rose-400 mr-2 opacity-80" />
            <h3 class="font-semibold text-teal-100 tracking-wide">视听融合预警 (Mel-spectrogram)</h3>
          </div>

          <div 
            class="absolute top-4 right-4 px-2 py-1 rounded text-xs border font-bold"
            :class="alerts.length > 0 ? 'bg-red-950/80 border-red-500 text-red-400 animate-pulse' : 'bg-teal-950/80 border-teal-700 text-teal-500'"
          >
            {{ alerts.length > 0 ? '异常检测!' : '声场安全' }}
          </div>

          <div class="flex-1 w-full -ml-4">
            <SpectrumChart :data="waveformData" />
          </div>
          <div class="text-center text-[10px] text-teal-500/60 mt-1 uppercase tracking-widest">
            Live Acoustic Monitoring Stream
          </div>
        </div>

        <div class="glass-panel p-4 flex-1 flex flex-col">
          <div class="flex items-center border-b border-teal-900/50 pb-2 mb-3">
            <AlertTriangle class="w-4 h-4 text-amber-400 mr-2 opacity-80" />
            <h3 class="font-semibold text-teal-100 tracking-wide">实时预警事件</h3>
          </div>
          <div class="mt-3 flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
            <div v-if="alerts.length === 0" class="text-center text-teal-600/50 text-sm mt-8">当前无预警信息</div>
            <div 
              v-for="alert in alerts" 
              :key="alert.id" 
              class="bg-red-950/30 border border-red-900/50 p-2 rounded text-xs flex flex-col items-start animate-fade-in-right"
            >
              <div class="flex items-start space-x-2 w-full">
                <Bug class="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                <div class="flex-1">
                  <div class="flex justify-between items-center mb-0.5">
                    <span class="text-red-400">{{ alert.time }}</span>
                    <button 
                      v-if="!alert.aiAnalysis && !alert.aiLoading"
                      @click="handleAnalyzeAlert(alert.id, alert.text)"
                      class="text-[10px] flex items-center bg-amber-900/40 hover:bg-amber-800/60 text-amber-300 border border-amber-700/50 px-1.5 py-0.5 rounded transition-colors"
                    >
                      <Star class="w-3 h-3 mr-1" /> AI 策略
                    </button>
                  </div>
                  <span class="text-slate-300 leading-relaxed">{{ alert.text }}</span>
                </div>
              </div>

              <div v-if="alert.aiLoading || alert.aiAnalysis" class="mt-2 w-full bg-[#031512] border border-teal-800/40 rounded p-2 relative overflow-hidden">
                <div class="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-teal-400 to-amber-400" />
                <div v-if="alert.aiLoading" class="flex items-center text-teal-400/80 p-1">
                  <Loader2 class="w-3 h-3 mr-2 animate-spin" />
                  Gemini 大模型规划中...
                </div>
                <div v-else class="pl-1 text-teal-200/90 leading-relaxed">
                  <div class="flex items-center mb-1 text-amber-300 font-semibold">
                    <Star class="w-3 h-3 mr-1" /> 专家建议
                  </div>
                  {{ alert.aiAnalysis }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="glass-panel p-4 flex-[1.5] flex flex-col">
          <div class="flex items-center border-b border-teal-900/50 pb-2 mb-3">
            <Cpu class="w-4 h-4 text-cyan-400 mr-2 opacity-80" />
            <h3 class="font-semibold text-teal-100 tracking-wide">AI 决策与干预流</h3>
          </div>
          <div class="mt-3 flex-1 overflow-y-auto pr-1 space-y-3 custom-scrollbar">
            <div 
              v-for="dec in decisions" 
              :key="dec.id" 
              class="relative pl-4 animate-fade-in-up"
            >
              <div class="absolute left-0 top-1.5 w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_5px_#22d3ee]" />
              <div class="absolute left-[3px] top-3 bottom-[-1rem] w-[1px] bg-cyan-900/50" />
              
              <div 
                class="p-3 rounded-lg border text-xs leading-relaxed"
                :class="dec.type === 'warning' ? 'bg-amber-950/20 border-amber-800/50 text-amber-200' : 'bg-cyan-950/20 border-cyan-800/50 text-cyan-100'"
              >
                <div class="flex justify-between items-center mb-1">
                  <span class="font-mono text-[10px] opacity-70">{{ dec.time }}</span>
                  <CheckCircle v-if="dec.type === 'success'" class="w-3 h-3 text-emerald-400" />
                </div>
                {{ dec.text }}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>

    <div 
      v-if="reportModalOpen"
      class="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in-up"
    >
      <div class="bg-[#021815] border border-teal-600/40 w-[480px] rounded-xl shadow-[0_0_50px_rgba(20,184,166,0.15)] flex flex-col overflow-hidden relative">
        <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-teal-500 via-amber-400 to-emerald-500" />
        
        <div class="flex items-center justify-between p-4 border-b border-teal-900/50 bg-[#01100e]">
          <div class="flex items-center text-teal-300 font-bold text-lg">
            <FileText class="w-5 h-5 mr-2 text-amber-400" />
            Gemini 全局农情简报
          </div>
          <button @click="reportModalOpen = false" class="text-teal-600 hover:text-teal-300 transition-colors">
            <X class="w-5 h-5" />
          </button>
        </div>

        <div class="p-6 min-h-[150px] flex items-center justify-center text-sm leading-relaxed">
          <div v-if="isGeneratingReport" class="flex flex-col items-center justify-center text-teal-500 space-y-3">
            <Loader2 class="w-8 h-8 animate-spin text-teal-400" />
            <p class="animate-pulse">正在汇总天、空、地感知数据...</p>
          </div>
          <div v-else class="w-full text-teal-100 bg-teal-950/20 p-4 rounded-lg border border-teal-900/30 shadow-inner">
            {{ reportData }}
          </div>
        </div>

        <div class="bg-[#01100e] p-3 text-right text-[10px] tracking-wider text-teal-600/60 border-t border-teal-900/50 uppercase">
          ✨ Generated by Gemini 2.5 Flash
        </div>
      </div>
    </div>
  </div>
</template>
