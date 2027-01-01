"use client";
import type { Metadata } from "@/lib/types";
import {
  AdjustmentsHorizontalIcon,
  BeakerIcon,
  CheckIcon,
  ClockIcon,
  Cog6ToothIcon,
  CubeIcon,
  FingerPrintIcon,
  PaintBrushIcon,
  PhotoIcon,
  PuzzlePieceIcon,
  SparklesIcon,
  Square3Stack3DIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";
import { useMemo, useState } from "react";
import CopyToClipboard from "../ui/copy-to-clipboard";

type ParametersDetailsProps = {
  metadata: Metadata;
  parametersSections: string;
  kindOfPrompt: string | null;
};

type ParsedParam = { key: string; value: string };
type ParsedLora = { name: string; weight: number };
type ParsedComfyUI = {
  positive: string;
  negative: string;
  params: ParsedParam[];
  loras: ParsedLora[];
  modelParams: ParsedParam[];
};

const PARAM_ICON_MAP: Record<string, React.ComponentType<React.SVGProps<SVGSVGElement>>> = {
  Steps: AdjustmentsHorizontalIcon,
  Sampler: BeakerIcon,
  "CFG scale": AdjustmentsHorizontalIcon,
  CFG: AdjustmentsHorizontalIcon,
  Seed: FingerPrintIcon,
  Size: PhotoIcon,
  Model: CubeIcon,
  Checkpoint: CubeIcon,
  "Clip skip": Cog6ToothIcon,
  Scheduler: ClockIcon,
  Denoise: PaintBrushIcon,
  "Noise schedule": ClockIcon,
  LoRA: PuzzlePieceIcon,
  VAE: Square3Stack3DIcon,
};

function parseA1111Loras(prompt: string): ParsedLora[] {
  const loras: ParsedLora[] = [];
  const loraRegex = /<lora:([^:>]+):([\d.]+)>/g;
  let match;
  while ((match = loraRegex.exec(prompt)) !== null) {
    loras.push({ name: match[1], weight: parseFloat(match[2]) });
  }
  return loras;
}

function parseA1111Settings(raw: string): ParsedParam[] {
  const pairs: ParsedParam[] = [];
  const regex = /([A-Za-z][A-Za-z0-9 ]*?):\s*(.*?)(?=,\s*[A-Za-z][A-Za-z0-9 ]*?:|$)/g;
  let match;
  while ((match = regex.exec(raw)) !== null) {
    pairs.push({ key: match[1].trim(), value: match[2].trim() });
  }
  return pairs;
}

function parseComfyUIData(promptJson: string): ParsedComfyUI {
  const sanitized = promptJson.replace(/\bNaN\b/g, "null");
  const nodes: Record<string, { class_type: string; inputs: Metadata }> =
    JSON.parse(sanitized);
  const params: ParsedParam[] = [];
  const loras: ParsedLora[] = [];
  const modelParams: ParsedParam[] = [];
  let positive = "";
  let negative = "";

  const nodeEntries = Object.entries(nodes);

  // KSampler: extract sampler params and trace prompt connections
  for (const [, node] of nodeEntries) {
    if (node.class_type === "KSampler" || node.class_type === "KSamplerAdvanced") {
      const inp = node.inputs;
      if (inp.seed !== undefined) params.push({ key: "Seed", value: String(inp.seed) });
      if (inp.steps !== undefined) params.push({ key: "Steps", value: String(inp.steps) });
      if (inp.cfg !== undefined) params.push({ key: "CFG", value: String(inp.cfg) });
      if (inp.sampler_name) params.push({ key: "Sampler", value: inp.sampler_name });
      if (inp.scheduler) params.push({ key: "Scheduler", value: inp.scheduler });
      if (inp.denoise !== undefined && inp.denoise !== 1)
        params.push({ key: "Denoise", value: String(inp.denoise) });

      // Trace positive/negative prompt references
      if (Array.isArray(inp.positive)) {
        const ref = nodes[inp.positive[0]];
        if (typeof ref?.inputs?.text === "string") positive = ref.inputs.text;
      }
      if (Array.isArray(inp.negative)) {
        const ref = nodes[inp.negative[0]];
        if (typeof ref?.inputs?.text === "string") negative = ref.inputs.text;
      }
    }
  }

  // Checkpoint
  for (const [, node] of nodeEntries) {
    if (
      node.class_type === "CheckpointLoaderSimple" ||
      node.class_type === "CheckpointLoader"
    ) {
      if (node.inputs.ckpt_name)
        modelParams.push({
          key: "Checkpoint",
          value: node.inputs.ckpt_name,
        });
    }
  }

  // VAE
  for (const [, node] of nodeEntries) {
    if (node.class_type === "VAELoader") {
      if (node.inputs.vae_name)
        modelParams.push({ key: "VAE", value: node.inputs.vae_name });
    }
  }

  // Size from EmptyLatentImage
  for (const [, node] of nodeEntries) {
    if (node.class_type === "EmptyLatentImage") {
      const w = node.inputs.width;
      const h = node.inputs.height;
      if (w && h) params.push({ key: "Size", value: `${w}x${h}` });
    }
  }

  // LoRAs
  for (const [, node] of nodeEntries) {
    if (node.class_type === "LoraLoader") {
      const name = node.inputs.lora_name;
      const weight = node.inputs.strength_model;
      if (name) loras.push({ name, weight: weight ?? 1 });
    }

    // CR LoRA Stack (numbered slots: lora_name_1, switch_1, model_weight_1, ...)
    if (node.class_type === "CR LoRA Stack") {
      for (let i = 1; ; i++) {
        const name = node.inputs[`lora_name_${i}`];
        if (name === undefined) break;
        const switchVal = node.inputs[`switch_${i}`];
        if (switchVal === "Off" || name === "None") continue;
        const weight = node.inputs[`model_weight_${i}`];
        loras.push({ name, weight: weight ?? 1 });
      }
    }
  }

  return { positive, negative, params, loras, modelParams };
}

type ParsedNovelAI = {
  positive: string;
  negative: string;
  params: ParsedParam[];
  modelParams: ParsedParam[];
};

function parseNovelAIData(commentJson: string, source?: string): ParsedNovelAI {
  const data = JSON.parse(commentJson);
  const params: ParsedParam[] = [];
  const modelParams: ParsedParam[] = [];

  // Prompts — prefer v4 format, fallback to flat fields
  const positive = data.v4_prompt?.caption?.base_caption ?? data.prompt ?? "";
  const negative = data.v4_negative_prompt?.caption?.base_caption ?? data.uc ?? "";

  // Model from Source field
  if (source) {
    modelParams.push({ key: "Model", value: source });
  }

  // Core generation params
  if (data.steps !== undefined) params.push({ key: "Steps", value: String(data.steps) });
  if (data.sampler) params.push({ key: "Sampler", value: data.sampler });
  if (data.scale !== undefined)
    params.push({ key: "CFG scale", value: String(data.scale) });
  if (data.seed !== undefined) params.push({ key: "Seed", value: String(data.seed) });
  if (data.width && data.height)
    params.push({ key: "Size", value: `${data.width}x${data.height}` });
  if (data.noise_schedule)
    params.push({ key: "Noise schedule", value: data.noise_schedule });

  return { positive, negative, params, modelParams };
}

function parseGeneration({
  kindOfPrompt,
  metadata,
  parametersSections,
}: ParametersDetailsProps): ParsedComfyUI | null {
  if (kindOfPrompt === "parameters") {
    const index = parametersSections.search(/\bSteps:\s*\d+/);
    const prompts = index < 0 ? parametersSections : parametersSections.slice(0, index);
    const [positive, negative = ""] = prompts.split(/Negative prompt:\s*/i, 2);
    const settings = index < 0 ? [] : parseA1111Settings(parametersSections.slice(index));
    return {
      positive: positive.trim(),
      negative: negative.trim(),
      params: settings.filter(({ key }) => Object.hasOwn(PARAM_ICON_MAP, key)),
      loras: parseA1111Loras(positive),
      modelParams: [],
    };
  }
  // Some tools store a plain text prompt or an incomplete JSON workflow.
  try {
    if (kindOfPrompt === "novelai") {
      return { ...parseNovelAIData(parametersSections, metadata.Source), loras: [] };
    }
    if (kindOfPrompt === "prompt") return parseComfyUIData(parametersSections);
  } catch {
    return null;
  }
  return null;
}

function ParamCard({ param, weight }: { param: ParsedParam; weight?: number }) {
  const [copied, setCopied] = useState(false);
  const Icon = PARAM_ICON_MAP[param.key] ?? Cog6ToothIcon;
  const value = String(param.value);
  const [failed, setFailed] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      setFailed(true);
    }
    setTimeout(() => {
      setCopied(false);
      setFailed(false);
    }, 1600);
  }

  return (
    <button
      type="button"
      onClick={copy}
      title={value}
      className="group min-w-0 rounded-xl border bg-background/70 p-3 text-left transition-colors hover:border-primary/45 hover:bg-muted/70 sm:p-4"
    >
      {!copied && !failed && <span className="sr-only">Copy </span>}
      <span
        className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"
        aria-live="polite"
      >
        {copied ? (
          <CheckIcon className="size-4 text-primary" />
        ) : (
          <Icon className="size-4 shrink-0 group-hover:text-primary" />
        )}
        <span className="truncate">
          {copied ? "Copied" : failed ? "Copy failed" : param.key}
        </span>
        {weight !== undefined && <span className="ml-auto"> Weight {String(weight)}</span>}
      </span>{" "}
      <span className="mt-1.5 block font-mono text-[13px] font-medium wrap-anywhere sm:text-sm">
        {value}
      </span>
    </button>
  );
}

