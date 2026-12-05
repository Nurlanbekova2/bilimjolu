import {
  Star, Trophy, Medal, Award, Zap, Shield, GraduationCap, CheckCircle2,
  BookOpen, Heart, Flame, Target, Crown, Rocket, type LucideIcon,
} from 'lucide-react'

const ICONS: Record<string, LucideIcon> = {
  star: Star, trophy: Trophy, medal: Medal, award: Award, zap: Zap,
  shield: Shield, graduation: GraduationCap, check: CheckCircle2,
  book: BookOpen, heart: Heart, flame: Flame, target: Target,
  crown: Crown, rocket: Rocket,
}

export function BadgeIcon({
  icon, className, style,
}: { icon: string; className?: string; style?: React.CSSProperties }) {
  const Icon = ICONS[icon] ?? Star
  return <Icon className={className} style={style} />
}
