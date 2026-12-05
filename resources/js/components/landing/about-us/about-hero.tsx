import { useInstitution } from '@/hooks/use-institution';
import { PublicPageHero } from '@/components/landing/public-page-hero';

interface AboutHeroProps {
    title?: string;
    subtitle?: string;
    description?: string;
}

export function AboutHero({ title, subtitle, description }: AboutHeroProps) {
    const { name, location, established } = useInstitution();

    return (
        <PublicPageHero
            badge={subtitle || (established ? `Established Since ${established}` : 'About Our Institution')}
            title={title || 'Excellence in'}
            highlight={title ? undefined : 'Education'}
            description={
                description ||
                `${name}${location ? `, ${location}` : ''} is dedicated to nurturing academic excellence, character, and holistic student growth.`
            }
            breadcrumb="About Us"
            backgroundImage="https://images.unsplash.com/photo-1562774053-701939374585?q=80&w=2066&auto=format&fit=crop"
        />
    );
}
