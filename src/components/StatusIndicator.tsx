import { AlertTriangle, CheckCircle2, HelpCircle, XCircle } from 'lucide-react';
import { ReadinessStatus } from '../types/civic';

interface StatusIndicatorProps {
  status: ReadinessStatus;
  compact?: boolean;
}

const STATUS_CONFIG: Record<
  ReadinessStatus,
  {
    label: string;
    bg: string;
    text: string;
    border: string;
    Icon: typeof CheckCircle2;
  }
> = {
  operational: {
    label: 'Operational',
    bg: 'bg-[#ECFDF5]',
    text: 'text-[#059669]',
    border: 'border-[#A7F3D0]',
    Icon: CheckCircle2,
  },
  cautionary: {
    label: 'Cautionary',
    bg: 'bg-[#FFFBEB]',
    text: 'text-[#D97706]',
    border: 'border-[#FDE68A]',
    Icon: AlertTriangle,
  },
  blocked: {
    label: 'Blocked',
    bg: 'bg-[#FEF2F2]',
    text: 'text-[#DC2626]',
    border: 'border-[#FECACA]',
    Icon: XCircle,
  },
  unverified: {
    label: 'Unverified',
    bg: 'bg-[#F1F5F9]',
    text: 'text-[#64748B]',
    border: 'border-[#CBD5E1]',
    Icon: HelpCircle,
  },
};

export function StatusIndicator({ status, compact = false }: StatusIndicatorProps) {
  const config = STATUS_CONFIG[status];
  const { Icon } = config;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border font-medium whitespace-nowrap shrink-0 ${config.bg} ${config.text} ${config.border} ${
        compact ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{config.label}</span>
    </span>
  );
}
