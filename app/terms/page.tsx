import type { Metadata } from "next";
import LegalPage from "@/components/legal-page";

const description =
  "Terms for using Metadata Reader to inspect image metadata, copy generation settings, and save cleaned images.";

export const metadata: Metadata = {
  title: "Terms of Service",
  description,
  alternates: { canonical: "/terms" },
  openGraph: { title: "Terms of Service | Metadata Reader", description, url: "/terms" },
};

const sections = [
  {
    title: "Using Metadata Reader",
    content: (
      <p>
        By using Metadata Reader, you agree to these terms. You can inspect and clean PNG,
        JPEG, and WebP files in your browser for free, without an account.
      </p>
    ),
  },
  {
    title: "Your files and permissions",
    content: (
      <p>
        You keep the rights you hold in your files. Only process images you have permission
        to use. Finding a prompt or removing a credit does not give you permission to
        publish someone else’s work. Respect copyright, attribution requirements, and the
        privacy of people in the image.
      </p>
    ),
  },
  {
    title: "Interpreting results",
    content: (
      <p>
        Metadata Reader reads information saved in a file. That information can be
        incomplete, edited, or missing. A model name or prompt alone cannot establish who
        created an image or how it was made. The settings in our example images are
        illustrative.
      </p>
    ),
  },
  {
    title: "Before you share a cleaned image",
    content: (
      <>
        <p>
          Cleaning creates a separate copy. It can miss unfamiliar metadata, and it leaves
          visible details like faces, street signs, and watermarks in place. The filename
          itself may also reveal information.
        </p>
        <p>
          Keep your original and check the downloaded copy before sharing. Copies retain the
          filename and data needed to display the image. Cleaning removes identifying
          details from supported color profiles. If you choose to keep an unsupported
          profile, it may still contain device or creator details.
        </p>
      </>
    ),
  },
  {
    title: "Service limits",
    content: (
      <p>
        We provide the tools as available. We cannot guarantee uninterrupted access,
        accurate results for every file, or complete removal of sensitive information. These
        terms do not limit any rights you have under applicable law that cannot be waived.
      </p>
    ),
  },
  {
    title: "Updates and questions",
    content: (
      <p>
        We’ll post changes on this page and update the date above. For questions about these
        terms, email{" "}
        <a href="mailto:contact@metadata-reader.com">contact@metadata-reader.com</a>.
      </p>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      title={
        <>
          Terms of <em>Service.</em>
        </>
      }
      summary="These terms explain how you can use Metadata Reader and what to check before relying on the results."
      related={{ href: "/privacy", label: "Privacy Policy" }}
      sections={sections}
    />
  );
}
