import { Copy, RefreshCw } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { generatePassword } from "@/lib/mock-data";
import { toast } from "sonner";

export function PasswordSuggestionField({
  label = "Default Password",
  value,
  onChange,
}: {
  label?: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const [v, setV] = useState(value || generatePassword());

  const update = (next: string) => {
    setV(next);
    onChange(next);
  };

  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <div className="flex gap-2">
        <Input value={v} onChange={(e) => update(e.target.value)} />
        <Button type="button" variant="outline" size="icon" onClick={() => update(generatePassword())} title="Generate ulang">
          <RefreshCw className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => {
            navigator.clipboard?.writeText(v);
            toast.success("Password disalin");
          }}
          title="Salin password"
        >
          <Copy className="h-4 w-4" />
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        Password ini hanya untuk login pertama. Pengguna akan diminta membuat password baru setelah berhasil login.
      </p>
    </div>
  );
}
