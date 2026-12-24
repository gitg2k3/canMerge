// Transactional emails (spec §12, React Email). Plain layout; every email carries sender ID and the footer disclaimer.
import { Body, Container, Head, Heading, Hr, Html, Link, Preview, Section, Text } from "@react-email/components";
import type { ReactNode } from "react";
import { disclaimers } from "@/lib/compliance/disclaimers";
import type { CheckResult } from "@/lib/eligibility/types";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://canmerge.net";
const text = { fontSize: "15px", lineHeight: "24px", color: "#1a1a1a" };

function Layout({ preview, children, marketing }: { preview: string; children: ReactNode; marketing?: boolean }) {
  return (
    <Html lang="en">
      <Head />
      <Preview>{preview}</Preview>
      <Body style={{ backgroundColor: "#ffffff", fontFamily: "Arial, sans-serif" }}>
        <Container style={{ maxWidth: "560px", padding: "24px" }}>
          {children}
          <Hr />
          {/* C11 sender identification; marketing mail also says how to unsubscribe. */}
          <Text style={{ fontSize: "12px", color: "#555" }}>
            CanMerge Immigration Inc. · 96 Kennedy Rd S, Brampton, ON L6W 3E7, Canada · info@canmerge.net · <Link href={SITE}>{SITE.replace(/^https?:\/\//, "")}</Link>
            {marketing && <> · To stop these emails, reply &quot;unsubscribe&quot; or use the link in any alert.</>}
          </Text>
          <Text style={{ fontSize: "12px", color: "#555" }}>{disclaimers.footer}</Text>
        </Container>
      </Body>
    </Html>
  );
}

const fitLabel = { likely: "Likely fit", possible: "Possible fit", unlikely: "Unlikely fit" } as const;

export function CheckResultEmail({ name, result, resultId }: { name: string; result: CheckResult; resultId: string }) {
  return (
    <Layout preview="Your CanMerge eligibility check result">
      <Heading as="h1" style={{ fontSize: "22px" }}>Your eligibility check</Heading>
      <Text style={text}>Hi {name},</Text>
      {/* §13.3: disclaimer above the score. */}
      <Text style={{ ...text, backgroundColor: "#fff7e0", padding: "12px" }}>{disclaimers.toolResult}</Text>
      {result.crsEstimate && <Text style={text}><strong>Estimated CRS score: {result.crsEstimate.total}</strong></Text>}
      <Section>
        {result.pathways.map((p) => <Text key={p.id} style={text}>{fitLabel[p.fit]}: {p.id.replace(/-/g, " ")}</Text>)}
      </Section>
      <Text style={{ ...text, fontSize: "13px", color: "#555" }}>Rules as of {result.ruleSetDate} (rule set {result.ruleSetVersion}).</Text>
      <Text style={text}><Link href={`${SITE}/book?result=${resultId}`}>Book a consultation with a licensed consultant</Link></Text>
    </Layout>
  );
}

export function ContactReceiptEmail({ name }: { name: string }) {
  return (
    <Layout preview="We got your message">
      <Heading as="h1" style={{ fontSize: "22px" }}>We got your message</Heading>
      <Text style={text}>Hi {name}, thanks for getting in touch. We&apos;ll reply within one business day.</Text>
      <Text style={text}>Sending a message doesn&apos;t create a client relationship. Please don&apos;t send documents by email; your consultant will tell you how to share them securely.</Text>
    </Layout>
  );
}

export function ToolResultEmail({ tool, summary }: { tool: string; summary: string[] }) {
  return (
    <Layout preview={`Your ${tool} result`}>
      <Heading as="h1" style={{ fontSize: "22px" }}>Your {tool} result</Heading>
      <Text style={{ ...text, backgroundColor: "#fff7e0", padding: "12px" }}>{disclaimers.toolResult}</Text>
      {summary.map((line) => <Text key={line} style={text}>{line}</Text>)}
      <Text style={text}><Link href={`${SITE}/check`}>Take the free eligibility check</Link></Text>
    </Layout>
  );
}

export function AlertsConfirmEmail() {
  return (
    <Layout preview="You're subscribed to draw alerts" marketing>
      <Heading as="h1" style={{ fontSize: "22px" }}>You&apos;re subscribed to draw alerts</Heading>
      <Text style={text}>We&apos;ll email you when IRCC announces a new Express Entry draw. You can unsubscribe at any time.</Text>
    </Layout>
  );
}

/** Internal: tells staff a new website message arrived. Holds no message text; staff read it in the admin. */
export function StaffNoticeEmail({ kind, adminUrl }: { kind: string; adminUrl: string }) {
  return (
    <Layout preview={`New ${kind} on the website`}>
      <Text style={text}>A new {kind} arrived on the website. Open it in the admin: <Link href={adminUrl}>{adminUrl}</Link></Text>
    </Layout>
  );
}
