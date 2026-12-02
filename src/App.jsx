import React, { useState, useMemo } from 'react';
import {
  Shield,
  Cpu,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ChevronRight,
  DollarSign,
  Calendar,
  BookOpen,
  Sliders,
  Layers,
  Lock,
  Printer,
  FileText
} from 'lucide-react';

// Expanded GPU options with individual models, indicative pricing, and suitability verdicts
const GPU_OPTIONS = [
  {
    id: 'consumer_value',
    category: 'Value & Compact Consumer GPUs',
    badge: 'Low Cost / Tight VRAM',
    recommendedDevs: '1 – 8 Devs (Scoped)',
    summaryNote:
      'Lower-cost entry or previous-generation cards that fit tight budgets or small models, but require careful VRAM and concurrency limits.',
    models: [
      {
        name: 'NVIDIA RTX 3090 (Used / Refurbished)',
        vram: '24GB GDDR6X',
        bandwidth: '936 GB/s',
        power: '~350W TDP',
        price: '~$650–$800 (used/refurb)',
        suitability: 'Conditional',
        impact:
          'Fits 14B–32B quantized coding models well for the money, but used wear, limited warranty, and 24GB ceiling restrict larger models or heavy multi-user queues.'
      },
      {
        name: 'NVIDIA RTX 5060 Ti (16GB)',
        vram: '16GB GDDR7',
        bandwidth: '448 GB/s',
        power: '~180W TDP',
        price: '~$449–$549',
        suitability: 'Conditional',
        impact:
          'Suitable for lightweight 7B–8B autocomplete or small local experiments, but 16GB VRAM quickly bottlenecks on 30B+ models or large code context.'
      },
      {
        name: 'NVIDIA RTX 5080 (16GB)',
        vram: '16GB GDDR7',
        bandwidth: '960 GB/s',
        power: '~360W TDP',
        price: '~$1,199',
        suitability: 'Conditional',
        impact:
          'Delivers fast token speed for compact coding models and short prompts, but 16GB VRAM limits model size and multi-file agent context.'
      }
    ]
  },
  {
    id: 'consumer_flagship',
    category: 'High-Bandwidth Flagship Consumer GPU',
    badge: 'Fast Throughput / 32GB VRAM',
    recommendedDevs: '5 – 15 Devs',
    summaryNote:
      'Strong memory bandwidth and 32GB VRAM provide responsive coding performance at lower CapEx than enterprise server cards.',
    models: [
      {
        name: 'NVIDIA RTX 5090 (32GB)',
        vram: '32GB GDDR7',
        bandwidth: '1,792 GB/s',
        power: '~575W TDP',
        price: '~$1,999–$2,500+',
        suitability: 'Suitable',
        impact:
          'Well suited for 32B coding models and quantized 70B models with fast response times, though high power draw and consumer board cooling require careful chassis/PSU planning.'
      }
    ]
  },
  {
    id: 'alternative_32gb',
    category: 'Non-CUDA 32GB Workstation GPUs',
    badge: 'High VRAM / Extra Stack Testing',
    recommendedDevs: '3 – 10 Devs (Tested)',
    summaryNote:
      '32GB memory at competitive pricing, but requires validating Linux/ROCm or Vulkan/SYCL inference support before standardizing.',
    models: [
      {
        name: 'AMD Radeon AI Pro R9700 (32GB)',
        vram: '32GB',
        bandwidth: 'Workstation tier',
        power: '~300W TDP',
        price: '~$1,300',
        suitability: 'Conditional',
        impact:
          'Offers 32GB capacity at an accessible price, but ROCm/open-source inference compatibility and performance tuning should be verified during benchmarking.'
      },
      {
        name: 'Intel Arc Pro B70 (32GB)',
        vram: '32GB',
        bandwidth: 'Workstation tier',
        power: '~150W TDP',
        price: '~$949',
        suitability: 'Conditional',
        impact:
          'Attractive memory-to-cost ratio and modest power draw, but software maturity across coding inference engines and extensions is narrower than NVIDIA CUDA.'
      }
    ]
  },
  {
    id: 'unified_memory',
    category: 'Unified-Memory Desktop & Apple Silicon',
    badge: 'Large Memory / Low Multi-User Speed',
    recommendedDevs: '1 – 5 Devs / R&D',
    summaryNote:
      'Large shared memory pools let big models load easily in quiet, low-power units, but lower memory bandwidth limits concurrent team throughput.',
    models: [
      {
        name: 'NVIDIA DGX Spark GB10 (64GB / 128GB)',
        vram: '64GB / 128GB LPDDR5x Unified',
        bandwidth: '273 GB/s',
        power: '140W – 240W',
        price: '~$4,999 (64GB) / ~$5,500–$6,950 (128GB)',
        suitability: 'Conditional',
        impact:
          'Suitable for hosting large 70B+ models or local prototyping with low power draw, but 273 GB/s bandwidth slows responses when many developers send requests at once.'
      },
      {
        name: 'Apple Mac Studio (M4 Max / M5 Max / M5 Ultra)',
        vram: 'Unified Memory (by config)',
        bandwidth: 'Apple Silicon Unified',
        power: 'Low Power (Desktop)',
        price: '~$2,000–$7,000+ (by tier/memory)',
        suitability: 'Conditional',
        impact:
          'Suitable for individual or small-team local model testing and quiet office use, but less ideal for high-concurrency multi-developer production serving.'
      }
    ]
  },
  {
    id: 'enterprise_server',
    category: 'Enterprise Data Center & Workstation GPUs',
    badge: '24/7 Production & Reliability',
    recommendedDevs: '15 – 40+ Devs',
    summaryNote:
      'Built for continuous 24/7 operation with ECC memory, server cooling support, and predictable multi-user reliability.',
    models: [
      {
        name: 'NVIDIA L40S (48GB)',
        vram: '48GB GDDR6 with ECC',
        bandwidth: '864 GB/s',
        power: '~350W TDP',
        price: '~$7,500–$9,000+',
        suitability: 'Suitable',
        impact:
          'Strong fit for steady 24/7 inference serving, multi-model hosting, and team workloads with ECC memory protection and enterprise support.'
      },
      {
        name: 'NVIDIA RTX PRO 6000 Blackwell (96GB)',
        vram: '96GB GDDR7 with ECC',
        bandwidth: '1,792 GB/s',
        power: '~600W TDP',
        price: '~$8,499–$10,000+',
        suitability: 'Suitable',
        impact:
          'Well suited for large coding models, deep repository context, and isolated workload partitioning across teams without sacrificing speed.'
      }
    ]
  },
  {
    id: 'cloud_rental',
    category: 'Cloud Data Center GPUs (On-Demand Rental)',
    badge: 'Pilot & Elastic Scaling',
    recommendedDevs: 'Pilot (5–10) to Scale (50+)',
    summaryNote:
      'Eliminates upfront hardware lock-in for pilots and peak demand, provided private VPC and zero data retention controls are enforced.',
    models: [
      {
        name: 'NVIDIA L4 (24GB Cloud)',
        vram: '24GB',
        bandwidth: 'Cloud instance tier',
        power: 'Cloud-managed',
        price: '~$0.70–$1.10/hr',
        suitability: 'Suitable',
        impact:
          'Suitable for low-cost 2–4 week pilots and small/medium coding models; less suitable alone for heavy multi-user 70B+ or long-context agent workloads.'
      },
      {
        name: 'NVIDIA A100 (80GB Cloud)',
        vram: '80GB HBM2e',
        bandwidth: '~2,000 GB/s',
        power: 'Cloud-managed',
        price: '~$1.50–$2.50/hr',
        suitability: 'Suitable',
        impact:
          'Suitable for team pilots, codebase RAG, and larger coding models with high HBM2e bandwidth; continuous 24/7 rental can become costly over multi-year terms.'
      },
      {
        name: 'NVIDIA H100 (80GB Cloud)',
        vram: '80GB HBM3',
        bandwidth: '3,350 GB/s',
        power: 'Cloud-managed',
        price: '~$2.50–$3.50+/hr',
        suitability: 'Suitable',
        impact:
          'Best suited for high-concurrency production bursts and heavy agent/reasoning workloads where speed matters most, though hourly rates are highest.'
      }
    ]
  }
];

