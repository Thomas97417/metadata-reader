import { EnvelopeIcon } from "@heroicons/react/24/outline";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/buttons/button";

const faqs = [
  {
    question: "What is Metadata Reader?",
    answer:
      "It’s a free tool for inspecting and removing the information stored inside an image. Extract shows you the embedded data. Clean saves a separate copy for sharing.",
  },
  {
    question: "Which AI tools are supported?",
    answer:
      "The reader recognizes generation settings from AUTOMATIC1111, ComfyUI, and NovelAI. Depending on the file, you can find prompts, negative prompts, model names, seeds, samplers, and even a ComfyUI workflow in the raw data.",
    subject: "Tool support request",
    action: "Request another tool",
  },
  {
    question: "Do you upload my images?",
    answer:
      "Your browser reads and cleans the files on your device. You can move between the tools without losing your selection. Refreshing or closing the page clears it.",
  },
  {
    question: "Which file formats can I use?",
    answer:
      "Both tools accept PNG, JPEG, and WebP files. For the best chance of finding generation settings, use the original file exported by the generator.",
  },
  {
    question: "What does cleaning remove?",
    answer:
      "Cleaning removes embedded data such as EXIF location and camera details, prompts, and generation settings. It leaves visible content, including watermarks, in place. WebP images are re-encoded, which may change the file size and quality.",
  },
  {
    question: "Can I clean several images at once?",
    answer:
      "Yes. Drop your images into Clean, choose a filename suffix, and select Clean all. Save files individually or download the whole batch as a ZIP archive.",
  },
  {
    question: "Why are my LoRAs missing?",
    answer:
      "LoRA detection depends on the loader node in your workflow. If a custom ComfyUI node is missing from the results, check the raw data and tell us the name of the node.",
    subject: "LoRA node support request",
    action: "Suggest a LoRA node",
  },
  {
    question: "Why can’t I see a prompt?",
    answer:
      "Some generators don’t save a prompt, and social platforms often strip metadata. Screenshots also lose the original information. The reader can only recover what is still in the file.",
  },
  {
    question: "Is there a usage limit?",
    answer:
      "Both tools are free and require no account. Large batches depend on the memory available to your browser. Try a smaller batch if your device runs low.",
  },
];

export default function FaqPage() {
  return (
    <main className="shell grid items-start gap-10 py-14 md:py-22 lg:grid-cols-[0.85fr_1.4fr] lg:gap-[7%]">
      <div className="lg:sticky lg:top-16">
        <p className="eyebrow mb-6">FAQ</p>
        <h1 className="display max-w-[11em]">
          Frequently asked <em>questions.</em>
        </h1>
        <p className="mt-7 mb-4 text-muted-foreground">Still need a hand?</p>
        <Button asChild variant="outline">
          <a href="mailto:contact@metadata-reader.com?subject=Question%20about%20Metadata%20Reader">
            <EnvelopeIcon />
            Contact us
          </a>
        </Button>
      </div>
      <Accordion type="single" collapsible className="border-t">
        {faqs.map(({ question, answer, subject, action }) => (
          <AccordionItem value={question} key={question}>
            <AccordionTrigger className="gap-5 py-5 text-left text-[1.05rem] tracking-[-0.025em] hover:text-primary hover:no-underline sm:py-6 sm:text-xl">
              {question}
            </AccordionTrigger>
            <AccordionContent className="max-w-[42rem] pr-8 text-base leading-relaxed text-muted-foreground">
              <p className="mb-1.5">{answer}</p>
              {subject && (
                <a
                  className="my-2 inline-block text-sm font-medium text-primary hover:underline"
                  href={`mailto:contact@metadata-reader.com?subject=${encodeURIComponent(subject)}`}
                >
                  {action}
                </a>
              )}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </main>
  );
}
