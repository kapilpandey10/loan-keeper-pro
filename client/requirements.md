## Packages
recharts | For financial data visualization (loan progress, distribution)
framer-motion | Smooth page transitions and layout animations
date-fns | Robust date formatting for financial records
clsx | Utility for constructing className strings conditionally
tailwind-merge | Utility for merging Tailwind classes efficiently

## Notes
Tailwind Config - extend fontFamily:
fontFamily: {
  sans: ["Inter", "sans-serif"],
  mono: ["JetBrains Mono", "monospace"],
}

Integration:
- Uses File System Access API (window.showOpenFilePicker, window.showSaveFilePicker)
- Backend API for email: POST /api/email/loan-statement, POST /api/email/payment-receipt
