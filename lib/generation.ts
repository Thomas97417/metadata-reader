import type { Metadata } from "@/lib/types";

type ParametersDetailsProps = {
  metadata: Metadata;
  parametersSections: string;
  kindOfPrompt: string | null;
};

export type ParsedParam = { key: string; value: string };
type ParsedLora = { name: string; weight: number };
type ParsedComfyUI = {
  positive: string;
  negative: string;
  params: ParsedParam[];
  loras: ParsedLora[];
  modelParams: ParsedParam[];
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
      params: settings,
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

export function generationInfo(metadata: Metadata) {
  const novel =
    metadata.Software === "NovelAI" || String(metadata.Source).startsWith("NovelAI");
  const kindOfPrompt =
    novel && typeof metadata.Comment === "string"
      ? "novelai"
      : typeof metadata.parameters === "string"
        ? "parameters"
        : typeof metadata.prompt === "string"
          ? "prompt"
          : null;
  if (!kindOfPrompt) return null;
  const raw = String(
    kindOfPrompt === "novelai" ? metadata.Comment : metadata[kindOfPrompt],
  ).replace(/\uFFFD/g, " ");
  const data = parseGeneration({ kindOfPrompt, metadata, parametersSections: raw });
  const settings = data ? [...data.modelParams, ...data.params] : [];
  const find = (...names: string[]) => settings.find((param) => names.includes(param.key));
  const model = find("Model", "Checkpoint");
  const seed = find("Seed");
  const stats = [find("Steps"), find("CFG scale", "CFG"), find("Sampler")].filter(
    (p): p is ParsedParam => !!p,
  );
  const extra = settings.filter((p) => p !== model && p !== seed && !stats.includes(p));
  return {
    raw,
    positive: typeof data?.positive === "string" ? data.positive : "",
    negative: typeof data?.negative === "string" ? data.negative : "",
    settings,
    model,
    seed,
    stats,
    extra,
    loras: data?.loras ?? [],
    generator:
      metadata.Software === "Metadata Reader sample"
        ? "Example"
        : kindOfPrompt === "novelai"
          ? "NovelAI"
          : kindOfPrompt === "parameters"
            ? "AUTOMATIC1111"
            : "ComfyUI",
  };
}

export type Generation = NonNullable<ReturnType<typeof generationInfo>>;
