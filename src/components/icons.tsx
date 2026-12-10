import {
  IconCode,
  IconMessageChatbot,
  IconShieldLock,
  IconSchool,
  IconZoomCheck,
  IconBolt,
  IconRocket,
  IconAffiliate,
  IconRobot,
  IconSparkles,
  IconBrain,
  IconCompass,
  IconBriefcase,
  IconShieldCheck,
  IconCoin,
  IconCrane,
  IconShoppingCart,
  IconStethoscope,
  IconUsersGroup,
  type TablerIcon,
} from "@tabler/icons-react";

const iconMap: Record<string, TablerIcon> = {
  code: IconCode,
  chat: IconMessageChatbot,
  shield: IconShieldLock,
  school: IconSchool,
  search: IconZoomCheck,
  bolt: IconBolt,
  rocket: IconRocket,
  branch: IconAffiliate,
  robot: IconRobot,
  sparkles: IconSparkles,
  brain: IconBrain,
  compass: IconCompass,
  briefcase: IconBriefcase,
  shieldcheck: IconShieldCheck,
  coin: IconCoin,
  construction: IconCrane,
  cart: IconShoppingCart,
  stethoscope: IconStethoscope,
  users: IconUsersGroup,
};

type ServiceIconProps = {
  icon: string;
  className?: string;
};

export function ServiceIcon({ icon, className = "h-5 w-5" }: ServiceIconProps) {
  const IconComponent = iconMap[icon] ?? IconCode;
  return <IconComponent className={className} />;
}
