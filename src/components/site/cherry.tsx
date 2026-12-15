export { CherryMascot, Logo } from "./brand";

export type GrowthStage = 0 | 1 | 2 | 3 | 4 | 5;

/**
 * Six stages of a cherry, from blossom to a ripe pair:
 * the visual thread for the six age groups, from nursery to pre-school.
 */
export function CherryStage({ stage, className }: { stage: GrowthStage; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className}>
      {stage === 0 && (
        <g>
          {[0, 72, 144, 216, 288].map((r) => (
            <ellipse key={r} cx="24" cy="14" rx="6.5" ry="9" fill="#fde4ea" stroke="#f3aebd" strokeWidth="1.2" transform={`rotate(${r} 24 24)`} />
          ))}
          <circle cx="24" cy="24" r="4" fill="#f6c343" />
          <circle cx="24" cy="24" r="1.6" fill="#e59b1c" />
        </g>
      )}
      {stage === 1 && (
        <g>
          <path d="M24 44V24" stroke="#6b3b1f" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M24 30c-6 0-11-4-11-9 6 0 11 4 11 9Z" fill="#3fa34d" />
          <ellipse cx="24" cy="17" rx="7" ry="9.5" fill="#fde4ea" stroke="#f3aebd" strokeWidth="1.2" />
          <path d="M24 8c-3 4-3 14 0 18 3-4 3-14 0-18Z" fill="#f8c7d2" />
        </g>
      )}
      {stage === 2 && (
        <g>
          <path d="M24 6c0 8-2 14-4 20" fill="none" stroke="#6b3b1f" strokeWidth="2" strokeLinecap="round" />
          <path d="M24 7c6-4 13-3 16 1-5 4-11 4-16-1Z" fill="#3fa34d" />
          <circle cx="19" cy="31" r="8" fill="#9ccc65" />
          <ellipse cx="16.5" cy="28" rx="2.4" ry="1.5" fill="#fff" opacity="0.6" />
        </g>
      )}
      {stage === 3 && (
        <g>
          <path d="M24 5c0 9-2 15-5 21" fill="none" stroke="#6b3b1f" strokeWidth="2" strokeLinecap="round" />
          <path d="M24 6c6-4 13-3 16 1-5 4-11 4-16-1Z" fill="#3fa34d" />
          <circle cx="19" cy="32" r="10" fill="#f4a340" />
          <ellipse cx="15.5" cy="28" rx="3" ry="1.8" fill="#fff" opacity="0.55" />
        </g>
      )}
      {stage === 4 && (
        <g>
          <path d="M25 4c0 10-2 16-6 22" fill="none" stroke="#6b3b1f" strokeWidth="2" strokeLinecap="round" />
          <path d="M25 5c6-4 13-3 16 1-5 4-11 4-16-1Z" fill="#3fa34d" />
          <circle cx="19" cy="33" r="11" fill="#c41e3a" />
          <ellipse cx="15" cy="28.5" rx="3.4" ry="2" fill="#fff" opacity="0.5" />
        </g>
      )}
      {stage === 5 && (
        <g>
          <path d="M26 4c-1 10-6 17-12 23M26 4c1 10 4 17 9 23" fill="none" stroke="#6b3b1f" strokeWidth="2" strokeLinecap="round" />
          <path d="M26 5c6-4 14-3 17 1-5 4-12 4-17-1Z" fill="#3fa34d" />
          <circle cx="14" cy="34" r="10" fill="#c41e3a" />
          <circle cx="35" cy="34" r="10" fill="#a8182f" />
          <ellipse cx="10.5" cy="30" rx="3" ry="1.8" fill="#fff" opacity="0.5" />
          <ellipse cx="31.5" cy="30" rx="3" ry="1.8" fill="#fff" opacity="0.45" />
        </g>
      )}
    </svg>
  );
}

