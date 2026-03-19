import Link from "next/link";
import Logo from "@/components/Logo";
import { Linkedin, Twitter, Github, Instagram } from "lucide-react";

export default function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-sm">
            <div className="flex items-center gap-3">
              <Logo className="h-9 w-9" />
              <p className="text-sm font-semibold text-slate-900">UNITRAPAY</p>
            </div>
            <p className="mt-3 text-sm text-slate-600">
              The modern standard for business financial management and real-time reconciliation.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition-all hover:border-blue-600 hover:bg-blue-50 hover:text-blue-600"
                title="LinkedIn"
              >
                <Linkedin className="h-5 w-5" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition-all hover:border-sky-500 hover:bg-sky-50 hover:text-sky-500"
                title="Twitter"
              >
                <Twitter className="h-5 w-5" />
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition-all hover:border-slate-900 hover:bg-slate-50 hover:text-slate-900"
                title="GitHub"
              >
                <Github className="h-5 w-5" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition-all hover:border-pink-500 hover:bg-pink-50 hover:text-pink-500"
                title="Instagram"
              >
                <Instagram className="h-5 w-5" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-10 text-sm sm:grid-cols-3">
            <div className="grid gap-3">
              <p className="font-semibold text-slate-900">Product</p>
              <a href="/#features" className="text-slate-600 no-underline hover:text-slate-900">
                Features
              </a>
              <a href="/#integrations" className="text-slate-600 no-underline hover:text-slate-900">
                Integrations
              </a>
              <a href="/#pricing" className="text-slate-600 no-underline hover:text-slate-900">
                Pricing
              </a>
              <Link href="/dashboard" className="text-slate-600 no-underline hover:text-slate-900">
                Dashboard
              </Link>
            </div>
            <div className="grid gap-3">
              <p className="font-semibold text-slate-900">Company</p>
              <a href="/#resources" className="text-slate-600 no-underline hover:text-slate-900">
                About Us
              </a>
              <a href="/#resources" className="text-slate-600 no-underline hover:text-slate-900">
                Careers
              </a>
              <a href="/#resources" className="text-slate-600 no-underline hover:text-slate-900">
                Blog
              </a>
              <a href="mailto:sales@example.com" className="text-slate-600 no-underline hover:text-slate-900">
                Contact
              </a>
            </div>
            <div className="grid gap-3">
              <p className="font-semibold text-slate-900">Legal</p>
              <a href="#" className="text-slate-600 no-underline hover:text-slate-900">
                Privacy Policy
              </a>
              <a href="#" className="text-slate-600 no-underline hover:text-slate-900">
                Terms of Service
              </a>
              <a href="#" className="text-slate-600 no-underline hover:text-slate-900">
                Cookie Policy
              </a>
              <a href="#" className="text-slate-600 no-underline hover:text-slate-900">
                Security
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} UNITRAPAY Inc. All rights reserved.</p>
          <p>English (US)</p>
        </div>
      </div>
    </footer>
  );
}
