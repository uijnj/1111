import {
  Activity,
  Backpack,
  BookOpen,
  Briefcase,
  Cable,
  Calculator,
  Calendar,
  Code2,
  Cpu,
  Dumbbell,
  FlaskConical,
  GitBranch,
  GraduationCap,
  Headphones,
  HeartPulse,
  IdCard,
  KeyRound,
  Laptop,
  Mic,
  Music,
  NotebookPen,
  Presentation,
  Save,
  Sigma,
  Smartphone,
  Sparkles,
  Tablet,
  Terminal,
  Trophy,
  Wallet,
  Wind,
  Droplets,
  Brain,
  Pointer,
} from 'lucide-react';

interface AppIconProps {
  name: string;
  className?: string;
}

export function AppIcon({ name, className = 'w-5 h-5' }: AppIconProps) {
  switch (name) {
    case 'school':
      return <GraduationCap className={className} />;
    case 'fitness_center':
      return <Dumbbell className={className} />;
    case 'work':
      return <Briefcase className={className} />;
    case 'menu_book':
      return <BookOpen className={className} />;
    case 'calculate':
      return <Calculator className={className} />;
    case 'edit_note':
      return <NotebookPen className={className} />;
    case 'psychology':
      return <Brain className={className} />;
    case 'record_voice_over':
      return <Mic className={className} />;
    case 'tablet_mac':
      return <Tablet className={className} />;
    case 'badge':
      return <IdCard className={className} />;
    case 'code':
      return <Code2 className={className} />;
    case 'laptop_mac':
    case 'laptop':
      return <Laptop className={className} />;
    case 'functions':
      return <Sigma className={className} />;
    case 'terminal':
      return <Terminal className={className} />;
    case 'sports_tennis':
    case 'racket':
      return <Trophy className={className} />;
    case 'science':
      return <FlaskConical className={className} />;
    case 'cable':
      return <Cable className={className} />;
    case 'account_tree':
      return <GitBranch className={className} />;
    case 'self_improvement':
      return <HeartPulse className={className} />;
    case 'music_note':
      return <Music className={className} />;
    case 'save':
      return <Save className={className} />;
    case 'memory':
      return <Cpu className={className} />;
    case 'co_present':
      return <Presentation className={className} />;
    case 'smartphone':
      return <Smartphone className={className} />;
    case 'wallet':
      return <Wallet className={className} />;
    case 'key':
      return <KeyRound className={className} />;
    case 'bottle':
      return <Droplets className={className} />;
    case 'towel':
      return <Wind className={className} />;
    case 'headphones':
      return <Headphones className={className} />;
    case 'pointer':
      return <Pointer className={className} />;
    case 'backpack':
      return <Backpack className={className} />;
    case 'event_note':
      return <Calendar className={className} />;
    case 'activity':
      return <Activity className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}
