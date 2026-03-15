'use client';

import Link from 'next/link';
import { ArrowRight, Zap, Table2, Package } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-[#131314]">
      {/* Header */}
      <header className="border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-[#131314] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-lg font-medium tracking-tight text-gray-900 dark:text-gray-50">
            Vision Hub
          </h1>
          <Link
            href="/login"
            className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-50 transition-colors"
          >
            Sign In
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-6 py-20 md:py-32">
        <div className="max-w-3xl mx-auto text-center space-y-8">
          <div className="space-y-4">
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-gray-900 dark:text-gray-50">
              Intelligent Vision & OCR Processing
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              Edge-deployed AI for lightning-fast document analysis, table extraction, and advanced vision understanding. Process images and batches with precision.
            </p>
          </div>

          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 bg-gray-900 dark:bg-gray-50 text-white dark:text-gray-900 font-medium px-6 py-3 rounded-lg hover:shadow-md transition-all duration-200"
          >
            Go to Dashboard
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Features Grid */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-3 p-6 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/20">
            <div className="flex items-center gap-3">
              <Zap className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              <h3 className="font-medium text-gray-900 dark:text-gray-50">Edge-Fast OCR</h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Lightning-quick text extraction optimized for edge deployment. Process documents in milliseconds.
            </p>
          </div>

          <div className="space-y-3 p-6 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/20">
            <div className="flex items-center gap-3">
              <Table2 className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              <h3 className="font-medium text-gray-900 dark:text-gray-50">Advanced Data Extraction</h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Intelligent table and structured data extraction with AI-powered understanding.
            </p>
          </div>

          <div className="space-y-3 p-6 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/20">
            <div className="flex items-center gap-3">
              <Package className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              <h3 className="font-medium text-gray-900 dark:text-gray-50">Batch Processing</h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Upload ZIP files for bulk processing. Handle thousands of documents efficiently.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
