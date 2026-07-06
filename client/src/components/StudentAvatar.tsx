import { User } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

function getInitials(name: string) {
  const tokens = String(name ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);

  if (tokens.length === 0) {
    return "";
  }

  return tokens.map((token) => token[0]?.toUpperCase() ?? "").join("");
}

export function StudentAvatar({
  name,
  photoUrl,
  className,
  fallbackClassName,
}: {
  name: string;
  photoUrl?: string | null;
  className?: string;
  fallbackClassName?: string;
}) {
  const initials = getInitials(name);

  return (
    <Avatar className={cn("border border-border bg-primary-soft/30", className)}>
      {photoUrl ? <AvatarImage src={photoUrl} alt={`Foto ${name}`} className="object-cover" /> : null}
      <AvatarFallback className={cn("bg-primary-soft text-primary font-semibold", fallbackClassName)}>
        {initials ? <span>{initials}</span> : <User className="h-4 w-4" />}
      </AvatarFallback>
    </Avatar>
  );
}