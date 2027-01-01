import type { Metadata } from "next";
import LegalPage from "@/components/legal-page";

const description =
  "How Metadata Reader handles your images in the browser, uses website analytics, and responds to privacy requests.";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description,
  alternates: { canonical: "/privacy" },
  openGraph: { title: "Privacy Policy | Metadata Reader", description, url: "/privacy" },
};

const sections = [
  {
    title: "Your images and metadata",
    content: (
      <>
        <p>
          Metadata Reader reads embedded details such as prompts and GPS coordinates in your
          browser. It creates cleaned copies and ZIP archives on your device. Your files
          stay on your device during processing.
        </p>
        <p>
          You can switch pages without losing your selection. Remove an image in Tools,
          clear the batch, or reload the tab to clear your selection. Files you download and
          text you copy remain in your downloads or clipboard until you or your device clear
          them.
        </p>
      </>
    ),
  },
  {
    title: "Visiting the site",
    content: (
      <p>
        Our hosting provider receives information such as your IP address, the page
        requested, and your browser type to deliver and protect the site. Loading an example
        requests one of our sample files. You don’t need an account to use the tools.
      </p>
    ),
  },
  {
    title: "Website analytics",
    content: (
      <>
        <p>
          We use{" "}
          <a href="https://vercel.com/docs/analytics/privacy-policy">
            Vercel Web Analytics
          </a>{" "}
          to understand which pages people visit. Reports can include the referring site,
          approximate location, browser, and device type.
        </p>
        <p>
          When enabled,{" "}
          <a href="https://posthog.com/docs/product-analytics/autocapture">PostHog</a> helps
          us understand how people use the tools. It can record page views, clicks, and the
          text or attributes of controls you interact with. These can include a filename or
          a generation setting displayed on a button.
        </p>
      </>
    ),
  },
  {
    title: "Cookies and browser storage",
    content: (
      <>
        <p>
          Your browser saves your theme preference in local storage. PostHog can also use a{" "}
          <a href="https://posthog.com/docs/libraries/js/persistence">
            first-party cookie and local storage
          </a>{" "}
          to recognize a browser across visits. The cookie has a default lifetime of one
          year.
        </p>
        <p>
          You can block cookies or clear this site’s data in your browser settings. Clearing
          site data resets saved preferences and identifiers on that browser. It does not
          erase analytics events already received by a provider.
        </p>
      </>
    ),
  },
  {
    title: "Contacting us",
    content: (
      <p>
        If you send us an email, we receive your address, message, and any attachments you
        include. We use them to respond to your request. For troubleshooting, describe the
        issue or use a sample file instead of sending a private image.
      </p>
    ),
  },
  {
    title: "Your privacy rights",
    content: (
      <>
        <p>
          Depending on where you live, you may have the right to access, correct, delete, or
          obtain a copy of your personal data, and to restrict or object to its use. You may
          also file a complaint with your local data protection authority.
        </p>
        <p>
          To make a request or ask about this policy, contact Metadata Reader at{" "}
          <a href="mailto:contact@metadata-reader.com">contact@metadata-reader.com</a>.
          We’ll publish any changes to this policy here and update the date above.
        </p>
      </>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title={
        <>
          Privacy <em>Policy.</em>
        </>
      }
      summary="Your browser processes your images. This policy explains what stays on your device and what information we receive when you visit the site."
      related={{ href: "/terms", label: "Terms of Service" }}
      sections={sections}
    />
  );
}