// Software stack and security controls
const SOFTWARE_STACK_ITEMS = [
  {
    title: '1. Open-Weight Coding Models (Split by Task)',
    detail:
      'Pair compact, fast models (1.5B–7B, such as Qwen2.5-Coder 7B) for real-time inline autocomplete and fill-in-the-middle (FIM) with larger coding/reasoning models (14B–32B–70B+, such as Qwen Coder, DeepSeek Coder / R1 / V3, or Llama models) for chat, debugging, unit tests, and multi-file agent edits.'
  },
  {
    title: '2. Inference Engines & IDE Extensions',
    detail:
      'Use Ollama for fast local or pilot setup and vLLM for production serving with continuous batching and higher concurrency, connected to Continue.dev or Cline inside VS Code and JetBrains IDEs.'
  },
  {
    title: '3. Permission-Aware Codebase Context (RAG)',
    detail:
      'Index approved internal repositories and documentation so the assistant understands local architecture, conventions, and APIs while respecting repository access permissions.'
  },
  {
    title: '4. Security, Access Control & Governance',
    detail:
      'Run inside a private VPC or on-premise LAN with zero external data retention and no training on company code. Enforce SSO/RBAC or per-developer API keys, audit logs, ignore rules excluding .env files and secrets/credentials, and require human code review plus automated security scans before merge.'
  }
];

