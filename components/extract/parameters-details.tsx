import { ChevronDownIcon } from "@heroicons/react/24/outline";
import type { Generation, ParsedParam } from "@/lib/generation";
import CopyToClipboard from "../ui/copy-to-clipboard";
import MetadataDisplay from "./metadata-display";

function Field({ param }: { param: ParsedParam }) {
  return (
    <CopyToClipboard
      value={String(param.value)}

      className="flex-1 justify-between rounded-none px-3 py-2.5 sm:py-3.5 text-left text-foreground first:pl-0 last:pr-1 sm:px-5 [&>svg]:text-muted-foreground"
    >
      <span className="min-w-0">
        <span className="mb-1 block text-xs font-normal text-muted-foreground sm:text-[13px]">
          {param.key}
        </span>{" "}
        <span className="block text-sm font-[550] tracking-tight wrap-anywhere sm:text-base">
          {String(param.value)}
        </span>
      </span>
    </CopyToClipboard>
  );
}

function Prompt({ title, value }: { title: string; value: string }) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between gap-2">
        <h2 className="font-mono text-[11px] font-medium tracking-widest text-muted-foreground uppercase sm:text-xs">
          {title}
        </h2>
        <CopyToClipboard
          value={value}
          label={"Copy " + title.toLowerCase()}
          className="flex-row-reverse"
        >
          Copy
        </CopyToClipboard>
      </div>
      <p className="text-[15px] leading-relaxed tracking-[-0.012em] whitespace-pre-wrap wrap-anywhere sm:text-base lg:text-[17px]">
        {value}
      </p>
    </div>
  );
}

export default function ParametersDetails({ data }: { data: Generation }) {
  const { positive, negative, model, seed, stats, settings, extra, loras } = data;
  if (!positive && !negative && !settings.length && !loras.length)
    return <MetadataDisplay content={data.raw} />;
  const formattedSettings = [
    ...settings.map(({ key, value }) => key + ": " + value),
    ...loras.map(({ name, weight }) => "LoRA: " + name + " (" + weight + ")"),
  ].join(", ");
  return (
    <>
      {positive && <Prompt title="Prompt" value={positive} />}
      {(model || seed) && (
        <div className="mt-3 sm:mt-4 flex divide-x border-y">
          {model && <Field param={model} />}
          {seed && <Field param={seed} />}
        </div>
      )}
      {!!stats.length && (
        <div className="flex flex-wrap justify-between gap-x-3 gap-y-1 py-1.5 sm:py-2.5">
          {stats.map((p) => (
            <CopyToClipboard
              key={p.key}

              value={String(p.value)}
              className="rounded-sm px-0 text-xs font-normal sm:text-[13px] enabled:[&>svg]:hidden"
            >
              {p.key === "CFG scale" ? "CFG" : p.key}{" "}
              <span className="min-w-0 font-[550] break-words text-foreground">
                {String(p.value)}
              </span>
            </CopyToClipboard>
          ))}
        </div>
      )}
      {(negative || formattedSettings) && (
        <details className="group border-t text-sm">
          <summary className="flex cursor-pointer items-center justify-between gap-2 py-3 font-medium text-muted-foreground hover:text-foreground">
            {negative && formattedSettings
              ? "Negative prompt & settings"
              : negative
                ? "Negative prompt"
                : "Generation settings"}
            <ChevronDownIcon className="size-4 transition-transform group-open:rotate-180" />
          </summary>
          <div className="space-y-2 pb-3">
            {negative && <Prompt title="Negative prompt" value={negative} />}
            {!!formattedSettings && (
              <div className="flex justify-end">
                <CopyToClipboard
                  value={formattedSettings}
                  label="Copy settings"
                  className="flex-row-reverse"
                >
                  Copy settings
                </CopyToClipboard>
              </div>
            )}
            {!!extra.length && (
              <div className="grid grid-cols-2 gap-x-5 divide-y border-t">
                {extra.map((param, i) => (
                  <Field param={param} key={i} />
                ))}
              </div>
            )}
            {loras.map(({ name, weight }, i) => (
              <div key={i} className="flex">
                <Field param={{ key: "LoRA · Weight " + weight, value: name }} />
              </div>
            ))}
          </div>
        </details>
      )}
    </>
  );
}
