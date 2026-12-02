import { type LucideIcon } from 'lucide-react';

interface ToolButton {
  label: string;
  Icon: LucideIcon;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
}

export const ToolbarButton = ({
  label,
  Icon,
  active,
  disabled,
  onClick,
}: ToolButton) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    aria-pressed={active}
    onClick={onClick}
    disabled={disabled}
    className={`flex size-9 cursor-pointer items-center justify-center rounded-lg transition disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent ${
      active
        ? 'bg-blue-50 text-blue-600'
        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
    }`}
  >
    <Icon className="size-5" />
  </button>
);

export const Divider = () => <span className="mx-1 h-5 w-px bg-gray-200" />;
