import { Metadata } from 'next';
import { getURL } from '@/utils/helpers';

export const metadata: Metadata = {
  title: 'Privacy Notice | Polymarket Analytics',
  description:
    'Privacy notice and data collection policies for Polymarket Analytics.',
  alternates: {
    canonical: getURL('privacy')
  },
  openGraph: {
    title: 'Privacy Notice | Polymarket Analytics',
    description:
      'Privacy notice and data collection policies for Polymarket Analytics.',
    url: getURL('privacy'),
    type: 'website',
    siteName: 'Polymarket Analytics',
    images: [
      {
        url: getURL('opengraph-image.jpeg?v=2'),
        width: 1200,
        height: 600,
        alt: 'Polymarket Analytics Privacy Notice'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    site: '@poly_data',
    creator: '@Primo_Data',
    title: 'Privacy Notice | Polymarket Analytics',
    description:
      'Privacy notice and data collection policies for Polymarket Analytics.',
    images: [getURL('opengraph-image.jpeg?v=2')]
  }
};

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-8 text-black">
      <article className="space-y-6">
        <h1 className="text-4xl font-bold mb-4">Privacy Notice</h1>

        <p className="text-sm text-muted-foreground">
          Last updated: {new Date().toLocaleDateString()}
        </p>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">Overview</h2>
          <p className="text-base leading-relaxed">
            This Privacy Notice explains how we collect and use information when
            you visit our website.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">Information We Collect</h2>
          <p className="text-base leading-relaxed">
            We use Vercel Analytics to collect anonymous usage data about how
            visitors interact with our website. This helps us improve our
            services and user experience.
            <br />
            <br />
            Vercel's Web Analytics tool only stores anonymized data and does not
            collect or store information that could identify a user or
            reconstruct their browsing session.
          </p>

          <div className="space-y-2">
            <h3 className="text-xl font-semibold">Analytics Data Collection</h3>
            <ul className="list-disc pl-6 space-y-1">
              <li>Pages visited</li>
              <li>Time spent on pages</li>
              <li>Browser type and version</li>
              <li>Device type</li>
              <li>Operating system</li>
              <li>Approximate geographic location (country/region level)</li>
              <li>Performance metrics</li>
              <li>Navigation patterns</li>
            </ul>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">
            How We Use This Information
          </h2>
          <ul className="list-disc pl-6 space-y-1">
            <li>Analyze website performance</li>
            <li>Understand user behavior and preferences</li>
            <li>Improve our website's functionality</li>
            <li>Enhance user experience</li>
            <li>Identify and fix technical issues</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">Data Storage and Security</h2>
          <ul className="list-disc pl-6 space-y-1">
            <li>All data is collected and processed by Vercel Analytics</li>
            <li>Data is stored securely on Vercel's servers</li>
            <li>
              We do not collect or store personally identifiable information
            </li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">Contact Us</h2>
          <p className="text-base leading-relaxed">
            If you have any questions about this Privacy Notice, please contact
            us.
          </p>
        </section>
      </article>
    </div>
  );
}
