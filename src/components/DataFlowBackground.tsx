import React from 'react';

export default function DataFlowBackground({ className = "absolute inset-0" }: { className?: string }) {
  return (
    <div className={`${className} z-0 pointer-events-none overflow-hidden`}>
      {/* Subtle glowing orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-400/20 dark:bg-emerald-500/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-teal-400/20 dark:bg-teal-500/10 rounded-full blur-[120px]" />
      
      {/* Data flow pattern */}
      <svg className="absolute w-full h-full opacity-[0.04] dark:opacity-[0.06] text-emerald-900 dark:text-emerald-100" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="data-flow-pattern" x="0" y="0" width="120" height="120" patternUnits="userSpaceOnUse">
            <path d="M0 120 C 30 60, 90 60, 120 0" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4">
              <animate attributeName="stroke-dashoffset" values="8;0" dur="2s" repeatCount="indefinite" />
            </path>
            <path d="M0 0 C 30 60, 90 60, 120 120" fill="none" stroke="currentColor" strokeWidth="0.5" />
            <circle cx="60" cy="60" r="1.5" fill="currentColor">
              <animate attributeName="opacity" values="0.2;1;0.2" dur="3s" repeatCount="indefinite" />
            </circle>
            <circle cx="30" cy="90" r="1" fill="currentColor">
              <animate attributeName="opacity" values="0.2;1;0.2" dur="4s" repeatCount="indefinite" />
            </circle>
            <circle cx="90" cy="30" r="1" fill="currentColor">
              <animate attributeName="opacity" values="0.2;1;0.2" dur="2.5s" repeatCount="indefinite" />
            </circle>
          </pattern>
        </defs>
        <rect x="0" y="0" width="100%" height="100%" fill="url(#data-flow-pattern)" />
      </svg>
    </div>
  );
}
