import { Sun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAppearance } from '@/hooks/use-appearance';

export function ThemeSettings() {
    const { appearance, updateAppearance } = useAppearance();
    const isDark = appearance === 'dark';

    const toggle = () => {
        updateAppearance(isDark ? 'light' : 'dark');
    };

    return (
        <Button
            variant="ghost"
            size="icon"
            className="focus-ring size-9 rounded-xl text-muted-foreground/60 hover:bg-primary/5 hover:text-primary transition-all duration-300"
            onClick={toggle}
            aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
        >
            {isDark ? (
                <Sun className="size-[1.15rem] text-amber-400 hover:rotate-45 transition-transform duration-300" />
            ) : (
                <Moon className="size-[1.15rem] transition-transform duration-300 hover:-rotate-12" />
            )}
            <span className="sr-only">Toggle {isDark ? 'light' : 'dark'} mode</span>
        </Button>
    );
}
