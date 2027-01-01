import {
  FileText,
  Headset,
  Layers,
  Megaphone,
  MessagesSquare,
  MonitorSmartphone,
  Plug,
  Sparkles,
  UserRound,
  Video,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import type { IconName } from "@/config/site";

export const icons: Record<IconName, LucideIcon> = {
  megaphone: Megaphone,
  messages: MessagesSquare,
  headset: Headset,
  file: FileText,
  workflow: Workflow,
  layers: Layers,
  video: Video,
  sparkles: Sparkles,
  user: UserRound,
  plug: Plug,
  monitor: MonitorSmartphone,
};