// Four-phase implementation roadmap
const ROADMAP_PHASES = [
  {
    phase: 'Phase 1',
    timeline: 'Week 1',
    title: 'Spec & Model Benchmark',
    points: [
      'Confirm target programming languages, IDEs, data security rules, and priority workflows (autocomplete, chat, code review, unit tests, agent tasks).',
      'Benchmark candidate open-weight models and inference engines against VRAM, latency, and accuracy requirements.'
    ]
  },
  {
    phase: 'Phase 2',
    timeline: 'Weeks 2 – 5 (4-Week Cloud Pilot)',
    title: '4-Week Cloud Pilot',
    points: [
      'Deploy a 4-week cloud pilot for a focused group (5–10 developers) with secret filtering, access controls, and usage telemetry.',
      'Measure autocomplete/chat latency, developer adoption, context relevance, and real compute burn.'
    ]
  },
  {
    phase: 'Phase 3',
    timeline: 'Week 6',
    title: 'Evaluation & Go / No-Go Decision',
    points: [
      'Assess pilot results, developer feedback, security compliance, and 1-year vs. 3-year CAPEX/OPEX projections.',
      'Execute a formal Go / No-Go decision on production rollout and hosting mode (Private Cloud VPC, On-Premise, or Hybrid).'
    ]
  },
  {
    phase: 'Phase 4',
    timeline: 'Week 7+',
    title: 'Production Rollout & Governance',
    points: [
      'Roll out in stages across engineering teams with codebase RAG context, clear usage guidelines, and RBAC/audit logging.',
      'Maintain human-in-the-loop pull request reviews, automated security checks, and continuous latency/cost monitoring.'
    ]
  }
];

// Risks and mitigations
const RISKS_AND_MITIGATIONS = [
  {
    risk: 'Concurrency Bottlenecks & High Latency',
    mitigation:
      'Separate lightweight autocomplete models from heavier chat/agent models, use vLLM batching, match GPU memory bandwidth to concurrent load, and validate peak latency during the 4-week pilot.'
  },
  {
    risk: 'Hallucinated, Buggy, or Insecure Code',
    mitigation:
      'Keep developers in the loop with mandatory PR reviews, automated test suites, and static security scanning (SAST/dependency checks) prior to merging.'
  },
  {
    risk: 'Data Leakage, Secrets Exposure & License Risk',
    mitigation:
      'Enforce private network isolation with zero external retention, block .env/keys/credentials via ignore rules, log requests, and select open-weight models with compatible commercial licenses.'
  },
  {
    risk: 'Hardware Lock-In, Power & Maintenance Overhead',
    mitigation:
      'Validate sizing via the 4-week cloud pilot before major CapEx, verify rack power/cooling or cloud auto-scaling policies, and budget for ongoing maintenance.'
  }
];

const SECTIONS = [
  { id: 'summary', label: '1. Executive Summary', icon: FileText },
  { id: 'architecture', label: '2. Suitable Architecture', icon: Layers },
  { id: 'hardware', label: '3. GPU Models & Matrix', icon: Cpu },
  { id: 'stack', label: '4. Software & Security', icon: Lock },
  { id: 'estimator', label: '5. Cost & ROI', icon: DollarSign },
  { id: 'roadmap', label: '6. Roadmap & Risks', icon: Calendar }
];