export default function ParametersDetails({
  metadata,
  kindOfPrompt,
  parametersSections,
}: ParametersDetailsProps) {
  const data = useMemo(
    () => parseGeneration({ metadata, kindOfPrompt, parametersSections }),
    [metadata, kindOfPrompt, parametersSections],
  );
  const settings = data ? [...data.modelParams, ...data.params] : [];
  const prompts = [
    { title: "Positive prompt", icon: SparklesIcon, value: data?.positive },
    { title: "Negative prompt", icon: XCircleIcon, value: data?.negative },
  ];
  const hasSettings = settings.length > 0 || !!data?.loras.length;
  const formattedSettings = [
    ...settings.map(({ key, value }) => `${key}: ${value}`),
    ...(data?.loras ?? []).map(({ name, weight }) => `LoRA: ${name} (${weight})`),
  ].join(", ");

  if (!data || (!data.positive && !data.negative && !hasSettings)) {
    return (
      <pre className="rounded-xl bg-muted/60 p-4 text-sm leading-relaxed break-all whitespace-pre-wrap">
        {parametersSections}
      </pre>
    );
  }

  return (
    <div className="space-y-5">
      {prompts.map(({ title, icon: Icon, value }) =>
        typeof value === "string" && value.trim() ? (
          <section key={title}>
            <div className="mb-1.5 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-[550] tracking-tight">
                <Icon className="size-[1.1rem] text-primary" /> {title}
              </h2>
              <CopyToClipboard value={value} label={`Copy ${title.toLowerCase()}`} />
            </div>
            <p className="rounded-xl bg-muted/65 p-4 text-sm leading-relaxed whitespace-pre-wrap wrap-anywhere">
              {value}
            </p>
          </section>
        ) : null,
      )}
      {hasSettings && (
        <section>
          <div className="mb-1.5 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-[550] tracking-tight">
              <Cog6ToothIcon className="size-[1.1rem] text-primary" /> Generation settings
            </h2>
            <CopyToClipboard label="Copy settings" value={formattedSettings} />
          </div>
          <div className="grid grid-cols-2 items-stretch gap-2.5 lg:grid-cols-3">
            {settings.map((param, index) => (
              <ParamCard key={index} param={param} />
            ))}
          </div>
          {!!data.loras.length && (
            <div className="mt-2.5 grid gap-2.5">
              {data.loras.map((lora, index) => (
                <ParamCard
                  key={index}
                  param={{ key: "LoRA", value: lora.name }}
                  weight={lora.weight}
                />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
