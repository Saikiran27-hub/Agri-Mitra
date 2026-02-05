import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DollarSign, TrendingUp, TrendingDown, Calculator } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const BudgetTracker = () => {
  const { t } = useLanguage();
  const [expenses, setExpenses] = useState({
    seeds: 0,
    fertilizer: 0,
    pesticides: 0,
    labor: 0,
    equipment: 0,
    other: 0,
  });

  const [revenue, setRevenue] = useState(0);

  const totalExpense = Object.values(expenses).reduce((sum, val) => sum + val, 0);
  const netProfit = revenue - totalExpense;
  const profitMargin = revenue > 0 ? ((netProfit / revenue) * 100).toFixed(1) : 0;

  const handleExpenseChange = (category: keyof typeof expenses, value: string) => {
    setExpenses({
      ...expenses,
      [category]: parseFloat(value) || 0,
    });
  };

  const expenseCategories = [
    { key: "seeds", icon: "🌱", color: "from-primary to-primary/80" },
    { key: "fertilizer", icon: "🧪", color: "from-secondary to-secondary/80" },
    { key: "pesticides", icon: "🛡️", color: "from-accent to-accent/80" },
    { key: "labor", icon: "👷", color: "from-orange-500 to-orange-400" },
    { key: "equipment", icon: "🚜", color: "from-blue-500 to-blue-400" },
    { key: "other", icon: "📦", color: "from-purple-500 to-purple-400" },
  ];

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="w-5 h-5 text-primary" />
          {t("budgetTracker")}
        </CardTitle>
        <CardDescription>Track your farm expenses and revenue</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-4">
          <div className="p-4 rounded-lg bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="w-4 h-4 text-primary" />
              <p className="text-xs font-medium text-muted-foreground">{t("totalBudget")}</p>
            </div>
            <p className="text-2xl font-bold">₹{revenue.toLocaleString()}</p>
          </div>
          <div className="p-4 rounded-lg bg-gradient-to-br from-destructive/10 to-destructive/5 border border-destructive/20">
            <div className="flex items-center gap-2 mb-2">
              <TrendingDown className="w-4 h-4 text-destructive" />
              <p className="text-xs font-medium text-muted-foreground">{t("totalExpense")}</p>
            </div>
            <p className="text-2xl font-bold text-destructive">₹{totalExpense.toLocaleString()}</p>
          </div>
          <div className={`p-4 rounded-lg bg-gradient-to-br ${netProfit >= 0 ? 'from-secondary/10 to-secondary/5 border-secondary/20' : 'from-destructive/10 to-destructive/5 border-destructive/20'} border`}>
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className={`w-4 h-4 ${netProfit >= 0 ? 'text-secondary' : 'text-destructive'}`} />
              <p className="text-xs font-medium text-muted-foreground">{t("netProfit")}</p>
            </div>
            <p className={`text-2xl font-bold ${netProfit >= 0 ? 'text-secondary' : 'text-destructive'}`}>
              ₹{netProfit.toLocaleString()}
            </p>
            <p className="text-xs text-muted-foreground mt-1">{profitMargin}% margin</p>
          </div>
        </div>

        {/* Revenue Input */}
        <div className="space-y-2">
          <Label htmlFor="revenue" className="text-sm font-medium">
            Expected Revenue (₹)
          </Label>
          <Input
            id="revenue"
            type="number"
            placeholder="Enter expected revenue"
            value={revenue || ""}
            onChange={(e) => setRevenue(parseFloat(e.target.value) || 0)}
            className="text-lg font-semibold"
          />
        </div>

        {/* Expense Categories */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-muted-foreground">Expense Breakdown</h3>
          <div className="grid grid-cols-2 gap-4">
            {expenseCategories.map((category) => (
              <div key={category.key} className="space-y-2">
                <Label htmlFor={category.key} className="flex items-center gap-2 text-sm">
                  <span className="text-lg">{category.icon}</span>
                  {t(category.key)}
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    ₹
                  </span>
                  <Input
                    id={category.key}
                    type="number"
                    placeholder="0"
                    value={expenses[category.key as keyof typeof expenses] || ""}
                    onChange={(e) =>
                      handleExpenseChange(category.key as keyof typeof expenses, e.target.value)
                    }
                    className="pl-7"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Visual Expense Distribution */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-muted-foreground">Expense Distribution</h3>
          {expenseCategories.map((category) => {
            const percentage = totalExpense > 0 
              ? (expenses[category.key as keyof typeof expenses] / totalExpense * 100).toFixed(1)
              : 0;
            return (
              <div key={category.key} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <span>{category.icon}</span>
                    {t(category.key)}
                  </span>
                  <span className="font-semibold">
                    ₹{expenses[category.key as keyof typeof expenses].toLocaleString()} ({percentage}%)
                  </span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full bg-gradient-to-r ${category.color} transition-all duration-300`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

export default BudgetTracker;
