import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface DashboardCardProps {
  title: string;
  description: string;
  href: string;
  icon: React.ReactNode;
  type: "preparation" | "evaluation";
}

export function DashboardCard({ title, description, href, icon, type }: DashboardCardProps) {
  const isEvaluation = type === "evaluation";
  
  return (
    <Link href={href} className="group">
      <Card className={`h-full transition-all duration-300 hover:shadow-lg hover:-translate-y-1 border-2 ${
        isEvaluation
          ? "bg-gradient-to-br from-accent/5 to-accent/10 hover:from-accent/10 hover:to-accent/15 border-accent/30 hover:border-accent/50"
          : "bg-gradient-to-br from-slate-50 to-slate-100 hover:from-slate-100 hover:to-slate-200 border-slate-200"
      }`}>
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3 mb-2">
            <div className={`text-slate-600 transition-colors ${
              isEvaluation 
                ? "group-hover:text-accent" 
                : "group-hover:text-accent"
            }`}>
              {icon}
            </div>
          </div>
          <CardTitle className={`text-xl transition-colors font-heading ${
            isEvaluation
              ? "text-slate-900 group-hover:text-accent"
              : "text-slate-900 group-hover:text-accent"
          }`}>
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <CardDescription className="text-slate-600 leading-relaxed">
            {description}
          </CardDescription>
        </CardContent>
      </Card>
    </Link>
  );
}