import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import styles from "./faq.module.css";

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
      "Both tools accept PNG, JPEG, and WebP files. Use the original export to find generation settings. Cleaning a WebP re-encodes the image, which can change its size and quality.",
  },
  {
    question: "What does cleaning remove?",
    defaultOpen: true,
    answer:
      "Clean removes EXIF data like GPS coordinates and camera settings, as well as AI prompts and seeds. Visible watermarks stay in place.",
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
    <main className={`shell ${styles.faq}`}>
      <header className={styles.intro}>
        <h1>
          Your questions,
          <br />
          answered<span className="text-vermillion">.</span>
        </h1>
        <p>
          Learn how to find AI prompts and remove metadata from your images.
          <br />
          Still have questions?{" "}
          <a
            href="mailto:contact@metadata-reader.com?subject=Question%20about%20Metadata%20Reader"
            className="whitespace-nowrap underline decoration-current/50 underline-offset-4 hover:text-primary"
          >
            Contact us
          </a>
          .
        </p>
      </header>
      <Accordion
        type="single"
        collapsible
        defaultValue={faqs.find((faq) => faq.defaultOpen)?.question}
        className={styles.questions}
      >
        {faqs.map(({ question, answer, subject, action }) => (
          <AccordionItem
            value={question}
            key={question}
            className="border-dashed last:border-b-0"
          >
            <AccordionTrigger className={styles.question}>{question}</AccordionTrigger>
            <AccordionContent className={styles.answer}>
              <p>{answer}</p>
              {subject && (
                <a
                  className="mt-3 inline-block font-medium text-primary underline-offset-4 hover:underline"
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
