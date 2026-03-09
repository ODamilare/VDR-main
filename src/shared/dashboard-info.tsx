import { Link } from "react-router";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { Button } from "../components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
interface MonthlyData {
  month: string;
  completed: number;
  failed: number;
}
interface WeeklyData {
  week: string;
  completed: number;
  failed: number;
}
interface DailyData {
  day: string;
  completed: number;
  failed: number;
}
const monthlyData: MonthlyData[] = [
  { month: "Jan", completed: 30, failed: 40 },
  { month: "Feb", completed: 45, failed: 50 },
  { month: "Mar", completed: 68, failed: 65 },
  { month: "Apr", completed: 52, failed: 70 },
  { month: "May", completed: 55, failed: 66 },
  { month: "Jun", completed: 58, failed: 67 },
  { month: "Jul", completed: 75, failed: 60 },
];
const weeklyData: WeeklyData[] = [
  { week: "W1", completed: 10, failed: 15 },
  { week: "W2", completed: 15, failed: 18 },
  { week: "W3", completed: 22, failed: 20 },
  { week: "W4", completed: 18, failed: 25 },
];

const dailyData: DailyData[] = [
  { day: "D1", completed: 5, failed: 7 },
  { day: "D2", completed: 8, failed: 9 },
  { day: "D3", completed: 11, failed: 10 },
  { day: "D4", completed: 9, failed: 12 },
  { day: "D5", completed: 5, failed: 7 },
  { day: "D6", completed: 8, failed: 9 },
  { day: "D7", completed: 11, failed: 10 },
  { day: "D8", completed: 9, failed: 12 },
];
const ComplianceAlerts = [
  { id: 1, name: "Adebayo Jamal", message: "Pending KYC/KYB Approvals" },
  { id: 2, name: "Adeola James", message: "Incomplete Profile" },
  { id: 3, name: "Adebayo Jamal", message: "Pending KYC/KYB Approvals" },
  { id: 4, name: "Adebayo Jamal", message: "Expired Certifications" },
  { id: 5, name: "Adebayo Jamal", message: "Pending KYC/KYB Approvals" },
];

const InfoSection = ({ role }: { role: "admin" | "regulator" }) => {
  const [chartMode, setChartMode] = useState("Deal Success Rate");
  const [timeframe, setTimeframe] = useState("Monthly");
  const [chartData, setChartData] = useState<
    MonthlyData[] | WeeklyData[] | DailyData[]
  >(monthlyData);

  const handleChartModeChange = (mode: string) => {
    setChartMode(mode);
  };
  const handleTimeframeChange = (time: string) => {
    setTimeframe(time);
    switch (time) {
      case "Daily":
        setChartData(dailyData);
        break;
      case "Weekly":
        setChartData(weeklyData);
        break;
      case "Monthly":
        setChartData(monthlyData);
        break;
      default:
        setChartData(monthlyData);
    }
  };

  return (
    <div className="mt-10 grid grid-cols-1 gap-4 md:gap-6 md:grid-cols-3">
      <Card className="rounded-none border-none bg-inherit shadow-none md:col-span-2">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="font-semibold text-green-700 md:-ml-6">
            Analytics and Reports
          </CardTitle>
        </CardHeader>
        <CardContent className="rounded-lg md:rounded-xl border bg-white p-3">
          <div className="mb-4 flex flex-col gap-3 md:flex-row">
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                className={`w-fit rounded-full text-base transition-all md:w-auto md:text-xs ${
                  chartMode === "Market Trends"
                    ? "bg-dark-green text-white hover:bg-green-800 hover:text-white"
                    : "border-dark-green text-dark-green"
                }`}
                onClick={() => handleChartModeChange("Market Trends")}
              >
                Market Trends
              </Button>
              <Button
                size="sm"
                className={`w-fit rounded-full text-base transition-all md:w-auto md:text-xs ${
                  chartMode === "Deal Success Rate"
                    ? "bg-dark-green text-white hover:bg-green-800 hover:text-white"
                    : "border-dark-green hover:bg-dark-green/10 text-dark-green border bg-white"
                }`}
                onClick={() => handleChartModeChange("Deal Success Rate")}
              >
                Deal Success Rate
              </Button>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="h-2 w-2 rounded-full bg-green-700" />
              <span>Completed</span>
              <span className="ml-4 h-2 w-2 rounded-full bg-red-500" />
              <span>Failed</span>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="ml-4 flex items-center gap-1 rounded-md text-xs"
                  >
                    {timeframe} <ChevronDown size={16} />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="text-xs">
                  <DropdownMenuItem
                    onClick={() => handleTimeframeChange("Daily")}
                  >
                    Daily
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleTimeframeChange("Weekly")}
                  >
                    Weekly
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleTimeframeChange("Monthly")}
                  >
                    Monthly
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <XAxis
                dataKey={
                  timeframe === "Monthly"
                    ? "month"
                    : timeframe === "Weekly"
                      ? "week"
                      : "day"
                }
                stroke="#ccc"
              />
              <YAxis stroke="#ccc" domain={[0, 100]} />
              <Tooltip
                formatter={(value: number) => [`${value} Transactions`]}
              />
              <Line
                type="monotone"
                dataKey="completed"
                stroke="#15803d"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="failed"
                stroke="#ef4444"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="rounded-none border-none bg-inherit shadow-none">
        <CardHeader>
          <CardTitle className="text-dark-green -mb-3 md:mb-0 font-semibold -ml-4">
            Compliance Alerts
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 rounded-xl border bg-white p-4">
          {ComplianceAlerts.map((alert, i) => (
            <div key={i} className="flex items-start justify-between">
              <div className="text-sm">
                <p className="font-medium text-gray-800">{alert.name}</p>
                <p className="text-xs text-gray-500">{alert.message}</p>
              </div>
              <Link
                className="text-dark-green text-xs font-semibold"
                to={`/${role}/operator/${alert.id}`}
              >
                View Details
              </Link>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};
export default InfoSection;
