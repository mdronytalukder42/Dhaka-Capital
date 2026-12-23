import React from 'react';
import {
  Award,
  BadgeDollarSign,
  Building2,
  CheckCircle2,
  Clock,
  Droplets,
  Flame,
  HardHat,
  Layers,
  ShieldCheck,
  ThermometerSnowflake,
  Users,
  Wind,
  Wrench,
} from 'lucide-react';

interface ServiceIconProps {
  name?: string | null;
  className?: string;
  strokeWidth?: number;
}

export const ServiceIcon: React.FC<ServiceIconProps> = ({
  name,
  className = 'w-5 h-5',
  strokeWidth = 1.75,
}) => {
  switch ((name || '').trim()) {
    case 'Wind':
      return <Wind className={className} strokeWidth={strokeWidth} />;
    case 'Flame':
      return <Flame className={className} strokeWidth={strokeWidth} />;
    case 'ThermometerSnowflake':
      return <ThermometerSnowflake className={className} strokeWidth={strokeWidth} />;
    case 'Layers':
      return <Layers className={className} strokeWidth={strokeWidth} />;
    case 'Droplets':
      return <Droplets className={className} strokeWidth={strokeWidth} />;
    case 'Users':
      return <Users className={className} strokeWidth={strokeWidth} />;
    case 'ShieldCheck':
      return <ShieldCheck className={className} strokeWidth={strokeWidth} />;
    case 'Clock':
      return <Clock className={className} strokeWidth={strokeWidth} />;
    case 'CheckCircle2':
      return <CheckCircle2 className={className} strokeWidth={strokeWidth} />;
    case 'BadgeDollarSign':
      return <BadgeDollarSign className={className} strokeWidth={strokeWidth} />;
    case 'HardHat':
      return <HardHat className={className} strokeWidth={strokeWidth} />;
    case 'Award':
      return <Award className={className} strokeWidth={strokeWidth} />;
    case 'Building2':
      return <Building2 className={className} strokeWidth={strokeWidth} />;
    default:
      return <Wrench className={className} strokeWidth={strokeWidth} />;
  }
};
