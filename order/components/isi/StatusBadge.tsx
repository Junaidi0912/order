import { Badge } from "@/components/ui/badge";
import { StatusPesanan } from "@/types";

type Props = {
  status: StatusPesanan;
};

const config: Record<StatusPesanan, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  baru: { label: "Baru", variant: "destructive" },
  diproses: { label: "Diproses", variant: "default" },
  selesai: { label: "Selesai", variant: "secondary" },
};

export default function StatusBadge({ status }: Props) {
  const { label, variant } = config[status];
  return <Badge variant={variant}>{label}</Badge>;
}