function suitabilityBadge(status) {
  if (status === 'Suitable') {
    return {
      cls: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      Icon: CheckCircle2
    };
  }
  if (status === 'Conditional') {
    return {
      cls: 'bg-amber-100 text-amber-800 border-amber-200',
      Icon: AlertTriangle
    };
  }
  return {
    cls: 'bg-rose-100 text-rose-800 border-rose-200',
    Icon: XCircle
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState('summary');
  const [fullView, setFullView] = useState(false);
  const [gpuFilter, setGpuFilter] = useState('all');
  const [suitabilityFilter, setSuitabilityFilter] = useState('all');

  // Cost & ROI calculator state
  const [devCount, setDevCount] = useState(15);
  const [deploymentType, setDeploymentType] = useState('hybrid'); // 'hybrid' | 'cloud' | 'onprem'
  const [weeklyHoursSaved, setWeeklyHoursSaved] = useState(4);
  const [hourlyCost, setHourlyCost] = useState(35);

  const filteredGpus = useMemo(() => {
    return GPU_OPTIONS.filter((group) => gpuFilter === 'all' || group.id === gpuFilter)
      .map((group) => ({
        ...group,
        models: group.models.filter(
          (m) => suitabilityFilter === 'all' || m.suitability === suitabilityFilter
        )
      }))
      .filter((group) => group.models.length > 0);
  }, [gpuFilter, suitabilityFilter]);

  const costAndRoi = useMemo(() => {
    const pilotOpex = 450; // 4-week cloud pilot estimate (~$200-$700)
    const upfrontCapex = devCount <= 10 ? 5500 : devCount <= 25 ? 12000 : 24000;
    const monthlyPowerMaint = devCount <= 10 ? 90 : devCount <= 25 ? 160 : 280;
    const monthlyCloudOpex = Math.max(1, Math.ceil(devCount / 10)) * 850;

    let year1Total = 0;
    let year3Total = 0;

    if (deploymentType === 'cloud') {
      year1Total = monthlyCloudOpex * 12;
      year3Total = monthlyCloudOpex * 36;
    } else if (deploymentType === 'onprem') {
      year1Total = upfrontCapex + monthlyPowerMaint * 12;
      year3Total = upfrontCapex + monthlyPowerMaint * 36;
    } else {
      year1Total = pilotOpex + upfrontCapex + monthlyPowerMaint * 11;
      year3Total = pilotOpex + upfrontCapex + monthlyPowerMaint * 35;
    }

    const totalHoursSavedPerWeek = devCount * weeklyHoursSaved;
    const totalHoursSavedPerYear = totalHoursSavedPerWeek * 52;
    const estimatedAnnualValue = totalHoursSavedPerYear * hourlyCost;
    const prCycleReductionPct = Math.min(35, 10 + weeklyHoursSaved * 2);
    const reworkReductionPct = Math.min(25, 6 + weeklyHoursSaved * 1.5);

    return {
      pilotOpex,
      upfrontCapex,
      monthlyPowerMaint,
      monthlyCloudOpex,
      year1Total,
      year3Total,
      totalHoursSavedPerWeek,
      totalHoursSavedPerYear,
      estimatedAnnualValue,
      prCycleReductionPct,
      reworkReductionPct
    };
  }, [devCount, deploymentType, weeklyHoursSaved, hourlyCost]);

  const showSection = (id) => fullView || activeTab === id;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased">
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .avoid-break { break-inside: avoid; }
          body { background: #ffffff !important; }
        }
      `}</style>

      {/* Header */}
      <header className="bg-slate-900 text-white border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
                Engineering & Security Proposal
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1">
                In-House AI Coding Assistant & Agent Proposal
              </h1>
              <p className="text-sm text-slate-300 mt-1">
                Workload-aligned architecture, GPU options and suitability guide, software & security controls, CAPEX/OPEX ROI, and rollout plan.
              </p>
            </div>
            <div className="flex items-center gap-2 no-print shrink-0">
              <button
                type="button"
                onClick={() => setFullView(!fullView)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                {fullView ? 'Section View' : 'Full Proposal View'}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Print / Export
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="sticky top-0 z-20 bg-white border-b border-slate-200 no-print">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex space-x-1 overflow-x-auto py-1">
            {SECTIONS.map((sec) => {
              const Icon = sec.icon;
              const isSelected = !fullView && activeTab === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => {
                    setFullView(false);
                    setActiveTab(sec.id);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium border-b-2 whitespace-nowrap cursor-pointer ${
                    isSelected
                      ? 'border-indigo-600 text-indigo-700 bg-indigo-50/60'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {sec.label}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-10">
        {/* 1. Executive Summary */}
        {showSection('summary') && (
          <section className="space-y-4 avoid-break">
            <div className="border-b border-slate-200 pb-2.5">
              <h2 className="text-xl font-bold text-slate-900">1. Executive Summary</h2>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 text-sm sm:text-base leading-relaxed text-slate-700">
              <p>
                This proposal recommends establishing an in-house AI coding assistant and agent platform to accelerate software delivery while safeguarding proprietary source code, internal architecture, and customer data. Routing sensitive code and prompts through public external AI services creates unnecessary intellectual property exposure and compliance risk; running models inside a controlled internal boundary keeps intellectual property protected.
              </p>
              <p>
                Beyond data protection, an in-house platform gives engineering leadership predictable cost governance compared to variable per-seat pricing or open-ended external API usage. Developers gain practical assistance across routine implementation, inline completion, debugging, code review, and test generation without sacrificing security standards.
              </p>
              <p>
                To keep initial risk low, we propose a disciplined pilot-to-production rollout starting with a 4-week cloud pilot before committing to long-term infrastructure. This approach validates real latency, memory sizing, developer adoption, and unit economics prior to full-scale investment.
              </p>
            </div>
          </section>
        )}

        {/* 2. Suitable Architecture */}
        {showSection('architecture') && (
          <section className="space-y-4 avoid-break">
            <div className="border-b border-slate-200 pb-2.5">
              <h2 className="text-xl font-bold text-slate-900">2. Suitable Architecture</h2>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 text-sm sm:text-base leading-relaxed text-slate-700">
              <p>
                A suitable in-house coding architecture separates fast inline autocomplete—which requires minimal latency from a compact model—from deep chat, debugging, and multi-file coding agents that benefit from stronger reasoning and larger context. Inside VS Code or JetBrains IDEs, extensions such as Continue.dev or Cline send requests to an internal Auth & Policy Gateway that verifies user identity, enforces role-based access control and rate limits, strips excluded secret files, and records audit logs.
              </p>
              <p>
                The gateway pairs with a permission-aware Codebase RAG/context layer to supply relevant repository snippets while respecting access boundaries, then routes inference to vLLM or Ollama serving engines on isolated GPU compute. Depending on security compliance and team scale, that GPU layer can run in a Private Cloud VPC, on On-Premise hardware, or as a Hybrid setup using cloud compute for bursts/pilots and dedicated internal GPUs for steady production workloads.
              </p>
            </div>
          </section>
        )}

        {/* 3. GPU Models & Matrix */}
        {showSection('hardware') && (
          <section className="space-y-5 avoid-break">
            <div className="flex flex-col gap-3 border-b border-slate-200 pb-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h2 className="text-xl font-bold text-slate-900">3. GPU Models & Suitability Matrix</h2>
                <div className="flex flex-wrap gap-1.5 no-print">
                  {['all', 'Suitable', 'Conditional'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setSuitabilityFilter(st)}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                        suitabilityFilter === st
                          ? 'bg-slate-900 text-white'
                          : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {st === 'all' ? 'All Suitability' : st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 no-print">
                {[
                  { id: 'all', label: 'All Categories' },
                  { id: 'consumer_value', label: '3090 / 5060 Ti / 5080' },
                  { id: 'consumer_flagship', label: 'RTX 5090 (32GB)' },
                  { id: 'alternative_32gb', label: 'AMD R9700 / Intel B70' },
                  { id: 'unified_memory', label: 'DGX Spark / Mac Studio' },
                  { id: 'enterprise_server', label: 'L40S / RTX PRO 6000' },
                  { id: 'cloud_rental', label: 'Cloud L4 / A100 / H100' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setGpuFilter(tab.id)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                      gpuFilter === tab.id
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              {filteredGpus.map((group) => (
                <div key={group.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-slate-900 text-sm sm:text-base">{group.category}</span>
                      <span className="ml-2.5 text-xs font-semibold px-2 py-0.5 rounded bg-indigo-100 text-indigo-800">
                        {group.badge}
                      </span>
                      <p className="text-xs text-slate-600 mt-1">{group.summaryNote}</p>
                    </div>
                    <div className="text-xs font-semibold text-slate-700 shrink-0">
                      Fit: <span className="text-indigo-700">{group.recommendedDevs}</span>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead className="bg-white border-b border-slate-200 text-slate-500 text-xs uppercase">
                        <tr>
                          <th className="py-2.5 px-4">GPU Model</th>
                          <th className="py-2.5 px-4">Memory / VRAM</th>
                          <th className="py-2.5 px-4">Bandwidth / Power</th>
                          <th className="py-2.5 px-4">Price</th>
                          <th className="py-2.5 px-4">Verdict</th>
                          <th className="py-2.5 px-4">What Happens If Used / Suitability</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {group.models.map((m, idx) => {
                          const badge = suitabilityBadge(m.suitability);
                          const BadgeIcon = badge.Icon;
                          return (
                            <tr key={idx} className="hover:bg-slate-50/70 align-top">
                              <td className="py-3 px-4 font-semibold text-slate-900">{m.name}</td>
                              <td className="py-3 px-4 text-slate-800 font-medium">{m.vram}</td>
                              <td className="py-3 px-4 text-slate-700">
                                <div>{m.bandwidth}</div>
                                <div className="text-xs text-slate-500">{m.power}</div>
                              </td>
                              <td className="py-3 px-4 font-semibold text-indigo-700 whitespace-nowrap">
                                {m.price}
                              </td>
                              <td className="py-3 px-4 whitespace-nowrap">
                                <span
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold border ${badge.cls}`}
                                >
                                  <BadgeIcon className="w-3.5 h-3.5" />
                                  {m.suitability}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-slate-700">{m.impact}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 4. Software & Security */}
        {showSection('stack') && (
          <section className="space-y-4 avoid-break">
            <div className="border-b border-slate-200 pb-2.5">
              <h2 className="text-xl font-bold text-slate-900">4. Software Stack & Security Controls</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SOFTWARE_STACK_ITEMS.map((item, idx) => (
                <div key={idx} className="bg-white rounded-xl border border-slate-200 p-5 space-y-2">
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base">{item.title}</h3>
                  <p className="text-xs sm:text-sm leading-relaxed text-slate-700">{item.detail}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 5. Cost & ROI */}
        {showSection('estimator') && (
          <section className="space-y-5 avoid-break">
            <div className="border-b border-slate-200 pb-2.5">
              <h2 className="text-xl font-bold text-slate-900">5. Cost & ROI Model</h2>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5 text-xs sm:text-sm text-slate-700 space-y-2">
              <p>
                <strong>CAPEX vs. OPEX:</strong> On-premise hardware requires upfront CAPEX plus ongoing electricity and maintenance, whereas cloud GPUs operate as pay-as-you-go OPEX. A hybrid path—starting with a short cloud pilot and moving steady production workloads to cost-effective hardware or reserved capacity—balances speed with long-term efficiency.
              </p>
              <p>
                <strong>Practical ROI Metrics:</strong> Value is measured by engineering hours saved per week, faster PR review and debugging turnaround, reduced rework, and zero unauthorized code or credential exposure.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                <div className="flex items-center gap-2 font-bold text-sm text-slate-900">
                  <Sliders className="w-4 h-4 text-indigo-600" />
                  <span>CAPEX / OPEX & ROI Estimator</span>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>Engineering Team Size</span>
                    <span className="text-indigo-700">{devCount} developers</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="50"
                    value={devCount}
                    onChange={(e) => setDevCount(Number(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Deployment Mode</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: 'hybrid', label: 'Hybrid (Pilot+CAPEX)' },
                      { id: 'cloud', label: 'Cloud (OPEX)' },
                      { id: 'onprem', label: 'On-Prem (CAPEX)' }
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setDeploymentType(opt.id)}
                        className={`py-2 px-2 rounded-lg text-xs font-semibold border cursor-pointer ${
                          deploymentType === opt.id
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>Time Saved / Dev / Week</span>
                    <span className="text-emerald-700">{weeklyHoursSaved} hrs/wk</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={weeklyHoursSaved}
                    onChange={(e) => setWeeklyHoursSaved(Number(e.target.value))}
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>Blended Developer Rate</span>
                    <span className="text-slate-900">${hourlyCost}/hr</span>
                  </div>
                  <input
                    type="range"
                    min="15"
                    max="100"
                    step="5"
                    value={hourlyCost}
                    onChange={(e) => setHourlyCost(Number(e.target.value))}
                    className="w-full accent-slate-700 cursor-pointer"
                  />
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white rounded-xl border border-slate-200 p-5">
                  <div className="text-xs font-semibold uppercase text-slate-500">4-Week Pilot / Monthly Run</div>
                  <div className="text-2xl font-bold text-indigo-700 mt-1">
                    {deploymentType === 'cloud'
                      ? `~$${costAndRoi.monthlyCloudOpex.toLocaleString()}/mo`
                      : `~$${costAndRoi.pilotOpex.toLocaleString()} pilot`}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {deploymentType === 'cloud'
                      ? 'Estimated cloud GPU rental'
                      : `Post-pilot power/maint: ~$${costAndRoi.monthlyPowerMaint}/mo`}
                  </p>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5">
                  <div className="text-xs font-semibold uppercase text-slate-500">1-Year Cost Estimate</div>
                  <div className="text-2xl font-bold text-slate-900 mt-1">
                    ~${costAndRoi.year1Total.toLocaleString()}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {deploymentType === 'cloud'
                      ? 'Annualized cloud OPEX'
                      : `Includes ~$${costAndRoi.upfrontCapex.toLocaleString()} indicative CapEx`}
                  </p>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5">
                  <div className="text-xs font-semibold uppercase text-slate-500">3-Year Cost Estimate</div>
                  <div className="text-2xl font-bold text-slate-900 mt-1">
                    ~${costAndRoi.year3Total.toLocaleString()}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">36-month cumulative infrastructure total</p>
                </div>

                <div className="bg-slate-900 text-white rounded-xl border border-slate-800 p-5">
                  <div className="text-xs font-semibold uppercase text-emerald-400">Productivity & ROI Impact</div>
                  <div className="text-2xl font-bold mt-1">
                    {costAndRoi.totalHoursSavedPerWeek} hrs/wk saved
                  </div>
                  <p className="text-xs text-slate-300 mt-1">
                    ~${costAndRoi.estimatedAnnualValue.toLocaleString()}/yr capacity value • PR cycle ~{costAndRoi.prCycleReductionPct}% faster • Rework ~{costAndRoi.reworkReductionPct}% lower
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 6. Roadmap & Risks */}
        {showSection('roadmap') && (
          <section className="space-y-6 avoid-break">
            <div className="border-b border-slate-200 pb-2.5">
              <h2 className="text-xl font-bold text-slate-900">6. Roadmap & Risk Mitigation</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {ROADMAP_PHASES.map((p, idx) => (
                <div key={idx} className="bg-white rounded-xl border border-slate-200 p-5">
                  <div className="text-xs font-bold uppercase text-indigo-700">
                    {p.phase} • {p.timeline}
                  </div>
                  <h3 className="font-bold text-slate-900 text-base mt-1">{p.title}</h3>
                  <ul className="mt-2.5 space-y-1.5 text-xs sm:text-sm text-slate-700">
                    {p.points.map((pt, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <ChevronRight className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 font-bold text-sm text-slate-900 flex items-center gap-2">
                <Shield className="w-4 h-4 text-indigo-600" />
                <span>Key Risks & Concrete Mitigations</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="border-b border-slate-200 text-slate-500 text-xs uppercase">
                    <tr>
                      <th className="py-2.5 px-4">Risk</th>
                      <th className="py-2.5 px-4">Mitigation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {RISKS_AND_MITIGATIONS.map((item, idx) => (
                      <tr key={idx} className="align-top">
                        <td className="py-3 px-4 font-semibold text-slate-900">{item.risk}</td>
                        <td className="py-3 px-4 text-slate-700">{item.mitigation}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}